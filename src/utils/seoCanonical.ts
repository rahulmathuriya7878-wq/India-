/**
 * SEO & Canonical URL Management Utility
 * Solves Google Search Console "Alternate page with proper canonical tag" indexation issues.
 * 
 * Rules enforced:
 * 1. Self-referential canonical tags on ALL crawlable pages (Homepage, Category pages, Vacancy detail pages).
 * 2. Unifies URL formats: canonicalizes /:slug across sitemaps, RSS, pushState, and social shares.
 * 3. Sanitizes tracking parameters (utm_*, fbclid, gclid, etc.) from canonical links.
 * 4. Ensures exactly one <link rel="canonical"> tag in <head>.
 * 5. Enforces the single authoritative production domain from NEXT_PUBLIC_SITE_URL (default: https://sarkarivacancynews.com).
 */

function resolveProductionOrigin(raw?: string): string {
  const fallback = 'https://sarkarivacancynews.com';
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return fallback;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname.includes('.') || /^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) {
      return fallback;
    }
    parsed.protocol = 'https:';
    return parsed.origin;
  } catch {
    return fallback;
  }
}

export const DEFAULT_PRODUCTION_ORIGIN = resolveProductionOrigin(process.env.NEXT_PUBLIC_SITE_URL);

/**
 * Always return the single authoritative production canonical origin
 * so preview hosts, apex domains, or alternate domains never compete as canonicals.
 */
export function getCanonicalOrigin(): string {
  return DEFAULT_PRODUCTION_ORIGIN;
}

export interface CanonicalParams {
  vacancyId?: string | null;
  category?: string | null;
  policy?: string | null;
  pathname?: string | null;
}

export const CATEGORY_CANONICAL_SLUGS: Record<string, string> = {
  latest_job: 'latest-job',
  admit_card: 'admit-card',
  result: 'result',
  answer_key: 'answer-key',
  scheme: 'scheme',
  admission: 'admission',
  exam_date: 'exam-date',
  news: 'news',
  syllabus: 'syllabus',
};

export const POLICY_CANONICAL_SLUGS: Record<string, string> = {
  about: 'about',
  contact: 'contact',
  privacy: 'privacy-policy',
  terms: 'terms',
  disclaimer: 'disclaimer',
  sitemap: 'sitemap-html',
};

const SLUG_TO_CATEGORY: Record<string, string> = Object.fromEntries(
  Object.entries(CATEGORY_CANONICAL_SLUGS).map(([k, v]) => [v, k])
);

const SLUG_TO_POLICY: Record<string, string> = Object.fromEntries(
  Object.entries(POLICY_CANONICAL_SLUGS).map(([k, v]) => [v, k])
);

export function getCategorySlug(categoryKey: string): string {
  const norm = normalizeBreadcrumbCategoryKey(categoryKey);
  return CATEGORY_CANONICAL_SLUGS[norm] || norm.replace(/_/g, '-');
}

export function getCategoryPath(categoryKey: string): string {
  return `/${getCategorySlug(categoryKey)}`;
}

export function resolveCategoryFromSlug(slug: string): string | null {
  return SLUG_TO_CATEGORY[slug.trim().toLowerCase()] || null;
}

export function getPolicySlug(policyKey: string): string {
  const norm = policyKey.trim().toLowerCase();
  return POLICY_CANONICAL_SLUGS[norm] || norm;
}

export function getPolicyPath(policyKey: string): string {
  return `/${getPolicySlug(policyKey)}`;
}

export function resolvePolicyFromSlug(slug: string): string | null {
  return SLUG_TO_POLICY[slug.trim().toLowerCase()] || null;
}

export function isPolicyPathname(pathname: string): boolean {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return Boolean(SLUG_TO_POLICY[clean]);
}

/**
 * Calculates the exact canonical URL for the current view state.
 * Guarantees that every distinct view has a single clean, query-free self-referential canonical tag.
 */
export function buildCanonicalUrl(params: CanonicalParams = {}): string {
  const origin = getCanonicalOrigin();

  // 1. Vacancy / Post Detail View
  if (params.vacancyId) {
    const cleanId = params.vacancyId.replace(/^\/+|\/+$/g, '').trim();
    return `${origin}/${encodeURIComponent(cleanId)}`;
  }

  // 2. Category Archive View (clean path e.g. /news, /latest-job)
  if (params.category && params.category !== 'ALL') {
    return `${origin}${getCategoryPath(params.category)}`;
  }

  // 3. Policy View (clean path e.g. /privacy-policy, /about, /contact)
  if (params.policy) {
    const cleanPolicy = params.policy.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
    if (cleanPolicy) {
      return `${origin}${getPolicyPath(cleanPolicy)}`;
    }
  }

  // 4. Fallback to clean path if specific valid subpath
  if (params.pathname) {
    const cleanPath = params.pathname.replace(/^\/+|\/+$/g, '').trim();
    if (cleanPath === 'photo-signature-resize-tool') {
      return `${origin}/photo-signature-resize-tool`;
    }
    if (cleanPath && !cleanPath.includes('.') && cleanPath !== '') {
      return `${origin}/${encodeURIComponent(cleanPath)}`;
    }
  }

  // 5. Default Home Portal URL (exact match with Next.js Metadata canonical)
  return origin;
}

