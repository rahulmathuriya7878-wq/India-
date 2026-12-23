import { NextResponse } from 'next/server';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import {
  compareVacanciesNewestFirst,
  filterActivePostsWithinDays,
  isPostMediaExpired,
  toIso8601DateString,
} from '@/utils/dateUtils';
import { filterVacanciesByCategory } from '@/utils/categoryFilter';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';
import { getSocialOgImageUrl } from '@/utils/shareUtils';
import type { VacancyItem } from '@/types';

const INDEXABLE_CATEGORIES = [
  'latest_job',
  'admit_card',
  'result',
  'answer_key',
  'scheme',
  'admission',
  'exam_date',
  'news',
] as const;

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
  const seen = new Set<string>();
  const activeVacancies = [...filterActivePostsWithinDays(INITIAL_VACANCIES)]
    .sort(compareVacanciesNewestFirst)
    .filter((v) => {
      const key = v.id.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const siteLatestMod = getLatestDateForItems(activeVacancies);

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
  xml += `  <url>\n    <loc>${escapeXml(baseUrl)}</loc>\n    <lastmod>${siteLatestMod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n    <image:image>\n      <image:loc>${escapeXml(`${baseUrl}/og-preview.png`)}</image:loc>\n    </image:image>\n  </url>\n`;

  INDEXABLE_CATEGORIES.forEach((cat) => {
    const catItems = filterVacanciesByCategory(activeVacancies, cat);
    if (catItems.length === 0) return;
    const catLastMod = getLatestDateForItems(catItems);
    xml += `  <url>\n    <loc>${escapeXml(`${baseUrl}/?category=${cat}`)}</loc>\n    <lastmod>${catLastMod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
  });

  xml += `  <url>\n    <loc>${escapeXml(`${baseUrl}/photo-signature-resize-tool`)}</loc>\n    <lastmod>${FALLBACK_STABLE_DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;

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

  const policyPages: Array<{ slug: string; priority: string }> = [
    { slug: 'about', priority: '0.6' },
    { slug: 'contact', priority: '0.6' },
    { slug: 'privacy', priority: '0.5' },
    { slug: 'terms', priority: '0.5' },
    { slug: 'disclaimer', priority: '0.5' },
  ];
  policyPages.forEach((p) => {
    xml += `  <url>\n    <loc>${escapeXml(`${baseUrl}/?policy=${p.slug}`)}</loc>\n    <lastmod>${FALLBACK_STABLE_DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${p.priority}</priority>\n  </url>\n`;
  });

  xml += `</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
