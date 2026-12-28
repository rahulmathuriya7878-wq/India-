'use client';

import { useEffect, useMemo } from 'react';
import { CategoryType, LanguageMode, VacancyItem } from '../types';
import { getCanonicalOrigin } from '../utils/seoCanonical';
import { buildFaqPageJsonLd } from '../utils/faqSchemaBuilder';

export interface UseDynamicFaqSchemaOptions {
  vacancy: VacancyItem | null;
  selectedCategory?: CategoryType | 'ALL';
  vacancies?: VacancyItem[];
  activePolicyView?: string | null;
  lang?: LanguageMode;
  enabled?: boolean;
}

/**
 * Keeps `<script id="dynamic-faq-schema-ld" type="application/ld+json">` synchronized
 * with the active portal route's visible FAQs, and skips/cleans up on non-portal routes
 * (such as `/photo-signature-resize-tool` which owns its own `@graph` FAQPage schema).
 */
export function useDynamicFaqSchema({
  vacancy,
  selectedCategory = 'ALL',
  vacancies = [],
  activePolicyView = null,
  lang = 'hi',
  enabled = true,
}: UseDynamicFaqSchemaOptions): void {
  const faqJson = useMemo(() => {
    if (!enabled || (activePolicyView && !vacancy)) {
      return '';
    }

    return buildFaqPageJsonLd({
      vacancy,
      category: selectedCategory,
      vacancies,
      lang,
      origin: getCanonicalOrigin(),
    });
  }, [enabled, vacancy, selectedCategory, vacancies, activePolicyView, lang]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let faqScript = document.getElementById('dynamic-faq-schema-ld') as HTMLScriptElement | null;

    if (!enabled || !faqJson) {
      if (faqScript) {
        faqScript.remove();
      }
      return;
    }

    if (!faqScript) {
      faqScript = document.createElement('script');
      faqScript.id = 'dynamic-faq-schema-ld';
      faqScript.type = 'application/ld+json';
      document.head.appendChild(faqScript);
    }
    faqScript.textContent = faqJson;
  }, [enabled, faqJson]);
}
