import type { Metadata } from 'next';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterVacanciesByCategory } from '@/utils/categoryFilter';
import { filterActivePostsWithinDays, toIso8601DateString } from '@/utils/dateUtils';
import { buildFaqPageJsonLd } from '@/utils/faqSchemaBuilder';
import { getSocialOgImageUrl } from '@/utils/shareUtils';
import {
  buildBreadcrumbSchema,
  DEFAULT_PRODUCTION_ORIGIN as CANONICAL_ORIGIN,
  getBreadcrumbCategoryLabel,
} from '@/utils/seoCanonical';
import type { VacancyItem } from '@/types';

import firebaseConfig from '../../firebase-applet-config.json';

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
  latest_job: 'लेटेस्ट जॉब्स 2026 - उत्तर प्रदेश, राजस्थान व केंद्र सरकारी नौकरियां',
  admit_card: 'एडमिट कार्ड 2026 - प्रवेश पत्र डाउनलोड करें',
  result: 'रिजल्ट 2026 - सरकारी भर्ती परिणाम एवं कट ऑफ मार्क्स',
  answer_key: 'उत्तर कुंजी (Answer Key) 2026 - आधिकारिक आंसर की',
  scheme: 'सरकारी योजनाएं 2026 - उत्तर प्रदेश, राजस्थान एवं केंद्र सरकारी योजनाएं',
  news: 'लेटेस्ट न्यूज़ 2026 - सरकारी भर्ती व परीक्षा ताज़ा समाचार',
  exam_date: 'परीक्षा तिथियां (Exam Dates) 2026 - एग्जाम कैलेंडर',
  syllabus: 'पाठ्यक्रम (Syllabus) 2026 - विस्तृत सिलेबस एवं परीक्षा पैटर्न',
};

export const POLICY_META: Record<string, { title: string; desc: string; noindex?: boolean }> = {
  about: {
    title: 'About Us (हमारे बारे में) - sarkarivacancynews.com',
    desc: 'sarkarivacancynews.com के बारे में जानें: उत्तर प्रदेश, राजस्थान एवं केंद्र सरकार की सभी भर्तियों, एडमिट कार्ड, रिजल्ट व सरकारी योजनाओं की सटीक जानकारी।',
  },
  contact: {
    title: 'Contact Us (संपर्क करें) - sarkarivacancynews.com',
    desc: 'sarkarivacancynews.com टीम से संपर्क करें: किसी भर्ती अपडेट, त्रुटि सुधार या सुझाव के लिए आधिकारिक ईमेल व सहायता माध्यम।',
  },
  privacy: {
    title: 'Privacy Policy (गोपनीयता नीति) - sarkarivacancynews.com',
    desc: 'sarkarivacancynews.com गोपनीयता नीति: उपयोगकर्ता की गोपनीयता, ब्राउज़र स्टोरेज, कुकीज़ तथा Google AdSense विज्ञापन मानकों की पूरी जानकारी।',
  },
  terms: {
    title: 'Terms & Conditions (नियम एवं शर्तें) - sarkarivacancynews.com',
    desc: 'sarkarivacancynews.com पोर्टल के उपयोग की नियम एवं शर्तें। आधिकारिक वेबसाइट सत्यापन व सामग्री उपयोग दिशा-निर्देश।',
  },
  disclaimer: {
    title: 'Disclaimer (अस्वीकरण) - sarkarivacancynews.com',
    desc: 'sarkarivacancynews.com अस्वीकरण: यह एक स्वतंत्र सूचनात्मक रोजगार समाचार पोर्टल है, किसी सरकारी संस्था से संबद्ध नहीं है।',
  },
  sitemap: {
    title: 'HTML Sitemap Directory - sarkarivacancynews.com',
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
  const title = `${postTitle} - sarkarivacancynews.com`;
  const isAdmitPost = matched.category === 'admit_card' || matched.status === 'admit_card_out';
  const isResultPost = matched.category === 'result' || matched.status === 'result_declared';
  const fallbackDesc = isAdmitPost
    ? `${postTitle}: एडमिट कार्ड जारी, परीक्षा तिथि, शिफ्ट समय, डाउनलोड करने की प्रक्रिया, केंद्र निर्देश एवं डायरेक्ट लिंक।`
    : isResultPost
      ? `${postTitle}: आधिकारिक मेरिट लिस्ट PDF, कैटेगरी वाइज कट-ऑफ मार्क्स, स्कोरकार्ड व अगली चयन प्रक्रिया की पूरी जानकारी।`
      : `${postTitle}: कुल पद ${matched.totalPosts || 'विभिन्न पद'}। भर्ती की शैक्षणिक योग्यता, आयु सीमा, आवेदन शुल्क, परीक्षा तिथि एवं फॉर्म भरने की पूरी प्रक्रिया।`;
  const description = matched.briefSummaryHi || fallbackDesc;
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
  if (matchedVacancy) {
    const postTitle = matchedVacancy.titleHi || matchedVacancy.title;
    const postUrl = `${CANONICAL_ORIGIN}/${encodeURIComponent(matchedVacancy.id)}`;
    const pubDate = toIso8601DateString(matchedVacancy.createdAt || '2026-11-10');
    const modDate = toIso8601DateString(matchedVacancy.updatedAt || matchedVacancy.createdAt || '2026-11-10');
    ssrPageEntityJson = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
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
        url: `${CANONICAL_ORIGIN}/?policy=about`,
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
  } else if (policyParam && POLICY_META[policyParam]) {
    const pMeta = POLICY_META[policyParam];
    const policyUrl = `${CANONICAL_ORIGIN}/?policy=${encodeURIComponent(policyParam)}`;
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
      ? `${CANONICAL_ORIGIN}/?category=${encodeURIComponent(normalizedCat)}`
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

  return { ssrBreadcrumbJson, ssrFaqJson, ssrPageEntityJson };
}

export function getActiveVacancyBySlug(slug: string): VacancyItem | null {
  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);
  const lower = slug.toLowerCase();
  return activeVacancies.find((v) => v.id.toLowerCase() === lower) || null;
}

function decodeFirestoreRestValue(val: any): unknown {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const values = Array.isArray(val.arrayValue?.values) ? val.arrayValue.values : [];
    return values.map((item: any) => decodeFirestoreRestValue(item));
  }
  if ('mapValue' in val) {
    const fields = val.mapValue?.fields || {};
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreRestValue(v);
    }
    if (out.__fsRow === true && Array.isArray(out.cells)) {
      return out.cells;
    }
    return out;
  }
  return undefined;
}

export async function fetchFirestoreVacancyBySlug(slug: string): Promise<VacancyItem | null> {
  const cleanSlug = slug.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanSlug)) return null;
  if (REMOVED_STATIC_VACANCY_IDS.has(cleanSlug.toLowerCase())) return null;

  const projectId = firebaseConfig.projectId?.trim();
  const databaseId = firebaseConfig.firestoreDatabaseId?.trim();
  const apiKey = firebaseConfig.apiKey?.trim();
  if (!projectId || !databaseId || !apiKey) return null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500);
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/jobs/${encodeURIComponent(cleanSlug)}?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!res.ok) return null;
    const json = (await res.json()) as { fields?: Record<string, any> };
    if (!json?.fields) return null;
    const payload = decodeFirestoreRestValue(json.fields.payload) as VacancyItem | undefined;
    if (!payload || typeof payload !== 'object') return null;
    const jobId = (decodeFirestoreRestValue(json.fields.jobId) as string) || cleanSlug;
    return {
      ...payload,
      id: jobId,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
