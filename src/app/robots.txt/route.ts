import { NextResponse } from 'next/server';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';

export async function GET() {
  const body = `User-agent: *
Allow: /
Disallow: /api/

User-agent: Googlebot
Allow: /
Disallow: /api/

User-agent: Googlebot-Image
Allow: /

User-agent: Googlebot-Mobile
Allow: /
Disallow: /api/

User-agent: Mediapartners-Google
Allow: /
Allow: /ads.txt
Disallow: /api/

User-agent: AdsBot-Google
Allow: /
Allow: /ads.txt
Disallow: /api/

User-agent: Google-adstxt
Allow: /ads.txt

User-agent: Bingbot
Allow: /
Disallow: /api/

Sitemap: ${DEFAULT_PRODUCTION_ORIGIN}/sitemap_index.xml
Sitemap: ${DEFAULT_PRODUCTION_ORIGIN}/sitemap.xml
Sitemap: ${DEFAULT_PRODUCTION_ORIGIN}/post-sitemap.xml
Sitemap: ${DEFAULT_PRODUCTION_ORIGIN}/news-sitemap.xml
`;

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
