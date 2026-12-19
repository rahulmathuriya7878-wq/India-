import { NextRequest, NextResponse } from 'next/server';
import {
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
  getIndexableSiteUrls,
  submitFastIndex,
} from '@/utils/fastIndexing';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';

export async function GET(request: NextRequest) {
  const pingParam = request.nextUrl.searchParams.get('ping');
  if (pingParam === '1' || pingParam === 'true') {
    const result = await submitFastIndex(undefined, DEFAULT_PRODUCTION_ORIGIN);
    return NextResponse.json({
      ok: result.ok,
      service: 'sarkarivacancynews.com Fast Indexing Service',
      totalUrls: result.totalUrls,
      indexNowStatus: result.indexNowStatus,
      indexNowMessage: result.indexNowMessage,
      bingStatus: result.bingStatus,
      yandexStatus: result.yandexStatus,
      seznamStatus: result.seznamStatus,
      webSubStatus: result.webSubStatus,
      sitemapPingStatus: result.sitemapPingStatus,
      timestamp: result.timestamp,
    });
  }

  const allUrls = getIndexableSiteUrls(DEFAULT_PRODUCTION_ORIGIN);

  return NextResponse.json({
    ok: true,
    service: 'sarkarivacancynews.com Fast Indexing Service',
    protocol: 'IndexNow 1.0 + WebSub (PubSubHubbub)',
    host: new URL(DEFAULT_PRODUCTION_ORIGIN).host,
    key: INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY_LOCATION,
    sitemaps: [
      `${DEFAULT_PRODUCTION_ORIGIN}/sitemap_index.xml`,
      `${DEFAULT_PRODUCTION_ORIGIN}/sitemap.xml`,
      `${DEFAULT_PRODUCTION_ORIGIN}/post-sitemap.xml`,
      `${DEFAULT_PRODUCTION_ORIGIN}/news-sitemap.xml`,
      `${DEFAULT_PRODUCTION_ORIGIN}/rss.xml`,
    ],
    totalUrls: allUrls.length,
  });
}

export async function POST(request: NextRequest) {
  let body: { urls?: string[]; slug?: string } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  let urls: string[] | undefined = undefined;
  if (Array.isArray(body.urls) && body.urls.length > 0) {
    urls = body.urls.slice(0, 100);
  } else if (typeof body.slug === 'string' && body.slug.trim()) {
    urls = [
      `${DEFAULT_PRODUCTION_ORIGIN}/`,
      `${DEFAULT_PRODUCTION_ORIGIN}/${encodeURIComponent(body.slug.trim())}`,
    ];
  }

  const result = await submitFastIndex(urls, DEFAULT_PRODUCTION_ORIGIN);
  return NextResponse.json({
    ok: result.ok,
    totalUrls: result.totalUrls,
    indexNowStatus: result.indexNowStatus,
    indexNowMessage: result.indexNowMessage,
    bingStatus: result.bingStatus,
    yandexStatus: result.yandexStatus,
    seznamStatus: result.seznamStatus,
    webSubStatus: result.webSubStatus,
    sitemapPingStatus: result.sitemapPingStatus,
    timestamp: result.timestamp,
  });
}
