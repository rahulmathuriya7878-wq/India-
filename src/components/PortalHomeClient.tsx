'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { getPortalSectionTitle, usePortal, type PolicyViewType } from '../context/PortalContext';
import { INITIAL_VACANCIES } from '../data/mockVacancies';
import { filterVacanciesByCategory, normalizePortalCategory } from '../utils/categoryFilter';
import { FastUpdatesGrid } from './FastUpdatesGrid';
import { HomeEditorialGuide } from './HomeEditorialGuide';

const PrivacyPolicy = dynamic(() => import('./PrivacyPolicy').then((m) => m.PrivacyPolicy));
const TermsAndConditions = dynamic(() => import('./TermsAndConditions').then((m) => m.TermsAndConditions));
const ContactUs = dynamic(() => import('./ContactUs').then((m) => m.ContactUs));
const AboutUs = dynamic(() => import('./AboutUs').then((m) => m.AboutUs));
const Disclaimer = dynamic(() => import('./Disclaimer').then((m) => m.Disclaimer));
const VacancyDetailPage = dynamic(() => import('./VacancyDetailPage').then((m) => m.VacancyDetailPage));
const CategoryArchiveView = dynamic(() => import('./CategoryArchiveView').then((m) => m.CategoryArchiveView));
const SitemapPage = dynamic(() => import('./SitemapPage').then((m) => m.SitemapPage));

interface PortalHomeClientProps {
  initialVacancyId?: string | null;
  initialCategory?: string | null;
  initialPolicy?: string | null;
  initialSearch?: string | null;
}

const VALID_POLICIES: readonly PolicyViewType[] = [
  'privacy',
  'terms',
  'contact',
  'about',
  'disclaimer',
  'sitemap',
];

