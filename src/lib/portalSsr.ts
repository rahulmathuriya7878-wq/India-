import type { Metadata } from 'next';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterVacanciesByCategory } from '@/utils/categoryFilter';
import { filterActivePostsWithinDays, toIso8601DateString } from '@/utils/dateUtils';
import { buildFaqPageJsonLd } from '@/utils/faqSchemaBuilder';
import { buildJobPostingJsonLd } from '@/utils/jobSchemaBuilder';
import { getSocialOgImageUrl } from '@/utils/shareUtils';
import {
  buildBreadcrumbSchema,
  DEFAULT_PRODUCTION_ORIGIN as CANONICAL_ORIGIN,
  formatMetaDescription,
  formatSeoTitle,
  getBreadcrumbCategoryLabel,
  getCategoryPath,
  getPolicyPath,
} from '@/utils/seoCanonical';
import type { VacancyItem } from '@/types';

export const INDEXABLE_ROBOTS: Metadata['robots'] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-snippet': -1,
    'max-image-preview': 'large',
    'max-video-preview': -1,
  },
};

export const CATEGORY_TITLES: Record<string, string> = {
  latest_job: 'Latest Govt Jobs 2026 | लेटेस्ट सरकारी नौकरियां',
  admit_card: 'Admit Card 2026 | प्रवेश पत्र डाउनलोड',
  result: 'Sarkari Result 2026 | परीक्षा परिणाम व कट ऑफ',
  answer_key: 'Answer Key 2026 | आधिकारिक उत्तर कुंजी',
  scheme: 'Sarkari Yojana 2026 | सरकारी योजनाएं',
  admission: 'Admission 2026-27 | ऑनलाइन प्रवेश फॉर्म',
  news: 'Latest News 2026 | भर्ती व परीक्षा समाचार',
  exam_date: 'Exam Dates 2026 | परीक्षा कैलेंडर',
  syllabus: 'Syllabus 2026 | सिलेबस व परीक्षा पैटर्न',
};

export const POLICY_META: Record<string, { title: string; desc: string; noindex?: boolean }> = {
  about: {
    title: 'About Us | Sarkari Vacancy News',
    desc: 'sarkarivacancynews.com के बारे में जानें: उत्तर प्रदेश, राजस्थान एवं केंद्र सरकार की सभी भर्तियों, एडमिट कार्ड, रिजल्ट व सरकारी योजनाओं की सटीक जानकारी।',
  },
  contact: {
    title: 'Contact Us | Sarkari Vacancy News',
    desc: 'sarkarivacancynews.com टीम से संपर्क करें: किसी भर्ती अपडेट, त्रुटि सुधार या सुझाव के लिए आधिकारिक ईमेल व सहायता माध्यम।',
    noindex: true,
  },
  privacy: {
    title: 'Privacy Policy | Sarkari Vacancy News',
    desc: 'sarkarivacancynews.com गोपनीयता नीति: उपयोगकर्ता की गोपनीयता, ब्राउज़र स्टोरेज, कुकीज़ तथा Google AdSense विज्ञापन मानकों की पूरी जानकारी।',
  },
  terms: {
    title: 'Terms & Conditions | Sarkari Vacancy News',
    desc: 'sarkarivacancynews.com पोर्टल के उपयोग की नियम एवं शर्तें। आधिकारिक वेबसाइट सत्यापन व सामग्री उपयोग दिशा-निर्देश।',
  },
  disclaimer: {
    title: 'Disclaimer | Sarkari Vacancy News',
    desc: 'sarkarivacancynews.com अस्वीकरण: यह एक स्वतंत्र सूचनात्मक रोजगार समाचार पोर्टल है, किसी सरकारी संस्था से संबद्ध नहीं है।',
  },
  sitemap: {
    title: 'HTML Sitemap | Sarkari Vacancy News',
    desc: 'sarkarivacancynews.com पोर्टल के सभी सक्रिय पेज, श्रेणियां एवं पोस्ट्स की सूची।',
    noindex: true,
  },
};

