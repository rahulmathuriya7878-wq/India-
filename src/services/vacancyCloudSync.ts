import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  type QuerySnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { auth, db, handleFirestoreError, OperationType, verifyFirestoreConfigReachable } from '../lib/firebase';
import type { CategoryType, VacancyItem } from '../types';

const JOBS_COLLECTION = 'jobs';
const VACANCY_OVERRIDES_COLLECTION = 'vacancy_overrides';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const VALID_CATEGORIES: ReadonlySet<string> = new Set([
  'latest_job',
  'admit_card',
  'result',
  'answer_key',
  'syllabus',
  'scheme',
  'upcoming',
  'ugc_net',
  'exam_date',
  'news',
]);

export interface CloudVacancyOverridesMap {
  overrides: Record<string, VacancyItem>;
  deletedIds: string[];
}

export interface CloudSyncResult {
  synced: boolean;
  collection?: string;
  docId?: string;
  reason?: 'auth_required' | 'permission_denied' | 'invalid_id' | 'quota_exceeded' | 'error';
  message?: string;
}

/**
 * Recursively restores Firestore-encoded nested row maps ({ __fsRow: true, cells: [...] })
 * back into native JS arrays.
 */
function decodeValueFromFirestore(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => decodeValueFromFirestore(item));
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (obj.__fsRow === true && Array.isArray(obj.cells)) {
      return obj.cells.map((item) => decodeValueFromFirestore(item));
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = decodeValueFromFirestore(v);
    }
    return out;
  }
  return value;
}

function decodeFirestoreRestValue(val: unknown): unknown {
  if (!val || typeof val !== 'object') return undefined;
  const v = val as Record<string, any>;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) {
    const values = Array.isArray(v.arrayValue?.values) ? v.arrayValue.values : [];
    return values.map((item: unknown) => decodeFirestoreRestValue(item));
  }
  if ('mapValue' in v) {
    const fields = (v.mapValue?.fields || {}) as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, fieldVal] of Object.entries(fields)) {
      out[k] = decodeFirestoreRestValue(fieldVal);
    }
    if (out.__fsRow === true && Array.isArray(out.cells)) {
      return out.cells;
    }
    return out;
  }
  return undefined;
}

function decodeFirestoreRestFields(fields: Record<string, unknown> | undefined): Record<string, unknown> {
  if (!fields || typeof fields !== 'object') return {};
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(fields)) {
    out[k] = decodeFirestoreRestValue(val);
  }
  return out;
}

function sanitizeCategory(cat?: string): CategoryType {
  if (cat && VALID_CATEGORIES.has(cat)) {
    return cat as CategoryType;
  }
  return 'latest_job';
}

