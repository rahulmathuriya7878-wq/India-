import type { VacancyItem } from '../types';
import { MEDIA_RETENTION_MAX_AGE_DAYS, stripMediaFromOldPosts } from './dateUtils';

export const REMOVED_VACANCY_IDS: readonly string[] = [
  'ugc-net-2026-june',
  'ugc-net-2026-dec',
  'bsf-si-ldce-recruitment-2026',
  'rajasthan-cet-2027-updated-recruitment',
  'csir-npl-mts-recruitment-2026',
  'indian-army-tes-57-recruitment-2026',
  'rajasthan-police-constable-recruitment-2026',
  'rajasthan-high-court-system-assistant-clerk-2026',
  'rrc-nr-apprentice-recruitment-2026',
  'dsssb-sweeper-chowkidar-recruitment-2026',
  'ibps-so-specialist-officer-recruitment-2026',
  'ssc-gd-constable-recruitment-2026',
];

const REMOVED_VACANCY_SET = new Set(REMOVED_VACANCY_IDS);

export interface MergeStoredVacanciesOptions {
  stored: VacancyItem[] | null | undefined;
  initialVacancies: VacancyItem[];
  deletedIds?: string[];
  maxMediaAgeDays?: number;
  referenceNowMs?: number;
}

/**
 * Merges cached localStorage vacancies with fresh `INITIAL_VACANCIES`.
 * Built-in posts from `initialVacancies` ALWAYS take precedence over stale
 * cached copies so category moves, date updates, and post edits show immediately
 * for returning visitors without being reverted by localStorage.
 */
export function mergeStoredVacanciesWithInitial({
  stored,
  initialVacancies,
  deletedIds = [],
  maxMediaAgeDays = MEDIA_RETENTION_MAX_AGE_DAYS,
  referenceNowMs = Date.now(),
}: MergeStoredVacanciesOptions): VacancyItem[] {
  const deletedSet = new Set(deletedIds);
  const initialMap = new Map<string, VacancyItem>();
  initialVacancies.forEach((item) => {
    initialMap.set(item.id, item);
  });

  const cachedCustomItems: VacancyItem[] = [];
  if (Array.isArray(stored)) {
    const seenCustom = new Set<string>();
    for (const item of stored) {
      if (!item || typeof item.id !== 'string') continue;
      if (deletedSet.has(item.id) || REMOVED_VACANCY_SET.has(item.id)) continue;
      if (initialMap.has(item.id)) continue;
      if (seenCustom.has(item.id)) continue;
      seenCustom.add(item.id);
      cachedCustomItems.push(item);
    }
  }

  const cachedById = new Map<string, VacancyItem>();
  if (Array.isArray(stored)) {
    for (const item of stored) {
      if (item && typeof item.id === 'string' && !cachedById.has(item.id)) {
        cachedById.set(item.id, item);
      }
    }
  }

  const activeInitial = initialVacancies
    .filter((initItem) => !deletedSet.has(initItem.id) && !REMOVED_VACANCY_SET.has(initItem.id))
    .map((initItem) => {
      const cached = cachedById.get(initItem.id);
      if (!cached) return initItem;
      if (!initItem.handwrittenNotes && cached.handwrittenNotes) {
        return {
          ...initItem,
          handwrittenNotes: cached.handwrittenNotes,
        };
      }
      return initItem;
    });

  return stripMediaFromOldPosts(
    [...activeInitial, ...cachedCustomItems],
    maxMediaAgeDays,
    referenceNowMs
  );
}
