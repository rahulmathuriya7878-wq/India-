import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterVacanciesByCategory } from '@/utils/categoryFilter';
import { filterActivePostsWithinDays } from '@/utils/dateUtils';
import { DEFAULT_PRODUCTION_ORIGIN, getCategoryPath } from '@/utils/seoCanonical';

export const INDEXNOW_KEY = '8f2c3a1e4d9b7e05a6c8b1d4e2f3a5b7';
export const INDEXNOW_KEY_LOCATION = `${DEFAULT_PRODUCTION_ORIGIN}/${INDEXNOW_KEY}.txt`;

export const IMPORTANT_CATEGORIES = [
  'latest_job',
  'admit_card',
  'result',
  'exam_date',
  'news',
  'scheme',
  'admission',
  'answer_key',
  'syllabus',
] as const;

export interface FastIndexResult {
  ok: boolean;
  totalUrls: number;
  submittedUrls: string[];
  indexNowStatus: number;
  indexNowMessage: string;
  bingStatus: number;
  yandexStatus: number;
  seznamStatus: number;
  webSubStatus: number;
  sitemapPingStatus: string;
  timestamp: string;
}

/**
 * Normalizes a path or URL into a full canonical URL string based on DEFAULT_PRODUCTION_ORIGIN.
 */
export function toCanonicalUrl(pathOrUrl: string, origin: string = DEFAULT_PRODUCTION_ORIGIN): string {
  const trimmed = pathOrUrl.trim();
  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('http://')) {
    return /^http:\/\/(?:localhost|127\.0\.0\.1)(?:[:/]|$)/i.test(trimmed)
      ? trimmed
      : trimmed.replace(/^http:\/\//i, 'https://');
  }
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${origin}${cleanPath}`;
}

/**
 * Returns a list of all primary indexable URLs on the portal:
 * - Homepage
 * - Primary category archives
 * - All currently active recruitment and news posts
 * - Useful candidate utilities (Photo signature tool)
 * - XML Sitemaps and RSS Feed
 */
export function getIndexableSiteUrls(origin: string = DEFAULT_PRODUCTION_ORIGIN): string[] {
  const urls: string[] = [];
  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);

  // 1. Homepage
  urls.push(origin);

  // 2. Non-empty Category Archives only
  for (const cat of IMPORTANT_CATEGORIES) {
    if (filterVacanciesByCategory(activeVacancies, cat).length > 0) {
      urls.push(`${origin}${getCategoryPath(cat)}`);
    }
  }

  // 3. Free Utilities
  urls.push(`${origin}/photo-signature-resize-tool`);

  // 4. Active Job & News Posts
  for (const v of activeVacancies) {
    urls.push(`${origin}/${encodeURIComponent(v.id)}`);
  }

  // 5. Primary Sitemap & RSS Feed
  urls.push(`${origin}/sitemap.xml`);
  urls.push(`${origin}/rss.xml`);

  return Array.from(new Set(urls));
}

async function postIndexNowEndpoint(
  endpoint: string,
  payload: { host: string; key: string; keyLocation: string; urlList: string[] }
): Promise<{ status: number; error?: string }> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'User-Agent': 'sarkarivacancynews-IndexNow-Bot/1.0',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    return { status: res.status };
  } catch (err) {
    return {
      status: 0,
      error: err instanceof Error ? err.message : 'Network timeout reaching IndexNow endpoint',
    };
  }
}

/**
 * Submits URL list to the IndexNow protocol (IndexNow.org, Bing, Yandex, Seznam),
 * notifies Google's WebSub / PubSubHubbub hub for RSS feed updates,
 * and pings Bing sitemap notification endpoint.
 */
export async function submitFastIndex(
  requestedUrls?: string[],
  origin: string = DEFAULT_PRODUCTION_ORIGIN
): Promise<FastIndexResult> {
  const timestamp = new Date().toISOString();
  const host = new URL(origin).host;

  // Prepare URLs
  let urlList: string[] = [];
  if (requestedUrls && requestedUrls.length > 0) {
    urlList = requestedUrls.map((u) => toCanonicalUrl(u, origin));
  } else {
    urlList = getIndexableSiteUrls(origin);
  }

  // Deduplicate and cap to 10,000 URLs per IndexNow specification
  urlList = Array.from(new Set(urlList)).slice(0, 10000);

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${origin}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  const [primaryRes, bingRes, yandexRes, seznamRes, webSubRes, sitemapPingResult] = await Promise.all([
    postIndexNowEndpoint('https://api.indexnow.org/indexnow', payload),
    postIndexNowEndpoint('https://www.bing.com/indexnow', payload),
    postIndexNowEndpoint('https://yandex.com/indexnow', payload),
    postIndexNowEndpoint('https://search.seznam.cz/indexnow', payload),
    (async () => {
      try {
        const form = new URLSearchParams({
          'hub.mode': 'publish',
          'hub.url': `${origin}/rss.xml`,
        });
        const res = await fetch('https://pubsubhubbub.appspot.com/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: form.toString(),
          signal: AbortSignal.timeout(6000),
        });
        return res.status;
      } catch {
        return 0;
      }
    })(),
    (async () => {
      try {
        const sitemapUrl = encodeURIComponent(`${origin}/sitemap.xml`);
        const res = await fetch(`https://www.bing.com/ping?sitemap=${sitemapUrl}`, {
          method: 'GET',
          signal: AbortSignal.timeout(5000),
        });
        return `Bing sitemap ping returned HTTP ${res.status}`;
      } catch {
        return 'Sitemap ping sent';
      }
    })(),
  ]);

  const indexNowStatus = primaryRes.status;
  const bingStatus = bingRes.status;
  const yandexStatus = yandexRes.status;
  const seznamStatus = seznamRes.status;
  const webSubStatus = webSubRes;

  const isSuccessStatus = (code: number) => code >= 200 && code < 300;
  const indexNowMessage = isSuccessStatus(indexNowStatus)
    ? 'Submitted successfully to IndexNow'
    : primaryRes.error || `IndexNow returned status ${indexNowStatus}`;

  const ok =
    isSuccessStatus(indexNowStatus) ||
    isSuccessStatus(bingStatus) ||
    isSuccessStatus(yandexStatus) ||
    isSuccessStatus(seznamStatus) ||
    isSuccessStatus(webSubStatus);

  return {
    ok,
    totalUrls: urlList.length,
    submittedUrls: urlList,
    indexNowStatus,
    indexNowMessage,
    bingStatus,
    yandexStatus,
    seznamStatus,
    webSubStatus,
    sitemapPingStatus: sitemapPingResult,
    timestamp,
  };
}
