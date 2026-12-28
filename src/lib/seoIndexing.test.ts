import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { INITIAL_VACANCIES } from '../data/mockVacancies';
import { buildPortalSsrSchemas } from './portalSsr';
import { buildFaqPageJsonLd } from '../utils/faqSchemaBuilder';
import { buildJobPostingJsonLd } from '../utils/jobSchemaBuilder';
import { middleware } from '../middleware';
import { GET as getSitemap } from '../app/sitemap.xml/route';
import { GET as getSitemapIndex } from '../app/sitemap_index.xml/route';
import { GET as getPostSitemap } from '../app/post-sitemap.xml/route';
import { GET as getNewsSitemap } from '../app/news-sitemap.xml/route';
import { GET as getRobotsTxt } from '../app/robots.txt/route';

test('buildPortalSsrSchemas uses Article for non-news posts, NewsArticle for news, and includes active JobPosting in SSR', () => {
  const jobPost = INITIAL_VACANCIES.find((v) => v.id === 'rbi-grade-a-general-recruitment-2026');
  assert.ok(jobPost, 'RBI Grade A post should exist');

  const jobSchemas = buildPortalSsrSchemas({
    activeVacancies: INITIAL_VACANCIES,
    matchedVacancy: jobPost,
    normalizedCat: jobPost.category,
    policyParam: null,
    categoryParam: null,
  });

  const entityObj = JSON.parse(jobSchemas.ssrPageEntityJson);
  assert.equal(entityObj['@type'], 'Article');
  assert.ok(jobSchemas.ssrJobPostingJson, 'Active job post should emit SSR JobPosting JSON-LD');
  const jobObj = JSON.parse(jobSchemas.ssrJobPostingJson);
  assert.equal(jobObj['@type'], 'JobPosting');
  assert.equal(jobObj['@id'], 'https://sarkarivacancynews.com/rbi-grade-a-general-recruitment-2026#job');

  const schemePost = INITIAL_VACANCIES.find((v) => v.id === 'kalibai-scooty-yojana-2026');
  assert.ok(schemePost, 'Kalibai scheme post should exist');
  const schemeSchemas = buildPortalSsrSchemas({
    activeVacancies: INITIAL_VACANCIES,
    matchedVacancy: schemePost,
    normalizedCat: schemePost.category,
    policyParam: null,
    categoryParam: null,
  });
  assert.equal(JSON.parse(schemeSchemas.ssrPageEntityJson)['@type'], 'Article');
  assert.equal(schemeSchemas.ssrJobPostingJson, '');

  const newsPost = INITIAL_VACANCIES.find((v) => v.category === 'news');
  assert.ok(newsPost, 'At least one news post should exist');
  const newsSchemas = buildPortalSsrSchemas({
    activeVacancies: INITIAL_VACANCIES,
    matchedVacancy: newsPost,
    normalizedCat: newsPost.category,
    policyParam: null,
    categoryParam: null,
  });
  assert.equal(JSON.parse(newsSchemas.ssrPageEntityJson)['@type'], 'NewsArticle');
});

test('buildJobPostingJsonLd skips expired JobPosting deadlines to avoid Search Console warnings', () => {
  const uptet = INITIAL_VACANCIES.find((v) => v.id === 'uptet-2026-notification-online-form');
  assert.ok(uptet);
  const expiredCheck = buildJobPostingJsonLd({
    vacancy: uptet,
    lang: 'hi',
    todayIso: '2026-12-28',
  });
  assert.equal(expiredCheck, null);
});

test('buildFaqPageJsonLd omits FAQPage schema when faqs section is deleted/hidden', () => {
  const basePost = INITIAL_VACANCIES.find((v) => v.id === 'rbi-grade-a-general-recruitment-2026');
  assert.ok(basePost);
  const hiddenFaqPost = {
    ...basePost,
    deletedSectionKeys: [...(basePost.deletedSectionKeys || []), 'faqs'],
  };
  assert.equal(
    buildFaqPageJsonLd({ vacancy: hiddenFaqPost, vacancies: INITIAL_VACANCIES, lang: 'hi' }),
    ''
  );
});

test('XML sitemaps and robots.txt include X-Robots-Tag noindex, follow and valid canonical URLs', async () => {
  for (const handler of [getSitemap, getSitemapIndex, getPostSitemap, getNewsSitemap, getRobotsTxt]) {
    const res = await handler();
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('X-Robots-Tag'), 'noindex, follow');
    const body = await res.text();
    assert.ok(!body.includes('http://sarkarivacancynews.com'), 'Must never emit non-HTTPS sarkarivacancynews.com links');
  }
});

test('middleware enforces X-Robots-Tag on manifest/favicon, 410 on removed slugs, and 301 on http/www only', () => {
  const manifestReq = new NextRequest('https://sarkarivacancynews.com/manifest.webmanifest', {
    headers: { host: 'sarkarivacancynews.com', 'x-forwarded-proto': 'https' },
  });
  const manifestRes = middleware(manifestReq);
  assert.equal(manifestRes.status, 200);
  assert.equal(manifestRes.headers.get('X-Robots-Tag'), 'noindex');

  const goneReq = new NextRequest('https://sarkarivacancynews.com/dsssb-sweeper-chowkidar-recruitment-2026', {
    headers: { host: 'sarkarivacancynews.com', 'x-forwarded-proto': 'https' },
  });
  const goneRes = middleware(goneReq);
  assert.equal(goneRes.status, 410);
  assert.equal(goneRes.headers.get('X-Robots-Tag'), 'noindex, nofollow');

  const httpReq = new NextRequest('http://sarkarivacancynews.com/rbi-grade-a-general-recruitment-2026', {
    headers: { host: 'sarkarivacancynews.com', 'x-forwarded-proto': 'http' },
  });
  const httpRes = middleware(httpReq);
  assert.equal(httpRes.status, 301);
  assert.equal(
    httpRes.headers.get('location'),
    'https://sarkarivacancynews.com/rbi-grade-a-general-recruitment-2026'
  );
});
