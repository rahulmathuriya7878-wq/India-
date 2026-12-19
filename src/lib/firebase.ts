import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  disableNetwork,
  doc,
  enableNetwork,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  try {
    const settings =
      typeof window !== 'undefined'
        ? {
            experimentalAutoDetectLongPolling: true,
            experimentalLongPollingOptions: { timeoutSeconds: 8 },
            ignoreUndefinedProperties: true,
          }
        : {
            ignoreUndefinedProperties: true,
          };
    return initializeFirestore(
      app,
      settings,
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

let hasTestedConnection = false;
let isTestingConnection = false;
let reachabilityCheckPromise: Promise<'reachable' | 'network_offline' | 'bad_config'> | null = null;
let reachabilityCheckedAt = 0;

const WATCHSTREAM_WATCHDOG_MS = 8000;

export async function verifyFirestoreConfigReachable(): Promise<'reachable' | 'network_offline' | 'bad_config'> {
  if (typeof window === 'undefined') return 'reachable';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'network_offline';
  }

  const now = Date.now();
  if (reachabilityCheckPromise && now - reachabilityCheckedAt < 5000) {
    return reachabilityCheckPromise;
  }

  const projectId = firebaseConfig.projectId?.trim();
  const databaseId = firebaseConfig.firestoreDatabaseId?.trim();
  const apiKey = firebaseConfig.apiKey?.trim();

  if (
    !projectId ||
    !databaseId ||
    !apiKey ||
    projectId === 'remixed-project-id' ||
    databaseId === 'remixed-database-id'
  ) {
    return 'bad_config';
  }

  reachabilityCheckedAt = now;
  reachabilityCheckPromise = (async () => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/test/connection?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, { method: 'GET', cache: 'no-store', signal: controller.signal });
      if (res.status === 200) {
        return 'reachable';
      }
      if (res.status === 403) {
        const bodyText = await res.text().catch(() => '');
        return bodyText.includes('Missing or insufficient permissions') ? 'reachable' : 'bad_config';
      }
      if (res.status === 404) {
        const bodyText = await res.text().catch(() => '');
        // Document missing means the project + named database exist and responded cleanly
        if (bodyText.includes('documents/test/connection')) {
          return 'reachable';
        }
        return 'bad_config';
      }
      if (res.status === 400) {
        return 'bad_config';
      }
      return 'network_offline';
    } catch {
      return 'network_offline';
    } finally {
      window.clearTimeout(timeoutId);
    }
  })();

  return reachabilityCheckPromise;
}

function scheduleTestWhenVisibleOrOnline(): void {
  if (typeof window === 'undefined') return;
  const retry = () => {
    if (
      (typeof document === 'undefined' || document.visibilityState === 'visible') &&
      (typeof navigator === 'undefined' || navigator.onLine !== false)
    ) {
      document.removeEventListener('visibilitychange', retry);
      window.removeEventListener('online', retry);
      void testFirestoreConnection();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', retry);
  }
  window.addEventListener('online', retry);
}

export async function testFirestoreConnection(): Promise<void> {
  if (typeof window === 'undefined' || hasTestedConnection || isTestingConnection) return;
  if (
    (typeof navigator !== 'undefined' && navigator.onLine === false) ||
    (typeof document !== 'undefined' && document.visibilityState === 'hidden')
  ) {
    scheduleTestWhenVisibleOrOnline();
    return;
  }

  isTestingConnection = true;
  try {
    const reachability = await verifyFirestoreConfigReachable();
    if (reachability === 'bad_config') {
      hasTestedConnection = true;
      console.error('Please check your Firebase configuration.');
      return;
    }
    if (reachability === 'network_offline') {
      console.warn('Firestore connection delayed or offline; operating with local cache until reconnected.');
      scheduleTestWhenVisibleOrOnline();
      return;
    }

    hasTestedConnection = true;

    let cancelledDueToBackgroundOrOffline = false;
    let watchdogTriggered = false;
    let watchdogTimer: number | null = null;

    const cancelWatchStreamBeforeTimeout = (reason: 'timeout' | 'hidden_or_offline') => {
      if (watchdogTriggered) return;
      watchdogTriggered = true;
      if (reason === 'hidden_or_offline') {
        cancelledDueToBackgroundOrOffline = true;
      }
      void disableNetwork(db).catch(() => {});
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        cancelWatchStreamBeforeTimeout('hidden_or_offline');
      }
    };
    const handleOffline = () => {
      cancelWatchStreamBeforeTimeout('hidden_or_offline');
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    window.addEventListener('offline', handleOffline);
    watchdogTimer = window.setTimeout(() => {
      cancelWatchStreamBeforeTimeout('timeout');
    }, WATCHSTREAM_WATCHDOG_MS);

    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
      if (
        watchdogTriggered ||
        message.includes('the client is offline') ||
        message.includes('unavailable')
      ) {
        if (cancelledDueToBackgroundOrOffline) {
          hasTestedConnection = false;
          scheduleTestWhenVisibleOrOnline();
        } else {
          const status = await verifyFirestoreConfigReachable();
          if (status === 'bad_config') {
            console.error('Please check your Firebase configuration.');
          } else {
            console.warn('Firestore connection delayed or offline; operating with local cache until reconnected.');
          }
        }
      }
    } finally {
      if (watchdogTimer !== null) {
        window.clearTimeout(watchdogTimer);
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      window.removeEventListener('offline', handleOffline);

      if (watchdogTriggered) {
        if (
          (typeof document === 'undefined' || document.visibilityState === 'visible') &&
          (typeof navigator === 'undefined' || navigator.onLine !== false)
        ) {
          await enableNetwork(db).catch(() => {});
        } else {
          const reenableOnVisible = () => {
            if (
              (typeof document === 'undefined' || document.visibilityState === 'visible') &&
              (typeof navigator === 'undefined' || navigator.onLine !== false)
            ) {
              document.removeEventListener('visibilitychange', reenableOnVisible);
              window.removeEventListener('online', reenableOnVisible);
              void enableNetwork(db).catch(() => {});
            }
          };
          if (typeof document !== 'undefined') {
            document.addEventListener('visibilitychange', reenableOnVisible);
          }
          window.addEventListener('online', reenableOnVisible);
        }
      }
    }
  } finally {
    isTestingConnection = false;
  }
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    void testFirestoreConnection();
  }, 500);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider: any) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