function sanitizeString(val: unknown, maxLen: number): string {
  const s = typeof val === 'string' ? val : val == null ? '' : String(val);
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

const CLOUD_QUERY_LIMIT = 200;

function parseJobsRawRecord(docId: string, raw: Record<string, unknown>, target: Record<string, VacancyItem>): void {
  const jobId = typeof raw.jobId === 'string' ? raw.jobId : docId;
  if (!jobId) return;

  if (raw.payload && typeof raw.payload === 'object') {
    const decoded = decodeValueFromFirestore(raw.payload) as VacancyItem;
    if (decoded && typeof decoded === 'object') {
      target[jobId] = {
        ...decoded,
        id: jobId,
        title: typeof raw.title === 'string' && raw.title ? raw.title : decoded.title,
        titleHi: typeof raw.titleHi === 'string' && raw.titleHi ? raw.titleHi : decoded.titleHi,
        category: sanitizeCategory(typeof raw.category === 'string' ? raw.category : decoded.category),
      };
    }
  }
}

function parseJobsSnapshot(snapshot: QuerySnapshot): Record<string, VacancyItem> {
  const nextJobs: Record<string, VacancyItem> = {};
  snapshot.forEach((docSnap) => {
    parseJobsRawRecord(docSnap.id, docSnap.data() as Record<string, unknown>, nextJobs);
  });
  return nextJobs;
}

function parseOverrideRawRecord(
  docId: string,
  raw: Record<string, unknown>,
  overrides: Record<string, VacancyItem>,
  deletedIds: string[]
): void {
  const vacancyId = typeof raw.vacancyId === 'string' ? raw.vacancyId : docId;
  if (!vacancyId) return;

  if (raw.isDeleted === true) {
    deletedIds.push(vacancyId);
    return;
  }

  if (raw.payload && typeof raw.payload === 'object') {
    const decoded = decodeValueFromFirestore(raw.payload) as VacancyItem;
    if (decoded && typeof decoded === 'object') {
      overrides[vacancyId] = {
        ...decoded,
        id: vacancyId,
      };
    }
  }
}

function parseOverridesSnapshot(snapshot: QuerySnapshot): {
  overrides: Record<string, VacancyItem>;
  deletedIds: string[];
} {
  const overrides: Record<string, VacancyItem> = {};
  const deletedIds: string[] = [];

  snapshot.forEach((docSnap) => {
    parseOverrideRawRecord(docSnap.id, docSnap.data() as Record<string, unknown>, overrides, deletedIds);
  });

  return { overrides, deletedIds };
}

function mergeJobsAndOverrides(
  jobsMap: Record<string, VacancyItem>,
  overridesMap: Record<string, VacancyItem>,
  deletedIdsList: string[]
): CloudVacancyOverridesMap {
  const mergedOverrides: Record<string, VacancyItem> = {
    ...overridesMap,
    ...jobsMap,
  };
  const deletedSet = new Set(deletedIdsList);
  for (const delId of deletedSet) {
    delete mergedOverrides[delId];
  }
  return {
    overrides: mergedOverrides,
    deletedIds: Array.from(deletedSet),
  };
}

async function runPublicCollectionQueryRest(
  collectionId: string
): Promise<Array<{ id: string; data: Record<string, unknown> }> | null> {
  const projectId = firebaseConfig.projectId?.trim();
  const databaseId = firebaseConfig.firestoreDatabaseId?.trim();
  const apiKey = firebaseConfig.apiKey?.trim();
  if (!projectId || !databaseId || !apiKey) return null;

  const controller = new AbortController();
  const timeoutId = typeof window !== 'undefined' ? window.setTimeout(() => controller.abort(), 6000) : null;

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents:runQuery?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId }],
          limit: CLOUD_QUERY_LIMIT,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      if (res.status === 403 || errText.includes('PERMISSION_DENIED')) {
        try {
          handleFirestoreError(
            new Error(errText || `Missing or insufficient permissions (${res.status})`),
            OperationType.LIST,
            collectionId
          );
        } catch {
          return null;
        }
      }
      return null;
    }

    const rows = (await res.json()) as Array<{
      document?: { name?: string; fields?: Record<string, unknown> };
    }>;
    if (!Array.isArray(rows)) return [];

    const docs: Array<{ id: string; data: Record<string, unknown> }> = [];
    for (const row of rows) {
      const docObj = row?.document;
      if (!docObj?.name || !docObj.fields) continue;
      const docId = docObj.name.split('/').pop() || '';
      if (!docId) continue;
      docs.push({
        id: docId,
        data: decodeFirestoreRestFields(docObj.fields),
      });
    }
    return docs;
  } catch {
    return null;
  } finally {
    if (timeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(timeoutId);
    }
  }
}

export async function fetchVacancyOverridesOnce(): Promise<CloudVacancyOverridesMap | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return null;
  }

  const reachability = await verifyFirestoreConfigReachable();
  if (reachability !== 'reachable') {
    return null;
  }

  const [jobsDocs, overridesDocs] = await Promise.all([
    runPublicCollectionQueryRest(JOBS_COLLECTION),
    runPublicCollectionQueryRest(VACANCY_OVERRIDES_COLLECTION),
  ]);

  if (!jobsDocs && !overridesDocs) {
    return null;
  }

  const jobsMap: Record<string, VacancyItem> = {};
  if (jobsDocs) {
    for (const entry of jobsDocs) {
      parseJobsRawRecord(entry.id, entry.data, jobsMap);
    }
  }

  const overridesMap: Record<string, VacancyItem> = {};
  const deletedIdsList: string[] = [];
  if (overridesDocs) {
    for (const entry of overridesDocs) {
      parseOverrideRawRecord(entry.id, entry.data, overridesMap, deletedIdsList);
    }
  }

  return mergeJobsAndOverrides(jobsMap, overridesMap, deletedIdsList);
}

