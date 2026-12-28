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
    parsed.protocol = 'https:';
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
  'sitemap-html': 'sitemap',
};

const POLICY_CANONICAL_SLUGS: Record<string, string> = {
  about: 'about',
  contact: 'contact',
  privacy: 'privacy-policy',
  terms: 'terms',
  disclaimer: 'disclaimer',
  sitemap: 'sitemap-html',
};

const CATEGORY_CANONICAL_SLUGS: Record<string, string> = {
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
  'railway-group-d-35600-vacancy-2026-news',
  'ugc-net-december-2026-answer-key',
  'aadhaar-email-id-free-update-31-december-2026',
  'upsrtc-bus-conductor-recruitment-2026',
  'pm-surya-ghar-muft-bijli-yojana-online-apply',
  'rajasthan-iti-admission-2027-online-form',
  'rpsc-ras-prelims-result-scorecard-2026',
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

const ACTIVE_CATEGORIES = new Set([
  'latest_job',
  'admit_card',
  'result',
  'answer_key',
  'scheme',
  'admission',
  'exam_date',
  'news',
]);

const GONE_QUERY_KEYS = new Set([
  'link',
  'url',
  'redirect',
  'go',
  'out',
  'target',
  'ref_url',
  'p',
  'post',
  'page_id',
  'attachment_id',
  'author',
  'm',
  'replytocom',
  's',
  'feed',
  'cat',
  'tag',
  'paged',
  'page',
]);

const HARMLESS_TRACKING_PARAM_RE =
  /^(?:utm_[a-z0-9_]+|fbclid|gclid|gad_source|gad_campaignid|gbraid|wbraid|srsltid|yclid|mc_cid|mc_eid|igshid|ref|_rsc)$/i;

const STATIC_ASSET_EXTENSION_RE =
  /\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|cjs|map|txt|xml|json|webmanifest|woff2?|ttf|eot|otf|pdf|mp4|webm|wasm)$/i;