/**
 * Formats a clean meta description targeting ~120-160 characters at word boundaries
 * without cutting mid-word or overflowing search snippets.
 */
export function formatMetaDescription(
  raw?: string | null,
  fallback = 'sarkarivacancynews.com पर उत्तर प्रदेश, राजस्थान व केंद्र सरकार की नवीनतम भर्तियों, एडमिट कार्ड, रिजल्ट व योजनाओं की सटीक जानकारी देखें।'
): string {
  const cleaned = (raw || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[✍️📌🚨🎯📄⚠️👇•|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const source = cleaned.length >= 40 ? cleaned : fallback;
  if (source.length <= 158) return source;
  const sliced = source.slice(0, 155);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;.\-–—]+$/, '').trim();
  return `${trimmed}...`;
}

/**
 * Formats a concise, keyword-first SERP <title> targeting <= 62 characters
 * so Google does not truncate titles while keeping full Hindi headlines in <h1>.
 */
export function formatSeoTitle(
  raw?: string | null,
  brandSuffix = 'Sarkari Vacancy News',
  maxLength = 62
): string {
  const cleaned = (raw || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[✍️📌🚨🎯📄⚠️👇•]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const fallback = 'Sarkari Vacancy News: Govt Jobs, Result & Admit Card 2026';
  if (!cleaned) return fallback;

  const fullWithBrand = brandSuffix ? `${cleaned} | ${brandSuffix}` : cleaned;
  if (fullWithBrand.length <= maxLength) return fullWithBrand;
  if (cleaned.length <= maxLength) return cleaned;

  const sliced = cleaned.slice(0, maxLength - 3);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = (lastSpace >= 28 ? sliced.slice(0, lastSpace) : sliced)
    .replace(/[,:;.\-–—|]+$/, '')
    .trim();
  return `${cut}...`;
}

/**
 * Applies the canonical link tag and OpenGraph URL tag to the document <head>.
 * Removes any stray duplicate canonical tags.
 */
export function applyCanonicalTag(canonicalUrl: string): void {
  if (typeof document === 'undefined') return;

  try {
    // Clean up any extra duplicate canonical tags that might have been injected
    const allCanonicals = document.querySelectorAll('link[rel="canonical"]');
    if (allCanonicals.length > 1) {
      for (let i = 1; i < allCanonicals.length; i++) {
        allCanonicals[i].remove();
      }
    }

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      canonicalEl.id = 'primary-canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    // Sync OpenGraph URL
    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);
  } catch (err) {
    console.warn('Failed to apply canonical tag', err);
  }
}

export interface BreadcrumbTrailInput {
  origin?: string;
  lang?: 'hi' | 'en';
  categoryKey?: string | null;
  categoryLabel?: string | null;
  vacancyId?: string | null;
  vacancyTitle?: string | null;
  policyKey?: string | null;
  policyLabel?: string | null;
}

export function getBreadcrumbCategoryLabel(categoryKey: string, lang: 'hi' | 'en' = 'hi'): string {
  const map: Record<string, { hi: string; en: string }> = {
    latest_job: { hi: 'सरकारी नौकरियां (Latest Jobs)', en: 'Latest Jobs' },
    ugc_net: { hi: 'सरकारी नौकरियां (Latest Jobs)', en: 'Latest Jobs' },
    admit_card: { hi: 'प्रवेश पत्र (Admit Card)', en: 'Admit Cards' },
    result: { hi: 'परीक्षा परिणाम (Result)', en: 'Results' },
    answer_key: { hi: 'उत्तर कुंजी (Answer Key)', en: 'Answer Key' },
    scheme: { hi: 'सरकारी योजनाएं (Sarkari Yojana)', en: 'Sarkari Yojana' },
    admission: { hi: 'एडमिशन (Admission)', en: 'Admission' },
    news: { hi: 'लेटेस्ट न्यूज़ (Latest News)', en: 'Latest News' },
    exam_date: { hi: 'परीक्षा तिथियां (Exam Dates)', en: 'Exam Dates' },
    syllabus: { hi: 'पाठ्यक्रम (Syllabus)', en: 'Syllabus' },
    upcoming: { hi: 'आगामी भर्तियां (Upcoming)', en: 'Upcoming Vacancies' },
  };
  const entry = map[categoryKey];
  if (entry) return lang === 'hi' ? entry.hi : entry.en;
  return lang === 'hi' ? 'सरकारी भर्तियां (Latest Jobs)' : 'Latest Jobs';
}

