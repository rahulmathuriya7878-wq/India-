import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { PortalHomeClient } from '@/components/PortalHomeClient';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterVacanciesByCategory } from '@/utils/categoryFilter';
import { filterActivePostsWithinDays } from '@/utils/dateUtils';
import {
  DEFAULT_PRODUCTION_ORIGIN as CANONICAL_ORIGIN,
  formatMetaDescription,
  formatSeoTitle,
  getBreadcrumbCategoryLabel,
  getCategoryPath,
  getPolicyPath,
  normalizeBreadcrumbCategoryKey,
} from '@/utils/seoCanonical';
import {
  buildPortalSsrSchemas,
  buildVacancyMetadata,
  CATEGORY_TITLES,
  INDEXABLE_ROBOTS,
  POLICY_META,
  REMOVED_STATIC_VACANCY_IDS,
} from '@/lib/portalSsr';

export const dynamic = 'force-dynamic';

interface PageSearchParams {
  vacancy?: string;
  category?: string;
  policy?: string;
  search?: string;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>;
}): Promise<Metadata> {
  let sp: PageSearchParams = {};
  try {
    sp = (await searchParams) || {};
  } catch {
    sp = {};
  }
  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);

  const rawVacancy = sp.vacancy;
  const rawCategory = sp.category;
  const rawPolicy = sp.policy;
  const rawSearch = sp.search;

  const vacancyParam =
    typeof rawVacancy === 'string'
      ? rawVacancy.trim()
      : Array.isArray(rawVacancy)
        ? String(rawVacancy[0] || '').trim()
        : '';
  const categoryParam =
    typeof rawCategory === 'string'
      ? rawCategory.trim()
      : Array.isArray(rawCategory)
        ? String(rawCategory[0] || '').trim()
        : '';
  const policyParam =
    typeof rawPolicy === 'string'
      ? rawPolicy.trim().toLowerCase()
      : Array.isArray(rawPolicy)
        ? String(rawPolicy[0] || '').trim().toLowerCase()
        : '';
  const searchParam =
    typeof rawSearch === 'string'
      ? rawSearch.trim()
      : Array.isArray(rawSearch)
        ? String(rawSearch[0] || '').trim()
        : '';

  if (searchParam) {
    return {
      title: formatSeoTitle(`खोज: ${searchParam}`),
      alternates: { canonical: CANONICAL_ORIGIN },
      robots: { index: false, follow: true },
    };
  }

  if (policyParam && POLICY_META[policyParam]) {
    const pMeta = POLICY_META[policyParam];
    const canonical = `${CANONICAL_ORIGIN}${getPolicyPath(policyParam)}`;
    return {
      title: pMeta.title,
      description: pMeta.desc,
      alternates: { canonical },
      robots: pMeta.noindex ? { index: false, follow: true } : INDEXABLE_ROBOTS,
      openGraph: {
        siteName: 'sarkarivacancynews.com',
        locale: 'hi_IN',
        type: 'website',
        title: pMeta.title,
        description: pMeta.desc,
        url: canonical,
        images: [{ url: `${CANONICAL_ORIGIN}/og-preview.png` }],
      },
      twitter: {
        card: 'summary_large_image',
        title: pMeta.title,
        description: pMeta.desc,
        images: [`${CANONICAL_ORIGIN}/og-preview.png`],
      },
    };
  }

  if (vacancyParam) {
    const matched = activeVacancies.find(
      (v) => v.id.toLowerCase() === vacancyParam.toLowerCase()
    );
    if (matched) {
      return buildVacancyMetadata(matched);
    }

    if (REMOVED_STATIC_VACANCY_IDS.has(vacancyParam.toLowerCase())) {
      return {
        title: `${CATEGORY_TITLES.latest_job} - sarkarivacancynews.com`,
        alternates: { canonical: `${CANONICAL_ORIGIN}/latest-job` },
        robots: { index: false, follow: true },
      };
    }

    return {
      title: 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal',
      alternates: { canonical: `${CANONICAL_ORIGIN}/${encodeURIComponent(vacancyParam)}` },
      robots: { index: false, follow: true },
    };
  }

  if (categoryParam && categoryParam.toUpperCase() !== 'ALL') {
    const normCat = normalizeBreadcrumbCategoryKey(categoryParam);
    const catPosts = filterVacanciesByCategory(activeVacancies, normCat);
    if (!CATEGORY_TITLES[normCat] || catPosts.length === 0) {
      return {
        title: 'sarkarivacancynews.com - Latest Govt Jobs, UP, Rajasthan & Sarkari Result Portal',
        alternates: { canonical: CANONICAL_ORIGIN },
        robots: { index: false, follow: true },
      };
    }
    const catTitle = formatSeoTitle(
      CATEGORY_TITLES[normCat] || getBreadcrumbCategoryLabel(normCat, 'hi'),
      ''
    );
    const catDesc = formatMetaDescription(
      `सभी ${getBreadcrumbCategoryLabel(normCat, 'hi')} की नवीनतम सूची, ऑनलाइन आवेदन प्रक्रिया, महत्वपूर्ण तिथियां, पात्रता एवं आधिकारिक अधिसूचना पीडीएफ लिंक यहां देखें।`
    );
    const canonical = `${CANONICAL_ORIGIN}${getCategoryPath(normCat)}`;
    return {
      title: catTitle,
      description: catDesc,
      alternates: { canonical },
      robots: INDEXABLE_ROBOTS,
      openGraph: {
        siteName: 'sarkarivacancynews.com',
        locale: 'hi_IN',
        type: 'website',
        title: catTitle,
        description: catDesc,
        url: canonical,
        images: [{ url: `${CANONICAL_ORIGIN}/og-preview.png` }],
      },
      twitter: {
        card: 'summary_large_image',
        title: catTitle,
        description: catDesc,
        images: [`${CANONICAL_ORIGIN}/og-preview.png`],
      },
    };
  }

  const homeTitle = 'Sarkari Vacancy News: Govt Jobs, Result & Admit Card 2026';
  const homeDesc = formatMetaDescription(
    'उत्तर प्रदेश, राजस्थान व केंद्र सरकार की नवीनतम भर्तियों, एडमिट कार्ड, रिजल्ट, परीक्षा तिथियों, एडमिशन व सरकारी योजनाओं की सटीक जानकारी देखें।'
  );

  return {
    title: homeTitle,
    description: homeDesc,
    alternates: { canonical: CANONICAL_ORIGIN },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      siteName: 'sarkarivacancynews.com',
      locale: 'hi_IN',
      type: 'website',
      title: homeTitle,
      description: homeDesc,
      url: CANONICAL_ORIGIN,
      images: [{ url: `${CANONICAL_ORIGIN}/og-preview.png` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: homeTitle,
      description: homeDesc,
      images: [`${CANONICAL_ORIGIN}/og-preview.png`],
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>;
}) {
  let sp: PageSearchParams = {};
  try {
    sp = (await searchParams) || {};
  } catch {
    sp = {};
  }
  const rawVacancy = sp.vacancy;
  const rawCategory = sp.category;
  const rawPolicy = sp.policy;
  const rawSearch = sp.search;

  const vacancyParam =
    typeof rawVacancy === 'string'
      ? rawVacancy.trim()
      : Array.isArray(rawVacancy)
        ? String(rawVacancy[0] || '').trim()
        : null;
  const categoryParam =
    typeof rawCategory === 'string'
      ? rawCategory.trim()
      : Array.isArray(rawCategory)
        ? String(rawCategory[0] || '').trim()
        : null;
  const policyParam =
    typeof rawPolicy === 'string'
      ? rawPolicy.trim().toLowerCase()
      : Array.isArray(rawPolicy)
        ? String(rawPolicy[0] || '').trim().toLowerCase()
        : null;
  const searchQuery =
    typeof rawSearch === 'string'
      ? rawSearch.trim()
      : Array.isArray(rawSearch)
        ? String(rawSearch[0] || '').trim()
        : null;

  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);

  if (vacancyParam) {
    if (REMOVED_STATIC_VACANCY_IDS.has(vacancyParam.toLowerCase())) {
      notFound();
    }
    const matchedVacancy =
      activeVacancies.find((v) => v.id.toLowerCase() === vacancyParam.toLowerCase()) || null;
    if (!matchedVacancy) {
      notFound();
    }
    permanentRedirect(`/${encodeURIComponent(matchedVacancy.id)}`);
  }

  if (policyParam) {
    if (!POLICY_META[policyParam]) {
      notFound();
    }
    permanentRedirect(getPolicyPath(policyParam));
  }

  const normalizedCat =
    !policyParam && categoryParam && categoryParam.toUpperCase() !== 'ALL'
      ? normalizeBreadcrumbCategoryKey(categoryParam)
      : null;

  if (normalizedCat) {
    if (
      !CATEGORY_TITLES[normalizedCat] ||
      filterVacanciesByCategory(activeVacancies, normalizedCat).length === 0
    ) {
      notFound();
    }
    permanentRedirect(getCategoryPath(normalizedCat));
  }

  const { ssrBreadcrumbJson, ssrFaqJson, ssrPageEntityJson } = buildPortalSsrSchemas({
    activeVacancies,
    matchedVacancy: null,
    normalizedCat,
    policyParam,
    categoryParam,
  });

  return (
    <>
      {ssrBreadcrumbJson && (
        <script
          id="dynamic-breadcrumb-schema-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ssrBreadcrumbJson }}
        />
      )}
      {ssrPageEntityJson && (
        <script
          id="ssr-page-entity-schema-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ssrPageEntityJson }}
        />
      )}
      {!policyParam && ssrFaqJson && (
        <script
          id="dynamic-faq-schema-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ssrFaqJson }}
        />
      )}
      <PortalHomeClient
        initialVacancyId={null}
        initialCategory={categoryParam}
        initialPolicy={policyParam}
        initialSearch={searchQuery}
      />
    </>
  );
}