function buildGoneResponse(): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>410 Gone - पुराना लिंक हटा दिया गया है | sarkarivacancynews.com</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:32px 16px;display:flex;align-items:center;justify-content:center;min-height:100vh}
    .card{max-width:520px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:28px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.06)}
    h1{font-size:20px;margin:0 0 10px}
    p{font-size:14px;color:#475569;line-height:1.6;margin:0 0 18px}
    a{display:inline-block;background:#15803d;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:10px 18px;border-radius:8px}
  </style>
</head>
<body>
  <main class="card">
    <h1>410 — यह लिंक स्थायी रूप से हटा दिया गया है</h1>
    <p>आप जिस पुराने या निष्क्रिय लिंक को खोलने का प्रयास कर रहे हैं, वह अब पोर्टल पर उपलब्ध नहीं है। नवीनतम सरकारी भर्ती, एडमिट कार्ड व रिजल्ट देखने के लिए मुख्य पृष्ठ पर जाएं।</p>
    <a href="${CANONICAL_ORIGIN}">मुख्य पृष्ठ पर जाएं (Home)</a>
  </main>
</body>
</html>`;

  return new NextResponse(html, {
    status: 410,
    statusText: 'Gone',
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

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
  const isCfHttp = cfVisitorRaw.includes('"http"');
  const forwardedProto = (request.headers.get('x-forwarded-proto') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isHttpsRequest =
    !isCfHttp &&
    (isCfHttps || forwardedProto === 'https' || (forwardedProto !== 'http' && nextUrl.protocol === 'https:'));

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

  const needsHostCanonicalRedirect =
    !isLocalHost && !isPreviewMirrorHost && hostname === alternateHost && hostname !== canonicalHost;
  const needsProtoUpgrade =
    !isLocalHost &&
    !isPreviewMirrorHost &&
    hostname === canonicalHost &&
    !isHttpsRequest &&
    (isCfHttp || forwardedProto === 'http' || nextUrl.protocol === 'http:');

  // Skip API routes, Next.js internals, and Google verification HTML files;
  // for other static/feed files (favicon.ico, manifest.webmanifest, XML/RSS), still enforce HTTPS 301 on production.
  const isInternalOrVerifyPath =
    rawPath.startsWith('/api/') ||
    rawPath.startsWith('/_next/') ||
    /^\/google[a-z0-9_-]+\.html$/i.test(rawPath);

  if (isInternalOrVerifyPath) {
    if (isPreviewMirrorHost) {
      const staticRes = NextResponse.next();
      staticRes.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return staticRes;
    }
    return NextResponse.next();
  }

  if (STATIC_ASSET_EXTENSION_RE.test(rawPath)) {
    if (needsHostCanonicalRedirect || needsProtoUpgrade) {
      return NextResponse.redirect(new URL(`${rawPath}${nextUrl.search}`, CANONICAL_ORIGIN), 301);
    }
    const staticRes = NextResponse.next();
    const lowerAssetPath = rawPath.toLowerCase();
    if (isPreviewMirrorHost) {
      staticRes.headers.set('X-Robots-Tag', 'noindex, nofollow');
    } else if (
      lowerAssetPath === '/manifest.webmanifest' ||
      lowerAssetPath.endsWith('.ico')
    ) {
      staticRes.headers.set('X-Robots-Tag', 'noindex');
    } else if (
      lowerAssetPath === '/robots.txt' ||
      lowerAssetPath.endsWith('.xml')
    ) {
      staticRes.headers.set('X-Robots-Tag', 'noindex, follow');
    }
    if (!isLocalHost && !isPreviewMirrorHost) {
      staticRes.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    return staticRes;
  }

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

  // Single-hop canonical normalization & 410 Gone enforcement for GET/HEAD
  if ((request.method === 'GET' || request.method === 'HEAD') && !isRscPrefetch) {
    // 1. Immediately return 410 Gone for legacy ?link= and dead query URLs on any route
    for (const key of nextUrl.searchParams.keys()) {
      const lowerKey = key.toLowerCase();
      if (GONE_QUERY_KEYS.has(lowerKey)) {
        return buildGoneResponse();
      }
      if (
        rawPath === '/' &&
        lowerKey !== 'vacancy' &&
        lowerKey !== 'category' &&
        lowerKey !== 'policy' &&
        lowerKey !== 'search' &&
        !HARMLESS_TRACKING_PARAM_RE.test(lowerKey)
      ) {
        return buildGoneResponse();
      }
    }

    const cleanPath = rawPath.replace(/^\/+|\/+$/g, '');
    const lowerPath = cleanPath.toLowerCase();
    const cleanSlugNoExt = lowerPath.replace(/\.(?:html?|php|aspx?)$/i, '');
    const isAdminPath = cleanSlugNoExt === 'admin' || cleanSlugNoExt.startsWith('admin/');

    if (isAdminPath) {
      return buildGoneResponse();
    }

    let targetPath = rawPath !== '/' && rawPath.endsWith('/') ? `/${cleanPath}` : rawPath;
    let targetSearch = nextUrl.search;

    if (
      cleanSlugNoExt === 'index' ||
      cleanSlugNoExt === 'home' ||
      cleanSlugNoExt === 'default'
    ) {
      targetPath = '/';
    } else if (cleanSlugNoExt && KNOWN_POLICY_ALIASES[cleanSlugNoExt]) {
      const canonicalPolicy = KNOWN_POLICY_ALIASES[cleanSlugNoExt];
      targetPath = `/${POLICY_CANONICAL_SLUGS[canonicalPolicy]}`;
      targetSearch = '';
    } else if (cleanSlugNoExt && CATEGORY_PATH_ALIASES[cleanSlugNoExt]) {
      const normCat = normalizeCategoryKey(CATEGORY_PATH_ALIASES[cleanSlugNoExt]);
      if (!ACTIVE_CATEGORIES.has(normCat)) {
        return buildGoneResponse();
      }
      targetPath = `/${CATEGORY_CANONICAL_SLUGS[normCat] || normCat.replace(/_/g, '-')}`;
      targetSearch = '';
    } else if (cleanSlugNoExt.startsWith('category/')) {
      const subCat = cleanSlugNoExt.slice('category/'.length).replace(/\/+$/, '');
      const mapped = CATEGORY_PATH_ALIASES[subCat];
      const normCat = mapped ? normalizeCategoryKey(mapped) : '';
      if (!normCat || !ACTIVE_CATEGORIES.has(normCat)) {
        return buildGoneResponse();
      }
      targetPath = `/${CATEGORY_CANONICAL_SLUGS[normCat] || normCat.replace(/_/g, '-')}`;
      targetSearch = '';
    } else if (cleanSlugNoExt && TOOL_PATH_ALIASES.has(cleanSlugNoExt)) {
      targetPath = '/photo-signature-resize-tool';
      targetSearch = '';
    } else if (cleanSlugNoExt) {
      const hasPrefix = /^(?:vacancy|post|jobs|news|scheme)\//.test(cleanSlugNoExt);
      const candidateSlug = cleanSlugNoExt.replace(/^(?:vacancy|post|jobs|news|scheme)\//, '');
      if (REMOVED_VACANCY_SLUGS.has(candidateSlug)) {
        return buildGoneResponse();
      }
      const matchedId = ACTIVE_VACANCY_SLUG_MAP.get(candidateSlug);
      if (matchedId) {
        targetPath = `/${encodeURIComponent(matchedId)}`;
        targetSearch = '';
      } else if (
        candidateSlug === 'login' ||
        candidateSlug === 'wp-admin' ||
        candidateSlug === 'wp-login' ||
        cleanSlugNoExt.startsWith('wp-content/') ||
        cleanSlugNoExt.startsWith('wp-includes/') ||
        cleanPath.includes('/') ||
        /\.(?:html?|php|aspx?)$/i.test(lowerPath) ||
        hasPrefix
      ) {
        return buildGoneResponse();
      } else {
        // Strip extraneous tracking query params on single-segment paths
        targetSearch = '';
      }
    }

    // Normalize query string on root '/' so only valid active params survive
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
          return buildGoneResponse();
        } else {
          const canonicalVacancy = ACTIVE_VACANCY_SLUG_MAP.get(lowerVacancy);
          if (!canonicalVacancy) {
            return buildGoneResponse();
          }
          targetPath = `/${encodeURIComponent(canonicalVacancy)}`;
          targetSearch = '';
        }
      } else if (querySearch) {
        targetSearch = `?search=${encodeURIComponent(querySearch)}`;
      } else if (queryPolicy !== null) {
        const trimmedPolicy = queryPolicy.trim().toLowerCase();
        if (!trimmedPolicy) {
          targetSearch = '';
        } else {
          const canonicalPolicy = KNOWN_POLICY_ALIASES[trimmedPolicy];
          if (!canonicalPolicy) {
            return buildGoneResponse();
          }
          targetPath = `/${POLICY_CANONICAL_SLUGS[canonicalPolicy]}`;
          targetSearch = '';
        }
      } else if (queryCategory !== null) {
        const trimmedCategory = queryCategory.trim();
        const lowerCategory = trimmedCategory.toLowerCase();
        if (!trimmedCategory || lowerCategory === 'all') {
          targetSearch = '';
        } else {
          const mappedCat = CATEGORY_PATH_ALIASES[lowerCategory];
          const normCat = mappedCat ? normalizeCategoryKey(mappedCat) : '';
          if (!normCat || !ACTIVE_CATEGORIES.has(normCat)) {
            return buildGoneResponse();
          }
          targetPath = `/${CATEGORY_CANONICAL_SLUGS[normCat] || normCat.replace(/_/g, '-')}`;
          targetSearch = '';
        }
      } else {
        targetSearch = '';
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
  if (!isLocalHost && !isPreviewMirrorHost) {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    response.headers.set('Content-Security-Policy', 'upgrade-insecure-requests');
  }

  const cleanPathLower = rawPath.replace(/^\/+|\/+$/g, '').toLowerCase();
  const queryPolicyLower = (nextUrl.searchParams.get('policy') || '').trim().toLowerCase();
  const isNoindexPolicy =
    cleanPathLower === 'contact' ||
    cleanPathLower === 'sitemap-html' ||
    queryPolicyLower === 'sitemap' ||
    queryPolicyLower === 'contact';
  const hasSearchQuery = Boolean((nextUrl.searchParams.get('search') || '').trim());

  if (isPreviewMirrorHost) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (isNoindexPolicy || hasSearchQuery) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  } else if (request.method === 'GET' || request.method === 'HEAD') {
    response.headers.set('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