export const PortalHomeClient: React.FC<PortalHomeClientProps> = ({
  initialVacancyId = null,
  initialCategory = null,
  initialPolicy = null,
  initialSearch = null,
}) => {
  const isAdmin = false;
  const {
    lang,
    vacancies,
    filteredVacancies,
    searchQuery,
    selectedCategory,
    selectedVacancy,
    activePolicyView,
    isCloudLoaded,
    handleGoHome,
    handleSelectVacancy,
    handleSelectCategory,
    handleSelectPolicy,
    handleDeleteVacancy,
    hydrateInitialParams,
  } = usePortal();

  const hydratedKeyRef = useRef<string | null>(null);
  const routeKey = `${initialVacancyId || ''}|${initialCategory || ''}|${initialPolicy || ''}|${initialSearch || ''}`;

  useEffect(() => {
    if (hydratedKeyRef.current === routeKey) return;
    hydratedKeyRef.current = routeKey;
    hydrateInitialParams({
      vacancy: initialVacancyId,
      category: initialCategory,
      policy: initialPolicy,
      search: initialSearch,
    });
  }, [
    routeKey,
    initialVacancyId,
    initialCategory,
    initialPolicy,
    initialSearch,
    hydrateInitialParams,
  ]);

  const hasHydrated = hydratedKeyRef.current === routeKey;

  const initialResolvedPolicy = useMemo<PolicyViewType | null>(() => {
    const p = initialPolicy?.toLowerCase();
    if (p && (VALID_POLICIES as readonly string[]).includes(p)) {
      return p as PolicyViewType;
    }
    return null;
  }, [initialPolicy]);

  const initialResolvedVacancy = useMemo(() => {
    if (!initialVacancyId) return null;
    const lower = initialVacancyId.toLowerCase();
    return (
      vacancies.find((v) => v.id === initialVacancyId || v.id.toLowerCase() === lower) ||
      INITIAL_VACANCIES.find((v) => v.id === initialVacancyId || v.id.toLowerCase() === lower) ||
      null
    );
  }, [initialVacancyId, vacancies]);

  const initialResolvedCategory = useMemo(
    () => normalizePortalCategory(initialCategory),
    [initialCategory]
  );

  const effectivePolicy = hasHydrated ? activePolicyView : (activePolicyView ?? initialResolvedPolicy);
  const effectiveVacancy = hasHydrated ? selectedVacancy : (selectedVacancy ?? initialResolvedVacancy);
  const effectiveCategory = hasHydrated
    ? selectedCategory
    : (selectedCategory !== 'ALL' ? selectedCategory : initialResolvedCategory);

  const hasResolvedVacancyRef = useRef<boolean>(Boolean(initialResolvedVacancy));
  useEffect(() => {
    if (effectiveVacancy) {
      hasResolvedVacancyRef.current = true;
    }
  }, [effectiveVacancy]);

  const isMissingVacancyRequest = Boolean(
    initialVacancyId &&
      !hasResolvedVacancyRef.current &&
      !effectiveVacancy &&
      !effectivePolicy &&
      effectiveCategory === 'ALL'
  );

  useEffect(() => {
    if (isMissingVacancyRequest && isCloudLoaded) {
      handleGoHome();
    }
  }, [isMissingVacancyRequest, isCloudLoaded, handleGoHome]);

  const categoryArchiveVacancies = useMemo(
    () => filterVacanciesByCategory(vacancies, effectiveCategory, searchQuery),
    [vacancies, effectiveCategory, searchQuery]
  );

  return (
    <div className="w-full space-y-6">
      {effectivePolicy === 'privacy' ? (
        <PrivacyPolicy lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'terms' ? (
        <TermsAndConditions lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'contact' ? (
        <ContactUs lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'about' ? (
        <AboutUs lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'disclaimer' ? (
        <Disclaimer lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'sitemap' ? (
        <SitemapPage
          lang={lang}
          vacancies={vacancies}
          onBack={handleGoHome}
          onSelectVacancy={handleSelectVacancy}
          onSelectCategory={(cat) => handleSelectCategory(cat)}
          onSelectPolicy={(policy) => handleSelectPolicy(policy)}
        />
      ) : effectiveVacancy ? (
        <VacancyDetailPage
          vacancy={effectiveVacancy}
          onBack={handleGoHome}
          lang={lang}
          allVacancies={vacancies}
          onSelectOtherVacancy={handleSelectVacancy}
          onSelectCategory={(cat) => handleSelectCategory(cat)}
        />
      ) : isMissingVacancyRequest && !isCloudLoaded ? (
        <div className="max-w-4xl mx-auto my-6 px-5 py-8 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4 animate-pulse">
          <div className="h-6 bg-slate-200 rounded w-2/3" />
          <div className="h-4 bg-slate-100 rounded w-1/2" />
          <div className="h-40 bg-slate-100 rounded-xl w-full" />
        </div>
      ) : isMissingVacancyRequest ? (
        <div className="space-y-5">
          <FastUpdatesGrid
            vacancies={filteredVacancies}
            lang={lang}
            onSelectVacancy={handleSelectVacancy}
            onFilterCategory={(cat) => handleSelectCategory(cat)}
            isAdmin={isAdmin}
            onDeleteVacancy={handleDeleteVacancy}
          />
          <HomeEditorialGuide lang={lang} />
        </div>
      ) : effectiveCategory !== 'ALL' ? (
        <CategoryArchiveView
          categoryKey={effectiveCategory}
          categoryTitle={getPortalSectionTitle(effectiveCategory, lang)}
          categoryTitleHi={getPortalSectionTitle(effectiveCategory, lang)}
          vacancies={categoryArchiveVacancies}
          allVacancies={vacancies}
          lang={lang}
          onSelectVacancy={handleSelectVacancy}
          onClearCategory={handleGoHome}
          onSelectCategory={(catKey) => handleSelectCategory(catKey)}
          isAdmin={isAdmin}
          onDeleteVacancy={handleDeleteVacancy}
        />
      ) : (
        <div className="space-y-5">
          <FastUpdatesGrid
            vacancies={filteredVacancies}
            lang={lang}
            onSelectVacancy={handleSelectVacancy}
            onFilterCategory={(cat) => handleSelectCategory(cat)}
            isAdmin={isAdmin}
            onDeleteVacancy={handleDeleteVacancy}
          />

          <HomeEditorialGuide lang={lang} />
        </div>
      )}
    </div>
  );
};

export default PortalHomeClient;
