import { NextResponse } from 'next/server';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import {
  compareVacanciesNewestFirst,
  filterActivePostsWithinDays,
  toIso8601DateString,
} from '@/utils/dateUtils';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';

export const dynamic = 'force-dynamic';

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

  let rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n`;
  rss += `  <title>sarkarivacancynews.com - Sarkari Job Alerts</title>\n`;
  rss += `  <link>${baseUrl}</link>\n`;
  rss += `  <description>Latest UP, Rajasthan &amp; Central Government Job Notifications, Admit Cards, Results, and Sarkari Yojana</description>\n`;
  rss += `  <language>hi-IN</language>\n`;
  rss += `  <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />\n`;
  rss += `  <atom:link rel="hub" href="https://pubsubhubbub.appspot.com/" />\n`;
  rss += `  <atom:link rel="hub" href="https://superfeedr.com/hubbub" />\n`;

  activeVacancies.slice(0, 100).forEach((v) => {
    const safeIso = toIso8601DateString(v.updatedAt || v.createdAt, '2026-12-22');
    const safeTitle = (v.titleHi || v.title).replace(/\]\]>/g, ']]]]><![CDATA[>');
    const safeDesc = (v.briefSummaryHi || v.descriptionHi || v.title).replace(/\]\]>/g, ']]]]><![CDATA[>');
    rss += `  <item>\n`;
    rss += `    <title><![CDATA[${safeTitle}]]></title>\n`;
    rss += `    <link>${baseUrl}/${encodeURIComponent(v.id)}</link>\n`;
    rss += `    <guid isPermaLink="true">${baseUrl}/${encodeURIComponent(v.id)}</guid>\n`;
    rss += `    <description><![CDATA[${safeDesc}]]></description>\n`;
    rss += `    <pubDate>${new Date(safeIso).toUTCString()}</pubDate>\n`;
    rss += `  </item>\n`;
  });

  rss += `</channel>\n</rss>`;

  return new NextResponse(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=1800',
      'X-Robots-Tag': 'noindex, follow',
    },
  });
}
