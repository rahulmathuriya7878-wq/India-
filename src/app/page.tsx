import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { PortalHomeClient } from '@/components/PortalHomeClient';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterVacanciesByCategory } from '@/utils/categoryFilter';
import { filterActivePostsWithinDays } from '@/utils/dateUtils';
import {
  DEFAULT_PRODUCTION_ORIGIN as CANONICAL_ORIGIN,
  getBreadcrumbCategoryLabel,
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
      title: `खोज परिणाम: ${searchParam} - sarkarivacancynews.com`,
      alternates: { canonical: `${CANONICAL_ORIGIN}/` },
      robots: { index: false, follow: true },
    };
  }

  if (policyParam && POLICY_META[policyParam]) {
    const pMeta = POLICY_META[policyParam];
    const canonical = `${CANONICAL_ORIGIN}/?policy=${encodeURIComponent(policyParam)}`;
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
        alternates: { canonical: `${CANONICAL_ORIGIN}/?category=latest_job` },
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
        alternates: { canonical: `${CANONICAL_ORIGIN}/` },
        robots: { index: false, follow: true },
      };
    }
    const catTitle = `${CATEGORY_TITLES[normCat] || getBreadcrumbCategoryLabel(normCat, 'hi')} - sarkarivacancynews.com`;
    const catDesc = `सभी ${getBreadcrumbCategoryLabel(normCat, 'hi')} की नवीनतम सूची, ऑनलाइन आवेदन, महत्वपूर्ण तिथियां व आधिकारिक अधिसूचना पीडीएफ यहां देखें।`;
    const canonical = `${CANONICAL_ORIGIN}/?category=${encodeURIComponent(normCat)}`;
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

  return {
    title: 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal',
    description:
      'sarkarivacancynews.com: सभी प्रमुख नवीनतम भर्ती परीक्षा एवं जनकल्याणकारी सरकारी योजनाओं की सत्यापित हिंदी जानकारी।',
    alternates: { canonical: `${CANONICAL_ORIGIN}/` },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      siteName: 'sarkarivacancynews.com',
      locale: 'hi_IN',
      type: 'website',
      title: 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal',
      description:
        'sarkarivacancynews.com: सभी प्रमुख नवीनतम भर्ती परीक्षा एवं जनकल्याणकारी सरकारी योजनाओं की सत्यापित हिंदी जानकारी।',
      url: `${CANONICAL_ORIGIN}/`,
      images: [{ url: `${CANONICAL_ORIGIN}/og-preview.png` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal',
      description:
        'sarkarivacancynews.com: सभी प्रमुख नवीनतम भर्ती परीक्षा एवं जनकल्याणकारी सरकारी योजनाओं की सत्यापित हिंदी जानकारी।',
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
      permanentRedirect('/?category=latest_job');
    }
    const matchedVacancy =
      activeVacancies.find((v) => v.id.toLowerCase() === vacancyParam.toLowerCase()) || null;
    permanentRedirect(`/${encodeURIComponent(matchedVacancy ? matchedVacancy.id : vacancyParam)}`);
  }

  if (policyParam && !POLICY_META[policyParam]) {
    permanentRedirect('/');
  }

  const normalizedCat =
    !policyParam && categoryParam && categoryParam.toUpperCase() !== 'ALL'
      ? normalizeBreadcrumbCategoryKey(categoryParam)
      : null;

  if (
    normalizedCat &&
    (!CATEGORY_TITLES[normalizedCat] ||
      filterVacanciesByCategory(activeVacancies, normalizedCat).length === 0)
  ) {
    permanentRedirect('/');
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
