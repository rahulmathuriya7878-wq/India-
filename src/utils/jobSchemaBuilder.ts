import { LanguageMode, VacancyItem } from '../types';
import { resolveJobSchemaDates } from './dateUtils';
import { buildCanonicalUrl, DEFAULT_PRODUCTION_ORIGIN } from './seoCanonical';

export function isRecruitmentJobCategory(category?: string | null): boolean {
  return (
    category === 'latest_job' ||
    category === 'upcoming' ||
    category === 'job' ||
    category === 'ugc_net'
  );
}

/**
 * Builds Schema.org JobPosting JSON-LD payload when a post is an active recruitment
 * vacancy with a non-expired `validThrough` date (matching Google Rich Results rules).
 */
export function buildJobPostingJsonLd({
  vacancy,
  lang = 'hi',
  origin,
  todayIso,
}: {
  vacancy: VacancyItem | null;
  lang?: LanguageMode;
  origin?: string;
  todayIso?: string;
}): string | null {
  if (!vacancy || !isRecruitmentJobCategory(vacancy.category)) {
    return null;
  }

  const { datePosted, validThrough } = resolveJobSchemaDates(vacancy);
  const effectiveToday = todayIso || new Date().toISOString().slice(0, 10);
  if (validThrough < effectiveToday) {
    return null;
  }

  const isHi = lang === 'hi';
  const canonicalUrl = buildCanonicalUrl({ vacancyId: vacancy.id });
  const baseOrigin = (origin || DEFAULT_PRODUCTION_ORIGIN).replace(/\/+$/, '');
  const title = isHi ? vacancy.titleHi || vacancy.title : vacancy.title;
  const description =
    (isHi
      ? vacancy.briefSummaryHi || vacancy.descriptionHi
      : vacancy.briefSummary || vacancy.description) ||
    `${title} - sarkarivacancynews.com`;

  const orgName =
    vacancy.departmentHi ||
    vacancy.department ||
    vacancy.organization ||
    'Government Recruitment Board';
  const orgUrl = vacancy.officialLinks?.officialWebsiteUrl || baseOrigin;

  const schemaPayload: Record<string, unknown> = {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    '@id': `${canonicalUrl}#job`,
    title,
    description,
    identifier: {
      '@type': 'PropertyValue',
      name: orgName,
      value: vacancy.id,
    },
    datePosted,
    validThrough,
    employmentType: 'FULL_TIME',
    directApply: Boolean(vacancy.officialLinks?.applyOnlineUrl),
    applicantLocationRequirements: {
      '@type': 'Country',
      name: 'India',
    },
    hiringOrganization: {
      '@type': 'Organization',
      name: orgName,
      sameAs: orgUrl,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressRegion: vacancy.jobLocation || 'India',
        addressCountry: 'IN',
      },
    },
  };

  return JSON.stringify(schemaPayload, null, 2);
}
