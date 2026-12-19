import { NextResponse } from 'next/server';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterActivePostsWithinDays, toIso8601DateString } from '@/utils/dateUtils';
import { filterVacanciesByCategory } from '@/utils/categoryFilter';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';
import type { VacancyItem } from '@/types';

const FALLBACK_STABLE_DATE = '2026-11-28';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getPostLastMod(v: VacancyItem): string {
  const rawDate = v.updatedAt || v.createdAt || FALLBACK_STABLE_DATE;
  return toIso8601DateString(rawDate, FALLBACK_STABLE_DATE).split('T')[0];
}

export async function GET() {
  const baseUrl = DEFAULT_PRODUCTION_ORIGIN;
  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);
  const allNewsPosts = filterVacanciesByCategory(activeVacancies, 'news');

  const nowMs = Date.now();
  const fortyEightHoursMs = 48 * 60 * 60 * 1000;
  const newsPosts = allNewsPosts.filter((item) => {
    const iso = toIso8601DateString(item.updatedAt || item.createdAt || FALLBACK_STABLE_DATE, FALLBACK_STABLE_DATE);
    const ms = Date.parse(iso);
    return Number.isFinite(ms) && nowMs - ms <= fortyEightHoursMs && ms <= nowMs + 24 * 60 * 60 * 1000;
  });

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n`;

  newsPosts.forEach((v) => {
    const validLastmod = getPostLastMod(v);
    const title = escapeXml(v.titleHi || v.title);
    const pubDate = validLastmod;
    xml += `  <url>\n    <loc>${escapeXml(`${baseUrl}/${encodeURIComponent(v.id)}`)}</loc>\n    <lastmod>${validLastmod}</lastmod>\n    <news:news>\n      <news:publication>\n        <news:name>sarkarivacancynews.com</news:name>\n        <news:language>hi</news:language>\n      </news:publication>\n      <news:publication_date>${pubDate}</news:publication_date>\n      <news:title>${title}</news:title>\n    </news:news>\n  </url>\n`;
  });

  xml += `</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
