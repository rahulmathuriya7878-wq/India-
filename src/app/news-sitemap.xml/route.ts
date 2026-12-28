import { NextResponse } from 'next/server';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import {
  compareVacanciesNewestFirst,
  filterActivePostsWithinDays,
  toIso8601DateString,
} from '@/utils/dateUtils';
import { filterVacanciesByCategory } from '@/utils/categoryFilter';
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

export async function GET() {
  const baseUrl = DEFAULT_PRODUCTION_ORIGIN;
  const seen = new Set<string>();
  const activeVacancies = [...filterActivePostsWithinDays(INITIAL_VACANCIES)]
    .sort(compareVacanciesNewestFirst)
    .filter((item) => {
      const key = item.id.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  const nowMs = Date.now();
  const fortyEightHoursMs = 48 * 60 * 60 * 1000;
  const recentPosts = activeVacancies
    .filter((item) => {
      const iso = toIso8601DateString(
        item.updatedAt || item.createdAt || FALLBACK_STABLE_DATE,
        FALLBACK_STABLE_DATE
      );
      const ms = Date.parse(iso);
      return Number.isFinite(ms) && nowMs - ms <= fortyEightHoursMs && ms <= nowMs + 24 * 60 * 60 * 1000;
    })
    .slice(0, 1000);

  if (recentPosts.length > 0) {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n`;

    recentPosts.forEach((v) => {
      const validLastmod = getPostLastMod(v);
      const title = escapeXml(v.titleHi || v.title);
      xml += `  <url>\n    <loc>${escapeXml(`${baseUrl}/${encodeURIComponent(v.id)}`)}</loc>\n    <lastmod>${validLastmod}</lastmod>\n    <news:news>\n      <news:publication>\n        <news:name>sarkarivacancynews.com</news:name>\n        <news:language>hi</news:language>\n      </news:publication>\n      <news:publication_date>${validLastmod}</news:publication_date>\n      <news:title>${title}</news:title>\n    </news:news>\n  </url>\n`;
    });

    xml += `</urlset>`;

    return new NextResponse(xml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
        'X-Robots-Tag': 'noindex, follow',
      },
    });
  }

  // Fallback when no posts fall in the 48h window: always emit valid <url> entries so <urlset> is never empty
  const fallbackNewsPosts = filterVacanciesByCategory(activeVacancies, 'news').slice(0, 10);
  const fallbackPosts = fallbackNewsPosts.length > 0 ? fallbackNewsPosts : activeVacancies.slice(0, 10);
  const archiveLastMod = fallbackPosts.length > 0 ? getPostLastMod(fallbackPosts[0]) : FALLBACK_STABLE_DATE;

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  xml += `  <url>\n    <loc>${escapeXml(`${baseUrl}/news`)}</loc>\n    <lastmod>${archiveLastMod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;

  fallbackPosts.forEach((v) => {
    const validLastmod = getPostLastMod(v);
    xml += `  <url>\n    <loc>${escapeXml(`${baseUrl}/${encodeURIComponent(v.id)}`)}</loc>\n    <lastmod>${validLastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  });

  xml += `</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
      'X-Robots-Tag': 'noindex, follow',
    },
  });
}
