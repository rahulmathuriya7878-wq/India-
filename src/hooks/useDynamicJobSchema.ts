'use client';

import { useEffect, useMemo } from 'react';
import { LanguageMode, VacancyItem } from '../types';
import { buildJobPostingJsonLd } from '../utils/jobSchemaBuilder';

export interface UseDynamicJobSchemaOptions {
  vacancy: VacancyItem | null;
  lang?: LanguageMode;
  origin?: string;
  enabled?: boolean;
}

/**
 * Dynamically synchronizes `<script id="dynamic-job-schema-ld" type="application/ld+json">`
 * in `document.head` using the shared SSR/CSR `buildJobPostingJsonLd` builder.
 */
export function useDynamicJobSchema({
  vacancy,
  lang = 'hi',
  origin,
  enabled = true,
}: UseDynamicJobSchemaOptions): void {
  const jobSchemaJson = useMemo(() => {
    if (!enabled || !vacancy) return null;
    return buildJobPostingJsonLd({ vacancy, lang, origin });
  }, [enabled, vacancy, lang, origin]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const legacyEl = document.getElementById('vacancy-job-posting-ld');
    if (legacyEl) {
      legacyEl.remove();
    }

    if (!enabled || !jobSchemaJson) {
      const existing = document.getElementById('dynamic-job-schema-ld');
      if (existing) existing.remove();
      return;
    }

    let scriptEl = document.getElementById('dynamic-job-schema-ld') as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'dynamic-job-schema-ld';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = jobSchemaJson;
  }, [enabled, jobSchemaJson]);
}