export function normalizeBreadcrumbCategoryKey(categoryKey?: string | null): string {
  if (!categoryKey || categoryKey === 'ALL' || categoryKey === 'job' || categoryKey === 'ugc_net') {
    return 'latest_job';
  }
  return categoryKey;
}

/**
 * Builds a valid Schema.org BreadcrumbList JSON-LD object matching the current navigation hierarchy:
 * - Home: [Home]
 * - Category: [Home, Category]
 * - Job Post: [Home, Category, Job]
 * - Policy Page: [Home, Policy]
 */
export function buildBreadcrumbSchema(input: BreadcrumbTrailInput = {}) {
  const origin = (input.origin || getCanonicalOrigin()).replace(/\/+$/, '');
  const lang = input.lang || 'hi';
  const homeName = lang === 'hi' ? 'मुख्य पृष्ठ (Home)' : 'Home';
  const homeUrl = origin;

  const items: Array<{
    '@type': 'ListItem';
    position: number;
    name: string;
    item: string;
  }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: homeName,
      item: homeUrl,
    },
  ];

  let pageCanonical = homeUrl;

  if (input.vacancyId) {
    const cleanCat = normalizeBreadcrumbCategoryKey(input.categoryKey);
    const catLabel = input.categoryLabel || getBreadcrumbCategoryLabel(cleanCat, lang);
    const catUrl = `${origin}${getCategoryPath(cleanCat)}`;
    const jobUrl = `${origin}/${encodeURIComponent(input.vacancyId)}`;

    items.push({
      '@type': 'ListItem',
      position: 2,
      name: catLabel,
      item: catUrl,
    });
    items.push({
      '@type': 'ListItem',
      position: 3,
      name: input.vacancyTitle || input.vacancyId,
      item: jobUrl,
    });
    pageCanonical = jobUrl;
  } else if (input.categoryKey && input.categoryKey !== 'ALL') {
    const cleanCat = normalizeBreadcrumbCategoryKey(input.categoryKey);
    const catLabel = input.categoryLabel || getBreadcrumbCategoryLabel(cleanCat, lang);
    const catUrl = `${origin}${getCategoryPath(cleanCat)}`;

    items.push({
      '@type': 'ListItem',
      position: 2,
      name: catLabel,
      item: catUrl,
    });
    pageCanonical = catUrl;
  } else if (input.policyKey) {
    const policyUrl = `${origin}${getPolicyPath(input.policyKey)}`;
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: input.policyLabel || input.policyKey,
      item: policyUrl,
    });
    pageCanonical = policyUrl;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${pageCanonical}#breadcrumb`,
    itemListElement: items,
  };
}

/**
 * Updates or injects <script id="dynamic-breadcrumb-schema-ld" type="application/ld+json">
 * in document <head> so Search Bots & Rich Results see the live breadcrumb hierarchy.
 */
export function applyBreadcrumbSchema(input: BreadcrumbTrailInput = {}): void {
  if (typeof document === 'undefined') return;
  try {
    // Ensure we never leave duplicate standalone BreadcrumbList scripts in <head>
    const ldScripts = document.querySelectorAll('script[type="application/ld+json"]');
    ldScripts.forEach((scriptEl) => {
      if (scriptEl.id !== 'dynamic-breadcrumb-schema-ld' && scriptEl.textContent?.includes('"BreadcrumbList"') && !scriptEl.textContent?.includes('"@graph"')) {
        scriptEl.remove();
      }
    });

    let breadcrumbScript = document.getElementById('dynamic-breadcrumb-schema-ld') as HTMLScriptElement | null;
    if (!breadcrumbScript) {
      breadcrumbScript = document.createElement('script');
      breadcrumbScript.id = 'dynamic-breadcrumb-schema-ld';
      breadcrumbScript.type = 'application/ld+json';
      document.head.appendChild(breadcrumbScript);
    }
    const schema = buildBreadcrumbSchema(input);
    breadcrumbScript.textContent = JSON.stringify(schema, null, 2);
  } catch (err) {
    console.warn('Failed to apply dynamic BreadcrumbList JSON-LD', err);
  }
}