export const REMOVED_STATIC_VACANCY_IDS = new Set([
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

export function buildVacancyMetadata(matched: VacancyItem): Metadata {
  const postTitle = matched.titleHi || matched.title;
  const seoHeadline = matched.shortTitleHi || matched.shortTitle || postTitle;
  const title = formatSeoTitle(seoHeadline);
  const isAdmitPost = matched.category === 'admit_card' || matched.status === 'admit_card_out';
  const isResultPost = matched.category === 'result' || matched.status === 'result_declared';
  const isAdmissionPost = matched.category === 'admission';
  const fallbackDesc = isAdmitPost
    ? `${postTitle}: एडमिट कार्ड जारी, परीक्षा तिथि, शिफ्ट समय, डाउनलोड करने की प्रक्रिया, केंद्र निर्देश एवं डायरेक्ट लिंक।`
    : isResultPost
      ? `${postTitle}: आधिकारिक मेरिट लिस्ट PDF, कैटेगरी वाइज कट-ऑफ मार्क्स, स्कोरकार्ड व अगली चयन प्रक्रिया की पूरी जानकारी।`
      : isAdmissionPost
        ? `${postTitle}: उपलब्ध पाठ्यक्रम (${matched.totalPosts || 'UG / PG / Diploma'}), शैक्षणिक पात्रता, आवेदन शुल्क, अंतिम तिथि एवं ऑनलाइन प्रवेश आवेदन प्रक्रिया।`
        : `${postTitle}: कुल पद ${matched.totalPosts || 'विभिन्न पद'}। भर्ती की शैक्षणिक योग्यता, आयु सीमा, आवेदन शुल्क, परीक्षा तिथि एवं फॉर्म भरने की पूरी प्रक्रिया।`;
  const rawDescription = matched.briefSummaryHi || fallbackDesc;
  const description = formatMetaDescription(rawDescription, fallbackDesc);
  const canonical = `${CANONICAL_ORIGIN}/${encodeURIComponent(matched.id)}`;
  const ogImageUrl = getSocialOgImageUrl(matched);

  return {
    title,
    description,
    alternates: { canonical },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      siteName: 'sarkarivacancynews.com',
      locale: 'hi_IN',
      title,
      description,
      url: canonical,
      type: 'article',
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: postTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export function buildPortalSsrSchemas({
  activeVacancies,
  matchedVacancy,
  normalizedCat,
  policyParam,
  categoryParam,
}: {
  activeVacancies: VacancyItem[];
  matchedVacancy: VacancyItem | null;
  normalizedCat: string | null;
  policyParam: string | null;
  categoryParam: string | null;
}) {
  const ssrBreadcrumbJson = JSON.stringify(
    buildBreadcrumbSchema({
      origin: CANONICAL_ORIGIN,
      lang: 'hi',
      vacancyId: matchedVacancy?.id ?? null,
      vacancyTitle: matchedVacancy ? matchedVacancy.titleHi || matchedVacancy.title : null,
      categoryKey: matchedVacancy ? matchedVacancy.category : normalizedCat,
      policyKey: policyParam && POLICY_META[policyParam] ? policyParam : null,
      policyLabel: policyParam && POLICY_META[policyParam] ? POLICY_META[policyParam].title : null,
    })
  ).replace(/</g, '\\u003c');

  const ssrFaqJson = !policyParam
    ? buildFaqPageJsonLd({
        vacancy: matchedVacancy,
        category: matchedVacancy ? null : categoryParam,
        vacancies: activeVacancies,
        lang: 'hi',
        origin: CANONICAL_ORIGIN,
      }).replace(/</g, '\\u003c')
    : '';

  let ssrPageEntityJson = '';
  let ssrJobPostingJson = '';
  if (matchedVacancy) {
    const postTitle = matchedVacancy.titleHi || matchedVacancy.title;
    const postUrl = `${CANONICAL_ORIGIN}/${encodeURIComponent(matchedVacancy.id)}`;
    const pubDate = toIso8601DateString(matchedVacancy.createdAt || '2026-11-10');
    const modDate = toIso8601DateString(matchedVacancy.updatedAt || matchedVacancy.createdAt || '2026-11-10');
    const entityType = matchedVacancy.category === 'news' ? 'NewsArticle' : 'Article';
    ssrPageEntityJson = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': entityType,
      '@id': `${postUrl}#article`,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': postUrl,
      },
      headline: postTitle,
      description: matchedVacancy.briefSummaryHi || matchedVacancy.descriptionHi || postTitle,
      image: [getSocialOgImageUrl(matchedVacancy)],
      datePublished: pubDate,
      dateModified: modDate,
      inLanguage: 'hi-IN',
      author: {
        '@type': 'Organization',
        name: 'sarkarivacancynews.com Editorial Team',
        url: `${CANONICAL_ORIGIN}${getPolicyPath('about')}`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'sarkarivacancynews.com',
        url: CANONICAL_ORIGIN,
        logo: {
          '@type': 'ImageObject',
          url: `${CANONICAL_ORIGIN}/og-preview.png`,
        },
      },
    }).replace(/</g, '\\u003c');

    const jobSchemaRaw = buildJobPostingJsonLd({
      vacancy: matchedVacancy,
      lang: 'hi',
      origin: CANONICAL_ORIGIN,
    });
    if (jobSchemaRaw) {
      ssrJobPostingJson = jobSchemaRaw.replace(/</g, '\\u003c');
    }
  } else if (policyParam && POLICY_META[policyParam]) {
    const pMeta = POLICY_META[policyParam];
    const policyUrl = `${CANONICAL_ORIGIN}${getPolicyPath(policyParam)}`;
    ssrPageEntityJson = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${policyUrl}#webpage`,
      url: policyUrl,
      name: pMeta.title,
      description: pMeta.desc,
      inLanguage: 'hi-IN',
      isPartOf: {
        '@id': `${CANONICAL_ORIGIN}/#website`,
      },
    }).replace(/</g, '\\u003c');
  } else if (!policyParam) {
    const listVacancies = normalizedCat
      ? filterVacanciesByCategory(activeVacancies, normalizedCat)
      : activeVacancies;
    const pageUrl = normalizedCat
      ? `${CANONICAL_ORIGIN}${getCategoryPath(normalizedCat)}`
      : CANONICAL_ORIGIN;
    const pageTitle = normalizedCat
      ? `${CATEGORY_TITLES[normalizedCat] || getBreadcrumbCategoryLabel(normalizedCat, 'hi')} - sarkarivacancynews.com`
      : 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal';
    ssrPageEntityJson = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#collection`,
      url: pageUrl,
      name: pageTitle,
      inLanguage: 'hi-IN',
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: listVacancies.length,
        itemListElement: listVacancies.slice(0, 30).map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.titleHi || item.title,
          url: `${CANONICAL_ORIGIN}/${encodeURIComponent(item.id)}`,
        })),
      },
    }).replace(/</g, '\\u003c');
  }

  return { ssrBreadcrumbJson, ssrFaqJson, ssrPageEntityJson, ssrJobPostingJson };
}

export function getActiveVacancyBySlug(slug: string): VacancyItem | null {
  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);
  const lower = slug.toLowerCase();
  return activeVacancies.find((v) => v.id.toLowerCase() === lower) || null;
}
