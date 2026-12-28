'use client';

import { useEffect } from 'react';
import { LanguageMode, VacancyItem } from '../types';
import {
  applyBreadcrumbSchema,
  getBreadcrumbCategoryLabel,
  getCanonicalOrigin,
  normalizeBreadcrumbCategoryKey,
} from '../utils/seoCanonical';

export type ActivePolicyType = 'privacy' | 'terms' | 'contact' | 'about' | 'disclaimer' | 'sitemap' | null;

export interface UseDynamicBreadcrumbSchemaOptions {
  lang: LanguageMode;
  selectedCategory: string;
  selectedVacancy: VacancyItem | null;
  activePolicyView?: ActivePolicyType;
  enabled?: boolean;
}

const POLICY_LABELS: Record<string, { hi: string; en: string }> = {
  about: { hi: 'हमारे बारे में (About Us)', en: 'About Us' },
  contact: { hi: 'संपर्क करें (Contact Us)', en: 'Contact Us' },
  privacy: { hi: 'गोपनीयता नीति (Privacy Policy)', en: 'Privacy Policy' },
  terms: { hi: 'नियम एवं शर्तें (Terms & Conditions)', en: 'Terms & Conditions' },
  disclaimer: { hi: 'अस्वीकरण (Disclaimer)', en: 'Disclaimer' },
  sitemap: { hi: 'साइटमैप (Sitemap)', en: 'Sitemap' },
};

/**
 * Dynamically updates <script id="dynamic-breadcrumb-schema-ld" type="application/ld+json">
 * in document <head> to match the active portal navigation hierarchy, and cleans up
 * on standalone routes (such as `/photo-signature-resize-tool`) that define their own `@graph` BreadcrumbList.
 */
export function useDynamicBreadcrumbSchema({
  lang,
  selectedCategory,
  selectedVacancy,
  activePolicyView = null,
  enabled = true,
}: UseDynamicBreadcrumbSchemaOptions): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (!enabled) {
      const existing = document.getElementById('dynamic-breadcrumb-schema-ld');
      if (existing) existing.remove();
      return;
    }

    const origin = getCanonicalOrigin();
    const isHi = lang === 'hi';

    if (selectedVacancy) {
      const rawCategory =
        selectedCategory && selectedCategory !== 'ALL'
          ? selectedCategory
          : selectedVacancy.category;
      const categoryKey = normalizeBreadcrumbCategoryKey(rawCategory);
      const categoryLabel = getBreadcrumbCategoryLabel(categoryKey, lang);
      const vacancyTitle = isHi
        ? selectedVacancy.titleHi || selectedVacancy.shortTitleHi || selectedVacancy.title
        : selectedVacancy.title || selectedVacancy.shortTitle;

      applyBreadcrumbSchema({
        origin,
        lang,
        categoryKey,
        categoryLabel,
        vacancyId: selectedVacancy.id,
        vacancyTitle,
      });
      return;
    }

    if (selectedCategory && selectedCategory !== 'ALL') {
      const categoryKey = normalizeBreadcrumbCategoryKey(selectedCategory);
      applyBreadcrumbSchema({
        origin,
        lang,
        categoryKey,
        categoryLabel: getBreadcrumbCategoryLabel(categoryKey, lang),
      });
      return;
    }

    if (activePolicyView) {
      const policyMeta = POLICY_LABELS[activePolicyView];
      applyBreadcrumbSchema({
        origin,
        lang,
        policyKey: activePolicyView,
        policyLabel: policyMeta ? (isHi ? policyMeta.hi : policyMeta.en) : activePolicyView,
      });
      return;
    }

    applyBreadcrumbSchema({ origin, lang });
  }, [enabled, lang, selectedCategory, selectedVacancy, activePolicyView]);
}
