import { NextResponse } from 'next/server';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import {
  compareVacanciesNewestFirst,
  filterActivePostsWithinDays,
  isPostMediaExpired,
  toIso8601DateString,
} from '@/utils/dateUtils';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';
import { getSocialOgImageUrl } from '@/utils/shareUtils';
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
    .filter((v) => {
      const key = v.id.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;

  activeVacancies.forEach((v) => {
    const validLastmod = getPostLastMod(v);
    const priority = v.isTrending || v.isHot ? '0.9' : '0.8';
    const includeImage = !isPostMediaExpired(v);
    const imageUrl = includeImage ? getSocialOgImageUrl(v) : '';
    xml += `  <url>\n    <loc>${escapeXml(`${baseUrl}/${encodeURIComponent(v.id)}`)}</loc>\n    <lastmod>${validLastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${priority}</priority>${
      includeImage
        ? `\n    <image:image>\n      <image:loc>${escapeXml(imageUrl)}</image:loc>\n    </image:image>`
        : ''
    }\n  </url>\n`;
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
