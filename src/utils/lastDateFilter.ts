import type { LanguageMode, VacancyItem } from '../types';

export type LastDateFilterMode = 'all' | 'open' | 'closing_soon' | 'this_month' | 'closed';
export type LastDateSortMode = 'newest' | 'last_date_asc' | 'last_date_desc';

export type LastDateState =
  | 'today'
  | 'closing_soon'
  | 'open'
  | 'ongoing'
  | 'closed'
  | 'tba'
  | 'none';

export interface PostLastDateMeta {
  rawText: string;
  isoDate: string | null;
  displayDate: string;
  state: LastDateState;
  daysRemaining: number | null;
  statusLabelHi: string;
  statusLabelEn: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;

const HINDI_MONTH_MAP: Record<string, number> = {
  'जनवरी': 0,
  'फरवरी': 1,
  'मार्च': 2,
  'अप्रैल': 3,
  'मई': 4,
  'जून': 5,
  'जुलाई': 6,
  'अगस्त': 7,
  'सितंबर': 8,
  'सितम्बर': 8,
  'अक्टूबर': 9,
  'अक्तूबर': 9,
  'नवंबर': 10,
  'नवम्बर': 10,
  'दिसंबर': 11,
  'दिसम्बर': 11,
};

const ENGLISH_MONTH_MAP: Record<string, number> = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function isValidYmd(year: number, monthIndex: number, day: number): boolean {
  if (year < 2000 || year > 2100 || monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return false;
  }
  const d = new Date(Date.UTC(year, monthIndex, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === monthIndex &&
    d.getUTCDate() === day
  );
}

function toIsoYmd(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function isoToUtcMidnightMs(isoYmd: string): number {
  const m = isoYmd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return 0;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function formatIsoToDisplayDDMMYYYY(isoYmd: string): string {
  const m = isoYmd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoYmd;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

export function getTodayIsoIST(): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) {
      return formatted;
    }
  } catch {
    // Fallback to manual IST offset (+05:30)
  }
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return `${ist.getUTCFullYear()}-${pad2(ist.getUTCMonth() + 1)}-${pad2(ist.getUTCDate())}`;
}

/**
 * Extracts raw applyLastDate string directly from VacancyItem without skipping scheme posts.
 */
export function extractRawLastDateText(item?: Partial<VacancyItem> | null): string {
  if (!item) return '';

  const raw = item.importantDates;
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const val = raw.applyLastDate || raw.lastDate || raw.feeLastDate || '';
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  } else if (Array.isArray(raw)) {
    for (const entry of raw) {
      const key = String(entry?.key || '').trim();
      const lbl = String(entry?.label || '').toLowerCase();
      const val = typeof entry?.value === 'string' ? entry.value.trim() : '';
      if (!val) continue;
      if (
        key === 'applyLastDate' ||
        key === 'lastDate' ||
        lbl.includes('last date') ||
        lbl.includes('अंतिम तिथि') ||
        lbl.includes('अन्तिम तिथि')
      ) {
        return val;
      }
    }
    for (const entry of raw) {
      const key = String(entry?.key || '').trim();
      const val = typeof entry?.value === 'string' ? entry.value.trim() : '';
      if (val && key === 'feeLastDate') {
        return val;
      }
    }
  }

  if (item.yojanaOverview?.applyLastDate && typeof item.yojanaOverview.applyLastDate === 'string') {
    return item.yojanaOverview.applyLastDate.trim();
  }

  return '';
}

/**
 * Extracts the latest valid ISO `YYYY-MM-DD` date found inside a raw last-date string.
 * Supports ISO, DD-MM-YYYY, DD/MM/YYYY, DD.MM.YYYY, multi-date strings ("21-12-2026 एवं 22-12-2026"),
 * Hindi month names ("22 दिसंबर 2026"), and English month names.
 */
export function parseLastDateToIso(rawText?: string | null): string | null {
  if (!rawText || typeof rawText !== 'string') return null;
  const text = rawText.trim();
  if (!text) return null;

  const candidates: string[] = [];

  // 1. YYYY-MM-DD anywhere in text
  for (const m of text.matchAll(/\b(20\d{2})-(0?[1-9]|1[0-2])-(0?[1-9]|[12]\d|3[01])\b/g)) {
    const y = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const d = Number(m[3]);
    if (isValidYmd(y, mo, d)) candidates.push(toIsoYmd(y, mo, d));
  }

  // 2. DD-MM-YYYY, DD/MM/YYYY, or DD.MM.YYYY anywhere in text
  for (const m of text.matchAll(/\b(0?[1-9]|[12]\d|3[01])[\/.\-](0?[1-9]|1[0-2])[\/.\-](20\d{2})\b/g)) {
    const d = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const y = Number(m[3]);
    if (isValidYmd(y, mo, d)) candidates.push(toIsoYmd(y, mo, d));
  }

  // 3. Hindi month formats: e.g. "25 दिसंबर 2026"
  for (const [mName, mIdx] of Object.entries(HINDI_MONTH_MAP)) {
    const regex = new RegExp(`(\\d{1,2})\\s*${mName}(?:\\s*,?\\s*(20\\d{2}))?`, 'g');
    for (const m of text.matchAll(regex)) {
      const d = Number(m[1]);
      const fallbackYear = text.match(/\b(20\d{2})\b/)?.[1];
      const y = Number(m[2] || fallbackYear || '2026');
      if (isValidYmd(y, mIdx, d)) candidates.push(toIsoYmd(y, mIdx, d));
    }
  }

  // 4. English month formats: e.g. "25 Dec 2026" or "December 25, 2026"
  const lower = text.toLowerCase();
  for (const [mName, mIdx] of Object.entries(ENGLISH_MONTH_MAP)) {
    const dmyRegex = new RegExp(`\\b(\\d{1,2})\\s+${mName}(?:\\s*,?\\s*(20\\d{2}))?\\b`, 'g');
    for (const m of lower.matchAll(dmyRegex)) {
      const d = Number(m[1]);
      const fallbackYear = lower.match(/\b(20\d{2})\b/)?.[1];
      const y = Number(m[2] || fallbackYear || '2026');
      if (isValidYmd(y, mIdx, d)) candidates.push(toIsoYmd(y, mIdx, d));
    }
    const mdyRegex = new RegExp(`\\b${mName}\\s+(\\d{1,2})(?:\\s*,?\\s*(20\\d{2}))?\\b`, 'g');
    for (const m of lower.matchAll(mdyRegex)) {
      const d = Number(m[1]);
      const fallbackYear = lower.match(/\b(20\d{2})\b/)?.[1];
      const y = Number(m[2] || fallbackYear || '2026');
      if (isValidYmd(y, mIdx, d)) candidates.push(toIsoYmd(y, mIdx, d));
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort();
  return candidates[candidates.length - 1];
}

/**
 * Resolves full deadline state and display labels for any VacancyItem.
 */
export function getPostLastDateMeta(
  item?: Partial<VacancyItem> | null,
  todayIso: string = getTodayIsoIST()
): PostLastDateMeta {
  const rawText = extractRawLastDateText(item);
  if (!rawText) {
    return {
      rawText: '',
      isoDate: null,
      displayDate: '—',
      state: 'none',
      daysRemaining: null,
      statusLabelHi: 'तिथि लागू नहीं',
      statusLabelEn: 'No deadline',
    };
  }

  const lower = rawText.toLowerCase();
  if (
    rawText.includes('वर्ष भर') ||
    rawText.includes('निरंतर') ||
    lower.includes('all year') ||
    lower.includes('ongoing')
  ) {
    return {
      rawText,
      isoDate: null,
      displayDate: 'वर्ष भर सक्रिय',
      state: 'ongoing',
      daysRemaining: null,
      statusLabelHi: 'वर्ष भर खुला',
      statusLabelEn: 'Open All Year',
    };
  }

  const isoDate = parseLastDateToIso(rawText);
  if (!isoDate) {
    if (
      rawText.includes('यथासमय') ||
      rawText.includes('शीघ्र') ||
      rawText.includes('जल्द') ||
      lower.includes('tba') ||
      lower.includes('soon')
    ) {
      return {
        rawText,
        isoDate: null,
        displayDate: rawText,
        state: 'tba',
        daysRemaining: null,
        statusLabelHi: 'तिथि शीघ्र घोषित',
        statusLabelEn: 'To Be Announced',
      };
    }

    return {
      rawText,
      isoDate: null,
      displayDate: rawText,
      state: 'none',
      daysRemaining: null,
      statusLabelHi: rawText,
      statusLabelEn: rawText,
    };
  }

  const todayMs = isoToUtcMidnightMs(todayIso);
  const targetMs = isoToUtcMidnightMs(isoDate);
  const daysRemaining = Math.round((targetMs - todayMs) / DAY_MS);
  const displayDate = formatIsoToDisplayDDMMYYYY(isoDate);

  if (daysRemaining < 0) {
    return {
      rawText,
      isoDate,
      displayDate,
      state: 'closed',
      daysRemaining,
      statusLabelHi: 'अंतिम तिथि समाप्त',
      statusLabelEn: 'Closed',
    };
  }

  if (daysRemaining === 0) {
    return {
      rawText,
      isoDate,
      displayDate,
      state: 'today',
      daysRemaining: 0,
      statusLabelHi: 'आज अंतिम दिन',
      statusLabelEn: 'Closes Today',
    };
  }

  if (daysRemaining <= 10) {
    return {
      rawText,
      isoDate,
      displayDate,
      state: 'closing_soon',
      daysRemaining,
      statusLabelHi: `${daysRemaining} दिन शेष`,
      statusLabelEn: `${daysRemaining}d left`,
    };
  }

  return {
    rawText,
    isoDate,
    displayDate,
    state: 'open',
    daysRemaining,
    statusLabelHi: `${daysRemaining} दिन शेष`,
    statusLabelEn: `${daysRemaining}d left`,
  };
}

export function matchesLastDateFilter(
  meta: PostLastDateMeta,
  filterMode: LastDateFilterMode,
  beforeDate: string = '',
  todayIso: string = getTodayIsoIST()
): boolean {
  if (beforeDate) {
    if (!meta.isoDate || meta.isoDate > beforeDate) {
      return false;
    }
  }

  switch (filterMode) {
    case 'all':
      return true;
    case 'open':
      return (
        meta.state === 'today' ||
        meta.state === 'closing_soon' ||
        meta.state === 'open' ||
        meta.state === 'ongoing'
      );
    case 'closing_soon':
      return meta.state === 'today' || meta.state === 'closing_soon';
    case 'this_month': {
      const currentMonthPrefix = todayIso.slice(0, 7);
      return (
        Boolean(meta.isoDate && meta.isoDate.startsWith(currentMonthPrefix)) &&
        meta.daysRemaining !== null &&
        meta.daysRemaining >= 0
      );
    }
    case 'closed':
      return meta.state === 'closed';
    default:
      return true;
  }
}

export interface LastDateBucketCounts {
  all: number;
  open: number;
  closing_soon: number;
  this_month: number;
  closed: number;
}

export function getLastDateBucketCounts(
  vacancies: VacancyItem[],
  todayIso: string = getTodayIsoIST()
): LastDateBucketCounts {
  const counts: LastDateBucketCounts = {
    all: vacancies.length,
    open: 0,
    closing_soon: 0,
    this_month: 0,
    closed: 0,
  };

  const monthPrefix = todayIso.slice(0, 7);
  for (const item of vacancies) {
    const meta = getPostLastDateMeta(item, todayIso);
    if (
      meta.state === 'today' ||
      meta.state === 'closing_soon' ||
      meta.state === 'open' ||
      meta.state === 'ongoing'
    ) {
      counts.open += 1;
    }
    if (meta.state === 'today' || meta.state === 'closing_soon') {
      counts.closing_soon += 1;
    }
    if (
      meta.isoDate &&
      meta.isoDate.startsWith(monthPrefix) &&
      meta.daysRemaining !== null &&
      meta.daysRemaining >= 0
    ) {
      counts.this_month += 1;
    }
    if (meta.state === 'closed') {
      counts.closed += 1;
    }
  }

  return counts;
}

function getAscSortRank(meta: PostLastDateMeta): number {
  if (meta.isoDate && meta.daysRemaining !== null && meta.daysRemaining >= 0) return 0;
  if (meta.state === 'ongoing') return 1;
  if (meta.state === 'tba') return 2;
  if (meta.state === 'closed') return 3;
  return 4;
}

function getDescSortRank(meta: PostLastDateMeta): number {
  if (meta.isoDate && meta.daysRemaining !== null && meta.daysRemaining >= 0) return 0;
  if (meta.state === 'ongoing') return 1;
  if (meta.state === 'tba') return 2;
  if (meta.state === 'closed') return 3;
  return 4;
}

export function filterAndSortByLastDate(
  vacancies: VacancyItem[],
  options: {
    filterMode: LastDateFilterMode;
    beforeDate?: string;
    sortMode?: LastDateSortMode;
    todayIso?: string;
  }
): Array<{ item: VacancyItem; meta: PostLastDateMeta }> {
  const todayIso = options.todayIso || getTodayIsoIST();
  const beforeDate = (options.beforeDate || '').trim();
  const sortMode = options.sortMode || 'newest';

  const matched = vacancies
    .map((item) => ({ item, meta: getPostLastDateMeta(item, todayIso) }))
    .filter(({ meta }) => matchesLastDateFilter(meta, options.filterMode, beforeDate, todayIso));

  if (sortMode === 'last_date_asc') {
    matched.sort((a, b) => {
      const rankDiff = getAscSortRank(a.meta) - getAscSortRank(b.meta);
      if (rankDiff !== 0) return rankDiff;
      if (a.meta.isoDate && b.meta.isoDate) {
        if (a.meta.state === 'closed' && b.meta.state === 'closed') {
          return b.meta.isoDate.localeCompare(a.meta.isoDate);
        }
        return a.meta.isoDate.localeCompare(b.meta.isoDate);
      }
      return 0;
    });
  } else if (sortMode === 'last_date_desc') {
    matched.sort((a, b) => {
      const rankDiff = getDescSortRank(a.meta) - getDescSortRank(b.meta);
      if (rankDiff !== 0) return rankDiff;
      if (a.meta.isoDate && b.meta.isoDate) {
        return b.meta.isoDate.localeCompare(a.meta.isoDate);
      }
      return 0;
    });
  }

  return matched;
}

export function getCategoryShortLabel(category: string, lang: LanguageMode = 'hi'): string {
  const isHi = lang === 'hi';
  switch (category) {
    case 'latest_job':
      return isHi ? 'लेटेस्ट जॉब' : 'Latest Job';
    case 'admit_card':
      return isHi ? 'एडमिट कार्ड' : 'Admit Card';
    case 'result':
      return isHi ? 'रिजल्ट' : 'Result';
    case 'exam_date':
      return isHi ? 'परीक्षा तिथि' : 'Exam Date';
    case 'news':
      return isHi ? 'लेटेस्ट न्यूज़' : 'Latest News';
    case 'scheme':
      return isHi ? 'सरकारी योजना' : 'Sarkari Yojana';
    case 'admission':
      return isHi ? 'एडमिशन' : 'Admission';
    case 'answer_key':
      return isHi ? 'उत्तर कुंजी' : 'Answer Key';
    case 'syllabus':
      return isHi ? 'सिलेबस' : 'Syllabus';
    default:
      return isHi ? 'अपडेट' : 'Update';
  }
}
