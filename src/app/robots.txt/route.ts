import { NextResponse } from 'next/server';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';

export async function GET() {
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Disallow: /*?search=

User-agent: Googlebot
Allow: /
Disallow: /admin
Disallow: /api/
Disallow: /*?search=

User-agent: Googlebot-Image
Allow: /

User-agent: Googlebot-Mobile
Allow: /
Disallow: /admin
Disallow: /api/
Disallow: /*?search=

User-agent: Mediapartners-Google
Allow: /
Allow: /ads.txt
Disallow: /admin
Disallow: /api/

User-agent: AdsBot-Google
Allow: /
Allow: /ads.txt
Disallow: /admin
Disallow: /api/

User-agent: Google-adstxt
Allow: /ads.txt

User-agent: Bingbot
Allow: /
Disallow: /admin
Disallow: /api/
Disallow: /*?search=

Sitemap: ${DEFAULT_PRODUCTION_ORIGIN}/sitemap.xml
`;

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