export function subscribeVacancyOverrides(
  onUpdate: (data: CloudVacancyOverridesMap) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  let jobsMap: Record<string, VacancyItem> = {};
  let overridesMap: Record<string, VacancyItem> = {};
  let deletedIdsList: string[] = [];

  const emitMerged = () => {
    onUpdate(mergeJobsAndOverrides(jobsMap, overridesMap, deletedIdsList));
  };

  const jobsQuery = query(collection(db, JOBS_COLLECTION), limit(CLOUD_QUERY_LIMIT));
  const unsubJobs = onSnapshot(
    jobsQuery,
    (snapshot) => {
      jobsMap = parseJobsSnapshot(snapshot);
      emitMerged();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, JOBS_COLLECTION);
      } catch (wrappedErr) {
        if (onError) onError(wrappedErr as Error);
      }
    }
  );

  const overridesQuery = query(
    collection(db, VACANCY_OVERRIDES_COLLECTION),
    limit(CLOUD_QUERY_LIMIT)
  );
  const unsubOverrides = onSnapshot(
    overridesQuery,
    (snapshot) => {
      const parsed = parseOverridesSnapshot(snapshot);
      overridesMap = parsed.overrides;
      deletedIdsList = parsed.deletedIds;
      emitMerged();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, VACANCY_OVERRIDES_COLLECTION);
      } catch (wrappedErr) {
        if (onError) onError(wrappedErr as Error);
      }
    }
  );

  return () => {
    unsubJobs();
    unsubOverrides();
  };
}

/**
 * Deletes a job post from the Firestore `jobs` collection (`/jobs/{jobId}`)
 * and marks it deleted in `/vacancy_overrides/{jobId}` so even built-in posts are hidden across devices.
 */
export async function markVacancyDeletedInCloud(
  vacancyIdRaw: string,
  existingVacancy?: VacancyItem
): Promise<CloudSyncResult> {
  const user = auth.currentUser;
  if (!user || !user.email || user.email.toLowerCase() !== 'rahulmathuriya7878@gmail.com') {
    return {
      synced: false,
      collection: JOBS_COLLECTION,
      reason: 'auth_required',
      message: 'पोस्ट को सभी फोन से हटाने के लिए Google एडमिन लॉगिन आवश्यक है।',
    };
  }

  const jobId = sanitizeString(vacancyIdRaw, 128).trim();
  if (!jobId || !VALID_ID_REGEX.test(jobId)) {
    return {
      synced: false,
      collection: JOBS_COLLECTION,
      reason: 'invalid_id',
      message: 'अमान्य पोस्ट ID।',
    };
  }

  const jobDocPath = `${JOBS_COLLECTION}/${jobId}`;
  const jobDocRef = doc(db, JOBS_COLLECTION, jobId);

  try {
    await deleteDoc(jobDocRef);

    // Also record deletion tombstone in vacancy_overrides so default initial posts stay deleted
    const overridePath = `${VACANCY_OVERRIDES_COLLECTION}/${jobId}`;
    const overrideRef = doc(db, VACANCY_OVERRIDES_COLLECTION, jobId);
    try {
      let existingCreatedAt: unknown = null;
      const existingSnap = await getDoc(overrideRef);
      if (existingSnap.exists()) {
        existingCreatedAt = existingSnap.data()?.createdAt || null;
      }
      await setDoc(overrideRef, {
        vacancyId: jobId,
        isDeleted: true,
        title: sanitizeString(existingVacancy?.title || jobId, 500),
        titleHi: sanitizeString(existingVacancy?.titleHi || jobId, 500),
        category: sanitizeCategory(existingVacancy?.category),
        payload: {},
        updatedByUid: user.uid,
        createdAt: existingCreatedAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (overrideErr) {
      try {
        handleFirestoreError(overrideErr, OperationType.WRITE, overridePath);
      } catch {
        // Primary delete from jobs succeeded
      }
    }

    return {
      synced: true,
      collection: JOBS_COLLECTION,
      docId: jobId,
    };
  } catch (error) {
    const rawMessage = error instanceof Error ? error.message : String(error);
    try {
      handleFirestoreError(error, OperationType.DELETE, jobDocPath);
    } catch {
      // Structured error logged
    }
    return {
      synced: false,
      collection: JOBS_COLLECTION,
      reason: rawMessage.toLowerCase().includes('permission') ? 'permission_denied' : 'error',
      message: rawMessage,
    };
  }
}
