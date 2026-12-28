import { NextResponse } from 'next/server';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterActivePostsWithinDays, toIso8601DateString } from '@/utils/dateUtils';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';
import type { VacancyItem } from '@/types';

export const dynamic = 'force-dynamic';

const FALLBACK_STABLE_DATE = '2026-12-22';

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

function getLatestDateForItems(items: VacancyItem[]): string {
  let latest = FALLBACK_STABLE_DATE;
  for (const item of items) {
    const d = getPostLastMod(item);
    if (d > latest) {
      latest = d;
    }
  }
  return latest;
}

export async function GET() {
  const baseUrl = DEFAULT_PRODUCTION_ORIGIN;
  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);
  const siteLatestMod = getLatestDateForItems(activeVacancies);

  const sitemaps: Array<{ url: string; lastmod: string }> = [
    { url: `${baseUrl}/sitemap.xml`, lastmod: siteLatestMod },
    { url: `${baseUrl}/post-sitemap.xml`, lastmod: siteLatestMod },
    { url: `${baseUrl}/news-sitemap.xml`, lastmod: siteLatestMod },
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const sm of sitemaps) {
    xml += `  <sitemap>\n    <loc>${escapeXml(sm.url)}</loc>\n    <lastmod>${sm.lastmod}</lastmod>\n  </sitemap>\n`;
  }
  xml += `</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
      'X-Robots-Tag': 'noindex, follow',
    },
  });
}
