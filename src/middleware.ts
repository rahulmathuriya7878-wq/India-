import { NextRequest, NextResponse } from 'next/server';

const CANONICAL_ORIGIN = (() => {
  const fallback = 'https://sarkarivacancynews.com';
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return fallback;
  try {
    const parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!parsed.hostname.includes('.') || /^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) {
      return fallback;
    }
    return parsed.origin;
  } catch {
    return fallback;
  }
})();

function normalizeCategoryKey(category: string): string {
  const lower = category.trim().toLowerCase();
  return lower === 'ugc_net' || lower === 'job' ? 'latest_job' : lower;
}

const KNOWN_POLICY_ALIASES: Record<string, string> = {
  about: 'about',
  'about-us': 'about',
  contact: 'contact',
  'contact-us': 'contact',
  privacy: 'privacy',
  'privacy-policy': 'privacy',
  terms: 'terms',
  'terms-and-conditions': 'terms',
  disclaimer: 'disclaimer',
  sitemap: 'sitemap',
};

const CATEGORY_PATH_ALIASES: Record<string, string> = {
  latest_job: 'latest_job',
  'latest-job': 'latest_job',
  'latest-jobs': 'latest_job',
  jobs: 'latest_job',
  job: 'latest_job',
  'sarkari-job': 'latest_job',
  'sarkari-jobs': 'latest_job',
  'sarkari-naukri': 'latest_job',
  'govt-jobs': 'latest_job',
  ugc_net: 'latest_job',
  'ugc-net': 'latest_job',
  admit_card: 'admit_card',
  'admit-card': 'admit_card',
  'admit-cards': 'admit_card',
  'hall-ticket': 'admit_card',
  result: 'result',
  results: 'result',
  'sarkari-result': 'result',
  'sarkari-results': 'result',
  answer_key: 'answer_key',
  'answer-key': 'answer_key',
  'answer-keys': 'answer_key',
  scheme: 'scheme',
  schemes: 'scheme',
  yojana: 'scheme',
  'sarkari-yojana': 'scheme',
  'sarkari-yojna': 'scheme',
  news: 'news',
  'latest-news': 'news',
  exam_date: 'exam_date',
  'exam-date': 'exam_date',
  'exam-dates': 'exam_date',
  syllabus: 'syllabus',
  admission: 'admission',
  admissions: 'admission',
  upcoming: 'upcoming',
};

const TOOL_PATH_ALIASES = new Set([
  'photo-signature-resize-tool',
  'photo-resize',
  'photo-resize-tool',
  'resize-tool',
  'photo-signature-resize',
  'photo-signature-tool',
]);

const REMOVED_VACANCY_SLUGS = new Set([
  'ugc-net-2026-june',
  'ugc-net-2026-dec',
  'bsf-si-ldce-recruitment-2026',
  'rajasthan-cet-2027-updated-recruitment',
  'csir-npl-mts-recruitment-2026',
  'indian-army-tes-57-recruitment-2026',
  'rajasthan-police-constable-recruitment-2026',
  'rajasthan-high-court-system-assistant-clerk-2026',
  'rrc-nr-apprentice-recruitment-2026',
  'dsssb-sweeper-chowkidar-recruitment-2026',
  'ibps-so-specialist-officer-recruitment-2026',
  'ssc-gd-constable-recruitment-2026',
]);

