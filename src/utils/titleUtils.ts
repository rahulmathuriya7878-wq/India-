import type { LanguageMode, VacancyItem } from '../types';

/**
 * Returns the full SEO/article post title in the active language.
 * Used for `<h1 />` headings, `title` tooltips, and `aria-label` attributes.
 */
export function getFullPostTitle(
  item: Pick<VacancyItem, 'title' | 'titleHi'>,
  isHiOrLang: boolean | LanguageMode
): string {
  const isHi = typeof isHiOrLang === 'boolean' ? isHiOrLang : isHiOrLang === 'hi';
  return ((isHi ? item.titleHi || item.title : item.title || item.titleHi) || '').trim();
}

/**
 * Returns a concise, complete post name tailored to fit cleanly within 1–2 rows
 * inside section cards and post lists without cutting off mid-sentence.
 */
export function getCompactPostTitle(
  item: Pick<VacancyItem, 'title' | 'titleHi' | 'shortTitle' | 'shortTitleHi'>,
  isHiOrLang: boolean | LanguageMode,
  maxChars = 58
): string {
  const isHi = typeof isHiOrLang === 'boolean' ? isHiOrLang : isHiOrLang === 'hi';
  const explicitShort = (
    (isHi
      ? item.shortTitleHi || item.shortTitle
      : item.shortTitle || item.shortTitleHi) || ''
  ).trim();

  if (explicitShort) {
    return trimToWordBoundary(explicitShort, maxChars);
  }

  const fullTitle = getFullPostTitle(item, isHi);
  if (!fullTitle) return '';

  const mainPart = (fullTitle.split(/[:—|]/)[0] || '').trim() || fullTitle;
  return trimToWordBoundary(mainPart, maxChars);
}

function trimToWordBoundary(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const sliced = text.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  const cutoff = lastSpace > Math.floor(maxChars * 0.6) ? lastSpace : maxChars;
  return `${sliced.slice(0, cutoff).trim()}…`;
}
