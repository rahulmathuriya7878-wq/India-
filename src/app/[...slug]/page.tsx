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
  resolveCategoryFromSlug,
  resolvePolicyFromSlug,
} from '@/utils/seoCanonical';
import {
  buildPortalSsrSchemas,
  buildVacancyMetadata,
  CATEGORY_TITLES,
  getActiveVacancyBySlug,
  INDEXABLE_ROBOTS,
  POLICY_META,
  REMOVED_STATIC_VACANCY_IDS,
} from '@/lib/portalSsr';

export const dynamic = 'force-dynamic';

interface SlugPageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!Array.isArray(slug) || slug.length !== 1) {
    return {
      title: 'पृष्ठ उपलब्ध नहीं है (404) - sarkarivacancynews.com',
      robots: { index: false, follow: true },
    };
  }

  let rawSlug = '';
  try {
    rawSlug = decodeURIComponent(slug[0] || '').trim();
  } catch {
    rawSlug = (slug[0] || '').trim();
  }

  if (!rawSlug) {
    return {
      title: 'पृष्ठ उपलब्ध नहीं है (404) - sarkarivacancynews.com',
      robots: { index: false, follow: true },
    };
  }

  const matchedPolicy = resolvePolicyFromSlug(rawSlug);
  if (matchedPolicy && POLICY_META[matchedPolicy]) {
    const pMeta = POLICY_META[matchedPolicy];
    const canonical = `${CANONICAL_ORIGIN}${getPolicyPath(matchedPolicy)}`;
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

  const matchedCategory = resolveCategoryFromSlug(rawSlug);
  if (matchedCategory && CATEGORY_TITLES[matchedCategory]) {
    const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);
    const catPosts = filterVacanciesByCategory(activeVacancies, matchedCategory);
    if (catPosts.length === 0) {
      return {
        title: 'sarkarivacancynews.com - Latest Govt Jobs, Result & Admit Card 2026',
        alternates: { canonical: CANONICAL_ORIGIN },
        robots: { index: false, follow: true },
      };
    }
    const catTitle = formatSeoTitle(
      CATEGORY_TITLES[matchedCategory] || getBreadcrumbCategoryLabel(matchedCategory, 'hi'),
      ''
    );
    const catDesc = formatMetaDescription(
      `सभी ${getBreadcrumbCategoryLabel(matchedCategory, 'hi')} की नवीनतम सूची, ऑनलाइन आवेदन प्रक्रिया, महत्वपूर्ण तिथियां, पात्रता एवं आधिकारिक अधिसूचना पीडीएफ लिंक यहां देखें।`
    );
    const canonical = `${CANONICAL_ORIGIN}${getCategoryPath(matchedCategory)}`;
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

  if (REMOVED_STATIC_VACANCY_IDS.has(rawSlug.toLowerCase())) {
    return {
      title: 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal',
      alternates: { canonical: `${CANONICAL_ORIGIN}/latest-job` },
      robots: { index: false, follow: true },
    };
  }

  const matched = getActiveVacancyBySlug(rawSlug);
  if (matched) {
    return buildVacancyMetadata(matched);
  }

  return {
    title: 'पृष्ठ उपलब्ध नहीं है (404) - sarkarivacancynews.com',
    description: 'खोजा गया पृष्ठ उपलब्ध नहीं है। नवीनतम सरकारी नौकरी, एडमिट कार्ड व रिजल्ट देखें।',
    robots: { index: false, follow: true },
  };
}

export default async function VacancySlugPage({ params }: SlugPageProps) {
  const { slug } = await params;
  if (!Array.isArray(slug) || slug.length !== 1) {
    notFound();
  }

  let rawSlug = '';
  try {
    rawSlug = decodeURIComponent(slug[0] || '').trim();
  } catch {
    rawSlug = (slug[0] || '').trim();
  }

  if (!rawSlug) {
    notFound();
  }

  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);

  const matchedPolicy = resolvePolicyFromSlug(rawSlug);
  if (matchedPolicy && POLICY_META[matchedPolicy]) {
    const canonicalSlug = getPolicyPath(matchedPolicy).slice(1);
    if (rawSlug !== canonicalSlug) {
      permanentRedirect(`/${canonicalSlug}`);
    }
    const { ssrBreadcrumbJson, ssrPageEntityJson } = buildPortalSsrSchemas({
      activeVacancies,
      matchedVacancy: null,
      normalizedCat: null,
      policyParam: matchedPolicy,
      categoryParam: null,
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
        <PortalHomeClient
          initialVacancyId={null}
          initialCategory={null}
          initialPolicy={matchedPolicy}
          initialSearch={null}
        />
      </>
    );
  }

  const matchedCategory = resolveCategoryFromSlug(rawSlug);
  if (matchedCategory && CATEGORY_TITLES[matchedCategory]) {
    const canonicalSlug = getCategoryPath(matchedCategory).slice(1);
    if (rawSlug !== canonicalSlug) {
      permanentRedirect(`/${canonicalSlug}`);
    }
    if (filterVacanciesByCategory(activeVacancies, matchedCategory).length === 0) {
      notFound();
    }
    const { ssrBreadcrumbJson, ssrFaqJson, ssrPageEntityJson } = buildPortalSsrSchemas({
      activeVacancies,
      matchedVacancy: null,
      normalizedCat: matchedCategory,
      policyParam: null,
      categoryParam: matchedCategory,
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
        {ssrFaqJson && (
          <script
            id="dynamic-faq-schema-ld"
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: ssrFaqJson }}
          />
        )}
        <PortalHomeClient
          initialVacancyId={null}
          initialCategory={matchedCategory}
          initialPolicy={null}
          initialSearch={null}
        />
      </>
    );
  }

  if (REMOVED_STATIC_VACANCY_IDS.has(rawSlug.toLowerCase())) {
    notFound();
  }

  const matchedVacancy = activeVacancies.find(
    (v) => v.id.toLowerCase() === rawSlug.toLowerCase()
  );

  if (!matchedVacancy) {
    notFound();
  }

  if (matchedVacancy.id !== rawSlug) {
    permanentRedirect(`/${encodeURIComponent(matchedVacancy.id)}`);
  }

  const { ssrBreadcrumbJson, ssrFaqJson, ssrPageEntityJson, ssrJobPostingJson } = buildPortalSsrSchemas({
    activeVacancies,
    matchedVacancy,
    normalizedCat: matchedVacancy.category,
    policyParam: null,
    categoryParam: null,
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
      {ssrJobPostingJson && (
        <script
          id="dynamic-job-schema-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ssrJobPostingJson }}
        />
      )}
      {ssrFaqJson && (
        <script
          id="dynamic-faq-schema-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ssrFaqJson }}
        />
      )}
      <PortalHomeClient
        initialVacancyId={matchedVacancy.id}
        initialCategory={null}
        initialPolicy={null}
        initialSearch={null}
      />
    </>
  );
}