const ACTIVE_VACANCY_SLUGS: readonly string[] = [
  'vmou-kota-admission-2026-27-online-form',
  'ignou-january-2027-admission-online-form',
  'rajasthan-berojgari-bhatta-yojana-2026',
  'rrb-ntpc-graduate-level-admit-card-2026',
  'indian-coast-guard-assistant-commandant-gd-recruitment-2026',
  'cm-kamal-yojana-2026',
  'rbi-grade-a-general-recruitment-2026',
  'up-police-constable-recruitment-2026',
  'rajasthan-home-guard-recruitment-2026',
  'upsc-nda-1-recruitment-2026',
  'upsc-cds-1-recruitment-2026',
  'rajasthan-whatsapp-e-mitra-2026',
  'ugc-net-december-2026-admit-card',
  'rrc-er-act-apprentice-recruitment-2026',
  'railway-group-d-35600-vacancy-2026-news',
  'up-police-si-recruitment-2026',
  'uptet-2026-notification-online-form',
  'rajasthan-gargi-puraskar-balika-protsahan-yojana-2026',
  'rajasthan-palanhar-yojana-2026',
  'rajasthan-cet-12th-level-answer-key-2026',
  'rpsc-ras-prelims-admit-card-2026',
  'rajasthan-cet-admit-card-2026',
  'gopal-credit-card-yojana-2026',
  'rrb-group-d-result-2026',
  'rpsc-protection-officer-admit-card-2026',
  'rsmssb-teaching-associate-admit-card-2026',
  'ibps-rrb-officer-scale-1-admit-card-2026',
  'ssc-cgl-tier-1-result-2026',
  'rsmssb-junior-instructor-result-2026',
  'ibps-po-mains-result-scorecard-2026',
  'rpsc-ras-prelims-exam-date-2026',
  'ssc-chsl-tier-1-exam-date-2026',
  'upsc-ifs-mains-exam-schedule-2026',
  'rajasthan-sjed-scholarship-last-date-news-2026',
  'cm-higher-education-scholarship-yojana-2026',
  'devnarayan-chhatra-scooty-yojana-2026',
  'kalibai-scooty-yojana-2026',
];

const ACTIVE_VACANCY_SLUG_MAP = new Map<string, string>([
  ...ACTIVE_VACANCY_SLUGS.map((id): [string, string] => [id.toLowerCase(), id]),
  ['rajasthan-cet-12th-level-admit-card-2026', 'rajasthan-cet-admit-card-2026'],
]);

const STATIC_ASSET_EXTENSION_RE =
  /\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|cjs|map|txt|xml|json|webmanifest|woff2?|ttf|eot|otf|pdf|mp4|webm|wasm)$/i;

export function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const forwardedHost = (request.headers.get('x-forwarded-host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const rawHost = (forwardedHost || request.headers.get('host') || nextUrl.host || '').toLowerCase();
  const hostname = rawHost.split(':')[0] || '';
  const isLocalHost =
    hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0';
  const rawPath = nextUrl.pathname || '/';

  const cfVisitorRaw = (request.headers.get('cf-visitor') || '').toLowerCase();
  const isCfHttps = cfVisitorRaw.includes('"https"');
  const forwardedProto = (request.headers.get('x-forwarded-proto') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isHttpsRequest =
    isCfHttps || forwardedProto === 'https' || nextUrl.protocol === 'https:';

  let canonicalHost = 'sarkarivacancynews.com';
  try {
    canonicalHost = new URL(CANONICAL_ORIGIN).hostname.toLowerCase();
  } catch {
    canonicalHost = 'sarkarivacancynews.com';
  }
  const alternateHost = canonicalHost.startsWith('www.')
    ? canonicalHost.slice(4)
    : `www.${canonicalHost}`;

  const isPreviewMirrorHost =
    hostname.endsWith('.run.app') ||
    hostname.endsWith('.pages.dev') ||
    hostname.endsWith('.workers.dev');

  // Skip API routes, Next.js internals, Google verification HTML files, and static/feed files (after checking preview host / www redirect)
  if (
    rawPath.startsWith('/api/') ||
    rawPath.startsWith('/_next/') ||
    /^\/google[a-z0-9_-]+\.html$/i.test(rawPath) ||
    STATIC_ASSET_EXTENSION_RE.test(rawPath)
  ) {
    if (isPreviewMirrorHost) {
      const staticRes = NextResponse.next();
      staticRes.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return staticRes;
    }
    return NextResponse.next();
  }

  const needsHostCanonicalRedirect =
    !isLocalHost && !isPreviewMirrorHost && hostname === alternateHost && hostname !== canonicalHost;
  const needsProtoUpgrade =
    !isLocalHost &&
    !isPreviewMirrorHost &&
    hostname === canonicalHost &&
    !isHttpsRequest &&
    (forwardedProto === 'http' || nextUrl.protocol === 'http:');

  const buildRedirectTarget = (pathname: string, search = ''): URL => {
    const cleanTargetPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    if (needsHostCanonicalRedirect || needsProtoUpgrade) {
      return new URL(`${cleanTargetPath}${search}`, CANONICAL_ORIGIN);
    }
    const baseOrigin =
      forwardedHost && /^[a-z0-9.-]+(?::\d+)?$/i.test(forwardedHost)
        ? `${isHttpsRequest ? 'https' : 'http'}://${forwardedHost}`
        : request.url;
    try {
      const target = new URL(`${cleanTargetPath}${search}`, baseOrigin);
      if (!isLocalHost && isHttpsRequest) {
        target.protocol = 'https:';
        target.port = '';
      }
      return target;
    } catch {
      return new URL(`${cleanTargetPath}${search}`, CANONICAL_ORIGIN);
    }
  };

  // Preserve Next.js internal App Router RSC / prefetch transitions
  const isRscPrefetch =
    request.headers.get('rsc') === '1' ||
    request.headers.get('next-router-prefetch') === '1' ||
    request.headers.has('next-router-segment-prefetch') ||
    nextUrl.searchParams.has('_rsc');

  // Single-hop canonical path & query normalization for GET/HEAD
  if ((request.method === 'GET' || request.method === 'HEAD') && !isRscPrefetch) {
    const cleanPath = rawPath.replace(/^\/+|\/+$/g, '');
    const lowerPath = cleanPath.toLowerCase();
    const cleanSlugNoExt = lowerPath.replace(/\.(?:html?|php|aspx?)$/i, '');
    const isAdminPath = cleanSlugNoExt === 'admin' || cleanSlugNoExt.startsWith('admin/');

    let targetPath = rawPath !== '/' && rawPath.endsWith('/') ? `/${cleanPath}` : rawPath;
    let targetSearch = nextUrl.search;

    if (!isAdminPath) {
      if (
        cleanSlugNoExt === 'index' ||
        cleanSlugNoExt === 'home' ||
        cleanSlugNoExt === 'default'
      ) {
        targetPath = '/';
      } else if (cleanSlugNoExt && KNOWN_POLICY_ALIASES[cleanSlugNoExt]) {
        targetPath = '/';
        targetSearch = `?policy=${encodeURIComponent(KNOWN_POLICY_ALIASES[cleanSlugNoExt])}`;
      } else if (cleanSlugNoExt && CATEGORY_PATH_ALIASES[cleanSlugNoExt]) {
        const normCat = normalizeCategoryKey(CATEGORY_PATH_ALIASES[cleanSlugNoExt]);
        targetPath = '/';
        targetSearch = `?category=${encodeURIComponent(normCat)}`;
      } else if (cleanSlugNoExt.startsWith('category/')) {
        const subCat = cleanSlugNoExt.slice('category/'.length).replace(/\/+$/, '');
        targetPath = '/';
        if (CATEGORY_PATH_ALIASES[subCat]) {
          const normCat = normalizeCategoryKey(CATEGORY_PATH_ALIASES[subCat]);
          targetSearch = `?category=${encodeURIComponent(normCat)}`;
        } else {
          targetSearch = '';
        }
      } else if (cleanSlugNoExt && TOOL_PATH_ALIASES.has(cleanSlugNoExt)) {
        targetPath = '/photo-signature-resize-tool';
        targetSearch = '';
      } else if (cleanSlugNoExt) {
        const hasPrefix = /^(?:vacancy|post|jobs|news|scheme)\//.test(cleanSlugNoExt);
        const candidateSlug = cleanSlugNoExt.replace(/^(?:vacancy|post|jobs|news|scheme)\//, '');
        if (REMOVED_VACANCY_SLUGS.has(candidateSlug)) {
          targetPath = '/';
          targetSearch = '?category=latest_job';
        } else {
          const matchedId = ACTIVE_VACANCY_SLUG_MAP.get(candidateSlug);
          if (matchedId) {
            targetPath = `/${encodeURIComponent(matchedId)}`;
            targetSearch = '';
          } else if (
            candidateSlug === 'login' ||
            candidateSlug === 'wp-admin' ||
            candidateSlug === 'wp-login' ||
            cleanPath.includes('/') ||
            /\.(?:html?|php|aspx?)$/i.test(lowerPath)
          ) {
            targetPath = '/';
            targetSearch = '';
          } else if (hasPrefix) {
            targetPath = `/${encodeURIComponent(candidateSlug)}`;
            targetSearch = '';
          } else {
            // Valid single-segment slug (e.g. dynamic Firestore post): strip any extraneous query params
            targetSearch = '';
          }
        }
      }

      // Normalize query string on root '/' so only a single canonical parameter survives (eliminates ?utm_*, ?fbclid, ?page, ?ref, ?m=1, etc.)
      if (targetPath === '/') {
        const rawParams = new URLSearchParams(targetSearch);
        const resolvedParams = new URLSearchParams();
        for (const [k, v] of rawParams.entries()) {
          const lk = k.toLowerCase();
          if (!resolvedParams.has(lk)) {
            resolvedParams.set(lk, v);
          }
        }
        const queryVacancy = resolvedParams.get('vacancy');
        const querySearch = resolvedParams.get('search')?.trim() || '';
        const queryPolicy = resolvedParams.get('policy');
        const queryCategory = resolvedParams.get('category');

        if (queryVacancy !== null) {
          const trimmedVacancy = queryVacancy.trim();
          const lowerVacancy = trimmedVacancy.toLowerCase();
          if (!trimmedVacancy) {
            targetSearch = '';
          } else if (REMOVED_VACANCY_SLUGS.has(lowerVacancy)) {
            targetSearch = '?category=latest_job';
          } else {
            const canonicalVacancy = ACTIVE_VACANCY_SLUG_MAP.get(lowerVacancy) || trimmedVacancy;
            targetPath = `/${encodeURIComponent(canonicalVacancy)}`;
            targetSearch = '';
          }
        } else if (querySearch) {
          targetSearch = `?search=${encodeURIComponent(querySearch)}`;
        } else if (queryPolicy !== null) {
          const trimmedPolicy = queryPolicy.trim().toLowerCase();
          const canonicalPolicy = KNOWN_POLICY_ALIASES[trimmedPolicy];
          targetSearch = canonicalPolicy ? `?policy=${encodeURIComponent(canonicalPolicy)}` : '';
        } else if (queryCategory !== null) {
          const trimmedCategory = queryCategory.trim();
          const lowerCategory = trimmedCategory.toLowerCase();
          const mappedCat = CATEGORY_PATH_ALIASES[lowerCategory];
          if (!trimmedCategory || lowerCategory === 'all' || !mappedCat) {
            targetSearch = '';
          } else {
            const normCat = normalizeCategoryKey(mappedCat);
            targetSearch = `?category=${encodeURIComponent(normCat)}`;
          }
        } else {
          targetSearch = '';
        }
      }
    }

    if (
      needsHostCanonicalRedirect ||
      needsProtoUpgrade ||
      targetPath !== rawPath ||
      targetSearch !== nextUrl.search
    ) {
      return NextResponse.redirect(buildRedirectTarget(targetPath, targetSearch), 301);
    }
  } else if (needsHostCanonicalRedirect || needsProtoUpgrade) {
    return NextResponse.redirect(buildRedirectTarget(rawPath, nextUrl.search), 301);
  }

  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

  const queryPolicyLower = (nextUrl.searchParams.get('policy') || '').trim().toLowerCase();
  const isNoindexPolicy = queryPolicyLower === 'sitemap';
  const hasSearchQuery = Boolean((nextUrl.searchParams.get('search') || '').trim());
  const isAdminRoute = rawPath === '/admin' || rawPath.startsWith('/admin/');

  if (isPreviewMirrorHost || isAdminRoute) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (isNoindexPolicy || hasSearchQuery) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
