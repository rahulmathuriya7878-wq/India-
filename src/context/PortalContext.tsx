'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { CloudVacancyOverridesMap } from '../services/vacancyCloudSync';
import { useAuth } from './AuthContext';
import { buildCanonicalUrl, applyCanonicalTag, getCanonicalOrigin } from '../utils/seoCanonical';
import { useDynamicBreadcrumbSchema } from '../hooks/useDynamicBreadcrumbSchema';
import { useDynamicJobSchema } from '../hooks/useDynamicJobSchema';
import { useDynamicFaqSchema } from '../hooks/useDynamicFaqSchema';
import { getSocialOgImageUrl } from '../utils/shareUtils';
import {
  AUTO_DELETE_MAX_AGE_DAYS,
  filterActivePostsWithinDays,
  isPostOlderThanDays,
} from '../utils/dateUtils';
import {
  filterVacanciesByCategory,
  normalizePortalCategory,
} from '../utils/categoryFilter';
import { INITIAL_VACANCIES } from '../data/mockVacancies';
import type { LastDateFilterMode, LastDateSortMode } from '../utils/lastDateFilter';
import type { VacancyItem, CategoryType, LanguageMode } from '../types';

export type PolicyViewType = 'privacy' | 'terms' | 'contact' | 'about' | 'disclaimer' | 'sitemap';

const STORAGE_KEY_VACANCIES = 'raj_vacancies_v36';

export function getPortalSectionTitle(cat: string, lang: LanguageMode = 'hi'): string {
  const isHi = lang === 'hi';
  switch (cat) {
    case 'latest_job': return isHi ? 'सरकारी नौकरियां (Latest Jobs)' : 'Latest Jobs';
    case 'admit_card': return isHi ? 'प्रवेश पत्र (Admit Card)' : 'Admit Cards';
    case 'result': return isHi ? 'परीक्षा परिणाम (Results)' : 'Results';
    case 'exam_date': return isHi ? 'परीक्षा तिथियां (Exam Dates)' : 'Exam Dates';
    case 'news': return isHi ? 'लेटेस्ट न्यूज़ (Latest News)' : 'Latest News';
    case 'scheme': return isHi ? 'सरकारी योजनाएं (Sarkari Yojana)' : 'Government Yojana';
    case 'answer_key': return isHi ? 'उत्तर कुंजी (Answer Key)' : 'Answer Key';
    case 'syllabus': return isHi ? 'सिलेबस (Syllabus)' : 'Syllabus';
    default: return isHi ? 'भर्ती एवं सूचनाएं' : 'Job Notifications';
  }
}

interface PortalContextType {
  lang: LanguageMode;
  vacancies: VacancyItem[];
  filteredVacancies: VacancyItem[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: CategoryType | 'ALL';
  setSelectedCategory: (cat: CategoryType | 'ALL') => void;
  selectedVacancy: VacancyItem | null;
  setSelectedVacancy: (v: VacancyItem | null) => void;
  activePolicyView: PolicyViewType | null;
  setActivePolicyView: (p: PolicyViewType | null) => void;
  isAlertSheetOpen: boolean;
  setIsAlertSheetOpen: (open: boolean) => void;
  isAlertSubscribed: boolean;
  setIsAlertSubscribed: (subscribed: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  isCloudLoaded: boolean;
  lastDateFilter: LastDateFilterMode;
  setLastDateFilter: (mode: LastDateFilterMode) => void;
  lastDateBefore: string;
  setLastDateBefore: (isoDate: string) => void;
  lastDateSort: LastDateSortMode;
  setLastDateSort: (sort: LastDateSortMode) => void;
  isLastDateFilterOpen: boolean;
  setIsLastDateFilterOpen: (open: boolean) => void;
  toggleLastDateFilterFromMenu: () => void;
  resetLastDateFilters: () => void;
  handleGoHome: () => void;
  handleSelectVacancy: (item: VacancyItem) => void;
  handleSelectCategory: (cat: string) => void;
  handleSelectPolicy: (policy: PolicyViewType) => void;
  handleDeleteVacancy: (id: string) => Promise<void>;
  hydrateInitialParams: (params: {
    vacancy?: string | null;
    category?: string | null;
    policy?: string | null;
    search?: string | null;
  }) => void;
}

const PortalContext = createContext<PortalContextType | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { isCloudAdmin } = useAuth();
  const isHomeRoute =
    pathname !== '/photo-signature-resize-tool' &&
    pathname !== '/admin' &&
    !pathname?.startsWith('/admin/');
  const [lang] = useState<LanguageMode>('hi');
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [vacancies, setVacancies] = useState<VacancyItem[]>(() =>
    filterActivePostsWithinDays(INITIAL_VACANCIES, AUTO_DELETE_MAX_AGE_DAYS)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'ALL'>('ALL');
  const [selectedVacancy, setSelectedVacancy] = useState<VacancyItem | null>(null);
  const [activePolicyView, setActivePolicyView] = useState<PolicyViewType | null>(null);
  const [isAlertSheetOpen, setIsAlertSheetOpen] = useState(false);
  const [isAlertSubscribed, setIsAlertSubscribed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const [isCloudLoaded, setIsCloudLoaded] = useState(false);
  const [lastDateFilter, setLastDateFilter] = useState<LastDateFilterMode>('all');
  const [lastDateBefore, setLastDateBefore] = useState<string>('');
  const [lastDateSort, setLastDateSort] = useState<LastDateSortMode>('newest');
  const [isLastDateFilterOpen, setIsLastDateFilterOpen] = useState<boolean>(false);

  const isUnresolvedInitialUrlRef = useRef<boolean>(false);
  const deletedIdsRef = useRef<string[]>(deletedIds);
  const vacanciesRef = useRef<VacancyItem[]>(vacancies);
  const selectedVacancyRef = useRef<VacancyItem | null>(selectedVacancy);
  const lastScrolledVacancyIdRef = useRef<string | null>(null);

  useEffect(() => {
    deletedIdsRef.current = deletedIds;
  }, [deletedIds]);

  useEffect(() => {
    vacanciesRef.current = vacancies;
  }, [vacancies]);

  useEffect(() => {
    selectedVacancyRef.current = selectedVacancy;
  }, [selectedVacancy]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  const mergeVacanciesWithCloud = useCallback(
    (
      baseList: VacancyItem[],
      overridesMap: Record<string, VacancyItem>,
      combinedDeletedIds: string[]
    ): VacancyItem[] => {
      const deletedSet = new Set([
        ...combinedDeletedIds,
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

      const mergedMap = new Map<string, VacancyItem>();

      baseList.forEach((item) => {
        if (!deletedSet.has(item.id)) {
          mergedMap.set(item.id, item);
        }
      });

      INITIAL_VACANCIES.forEach((initItem) => {
        if (!deletedSet.has(initItem.id) && !mergedMap.has(initItem.id)) {
          mergedMap.set(initItem.id, initItem);
        }
      });

      Object.entries(overridesMap).forEach(([id, cloudItem]) => {
        if (deletedSet.has(id)) {
          mergedMap.delete(id);
          return;
        }
        const existing = mergedMap.get(id);
        mergedMap.set(
          id,
          existing
            ? { ...existing, ...cloudItem, id }
            : { ...cloudItem, id }
        );
      });

      return filterActivePostsWithinDays(Array.from(mergedMap.values()), AUTO_DELETE_MAX_AGE_DAYS);
    },
    []
  );

  // Hydrate localStorage caches after mount (prevents Next.js SSR hydration mismatch)
  useEffect(() => {
    setHasMounted(true);

    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (
          key &&
          ((key.startsWith('raj_vacancies_v') && key !== STORAGE_KEY_VACANCIES) ||
            key.startsWith('raj_saved_ids_v'))
        ) {
          localStorage.removeItem(key);
        }
      }
    } catch {}

    let initialDeleted: string[] = [];
    try {
      const storedDel = localStorage.getItem('raj_deleted_vacancies');
      if (storedDel) {
        const parsedDel = JSON.parse(storedDel);
        if (Array.isArray(parsedDel)) {
          initialDeleted = parsedDel;
          setDeletedIds(parsedDel);
          deletedIdsRef.current = parsedDel;
        }
      }
    } catch {}

    try {
      let loaded = INITIAL_VACANCIES;
      const stored = localStorage.getItem(STORAGE_KEY_VACANCIES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          loaded = parsed;
        }
      }

      let filteredLoaded = filterActivePostsWithinDays(
        loaded.filter(
          (v) =>
            !initialDeleted.includes(v.id) &&
            v.id !== 'ugc-net-2026-june' &&
            v.id !== 'ugc-net-2026-dec' &&
            v.id !== 'bsf-si-ldce-recruitment-2026' &&
            v.id !== 'rajasthan-cet-2027-updated-recruitment' &&
            v.id !== 'csir-npl-mts-recruitment-2026' &&
            v.id !== 'indian-army-tes-57-recruitment-2026' &&
            v.id !== 'rajasthan-police-constable-recruitment-2026' &&
            v.id !== 'rajasthan-high-court-system-assistant-clerk-2026' &&
            v.id !== 'rrc-nr-apprentice-recruitment-2026' &&
            v.id !== 'dsssb-sweeper-chowkidar-recruitment-2026' &&
            v.id !== 'ibps-so-specialist-officer-recruitment-2026' &&
            v.id !== 'ssc-gd-constable-recruitment-2026'
        ),
        AUTO_DELETE_MAX_AGE_DAYS
      );

      INITIAL_VACANCIES.forEach((initItem) => {
        if (!initialDeleted.includes(initItem.id) && !isPostOlderThanDays(initItem, AUTO_DELETE_MAX_AGE_DAYS)) {
          if (!filteredLoaded.some((v) => v.id === initItem.id)) {
            filteredLoaded = [initItem, ...filteredLoaded];
          }
        }
      });

      const merged = filterActivePostsWithinDays(
        filteredLoaded.map((item) => {
          const initMatch = INITIAL_VACANCIES.find((init) => init.id === item.id);
          if (initMatch) {
            return {
              ...initMatch,
              ...item,
              officialLinks: initMatch.officialLinks || item.officialLinks,
              handwrittenNotes: item.handwrittenNotes || initMatch.handwrittenNotes,
              briefSummaryHi:
                item.briefSummaryHi && item.briefSummaryHi.length > 30
                  ? item.briefSummaryHi
                  : initMatch.briefSummaryHi,
              descriptionHi: initMatch.descriptionHi || item.descriptionHi,
            };
          }
          return item;
        }),
        AUTO_DELETE_MAX_AGE_DAYS
      );
      setVacancies(merged);
    } catch (e) {
      console.error('Failed to hydrate stored vacancies', e);
    }
  }, []);

  useEffect(() => {
    if (!hasMounted) return;
    try {
      localStorage.setItem('raj_deleted_vacancies', JSON.stringify(deletedIds));
    } catch {}
  }, [deletedIds, hasMounted]);

  useEffect(() => {
    if (!hasMounted) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY_VACANCIES, JSON.stringify(vacancies));
        window.dispatchEvent(new Event('raj_vacancies_updated'));
      } catch {}
    }, 750);
    return () => window.clearTimeout(timer);
  }, [vacancies, hasMounted]);

  // Automatically purge any post older than 70 days
  useEffect(() => {
    const purgeExpiredPosts = () => {
      const nowMs = Date.now();
      setVacancies((prev) => {
        const expiredIds = prev
          .filter((v) => isPostOlderThanDays(v, AUTO_DELETE_MAX_AGE_DAYS, nowMs))
          .map((v) => v.id);
        if (expiredIds.length === 0) return prev;
        return prev.filter((v) => !expiredIds.includes(v.id));
      });
    };

    purgeExpiredPosts();
    const intervalId = window.setInterval(purgeExpiredPosts, 30 * 60 * 1000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') purgeExpiredPosts();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Cloud vacancy sync: one-time bounded getDocs for public readers, live onSnapshot only for authenticated cloud admins
  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | null = null;
    let hasLoadedOnce = false;

    const applyCloudSnapshot = ({ overrides, deletedIds: remoteDeleted }: CloudVacancyOverridesMap) => {
      if (!isMounted) return;
      if (remoteDeleted.length > 0) {
        setDeletedIds((prev) => {
          const combined = Array.from(new Set([...prev, ...remoteDeleted]));
          deletedIdsRef.current = combined;
          return combined.length === prev.length ? prev : combined;
        });
      }

      const combinedDeleted = Array.from(new Set([...deletedIdsRef.current, ...remoteDeleted]));
      const mergedSnapshot = mergeVacanciesWithCloud(vacanciesRef.current, overrides, combinedDeleted);
      vacanciesRef.current = mergedSnapshot;
      setVacancies(mergedSnapshot);

      const currentSelected = selectedVacancyRef.current;
      if (currentSelected) {
        if (combinedDeleted.includes(currentSelected.id)) {
          setSelectedVacancy(null);
        } else if (overrides[currentSelected.id]) {
          const updatedCurrent = overrides[currentSelected.id];
          setSelectedVacancy(updatedCurrent);
          try {
            localStorage.setItem(`raj_offline_job_${updatedCurrent.id}`, JSON.stringify(updatedCurrent));
          } catch {}
        }
      } else if (isUnresolvedInitialUrlRef.current) {
        try {
          const params = new URLSearchParams(window.location.search);
          const cleanPath = window.location.pathname.replace(/^\/|\/+$/g, '');
          const vacancyParam =
            params.get('vacancy') || (cleanPath && cleanPath !== '' && !cleanPath.includes('.') ? cleanPath : null);
          if (vacancyParam) {
            const lowerParam = vacancyParam.toLowerCase();
            const cloudMatch =
              overrides[vacancyParam] ||
              Object.values(overrides).find((v) => v.id?.toLowerCase() === lowerParam) ||
              mergedSnapshot.find((v) => v.id.toLowerCase() === lowerParam);
            if (cloudMatch && !combinedDeleted.includes(cloudMatch.id)) {
              isUnresolvedInitialUrlRef.current = false;
              setSelectedVacancy(cloudMatch);
              setActivePolicyView(null);
            }
          }
        } catch {}
      }
    };

    const startSync = async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (isMounted) setIsCloudLoaded(true);
        return;
      }
      try {
        const { fetchVacancyOverridesOnce, subscribeVacancyOverrides } = await import('../services/vacancyCloudSync');
        if (!isMounted) return;

        if (isCloudAdmin) {
          if (unsubscribe) {
            unsubscribe();
            unsubscribe = null;
          }
          unsubscribe = subscribeVacancyOverrides(
            (data) => {
              applyCloudSnapshot(data);
              if (isMounted) setIsCloudLoaded(true);
            },
            (err) => {
              console.warn('Firestore real-time vacancy override listener warning:', err);
              if (isMounted) setIsCloudLoaded(true);
            }
          );
          hasLoadedOnce = true;
        } else if (!hasLoadedOnce) {
          const cloudData = await fetchVacancyOverridesOnce();
          if (!isMounted) return;
          hasLoadedOnce = true;
          if (cloudData) {
            applyCloudSnapshot(cloudData);
          }
          setIsCloudLoaded(true);
        }
      } catch (err) {
        console.warn('Failed to initialize Firestore sync:', err);
        if (isMounted) setIsCloudLoaded(true);
      }
    };

    void startSync();

    const handleOnline = () => {
      if (!isCloudAdmin) {
        hasLoadedOnce = false;
      }
      void startSync();
    };
    window.addEventListener('online', handleOnline);

    return () => {
      isMounted = false;
      window.removeEventListener('online', handleOnline);
      if (unsubscribe) unsubscribe();
    };
  }, [isCloudAdmin, mergeVacanciesWithCloud]);

  const hydrateInitialParams = useCallback(
    (params: {
      vacancy?: string | null;
      category?: string | null;
      policy?: string | null;
      search?: string | null;
    }) => {
      if (params.search) {
        setSearchQuery(params.search);
      }

      const p = params.policy?.toLowerCase();
      if (p === 'privacy' || p === 'terms' || p === 'contact' || p === 'about' || p === 'disclaimer' || p === 'sitemap') {
        setActivePolicyView(p);
        setSelectedVacancy(null);
        setSelectedCategory('ALL');
        return;
      }

      if (params.vacancy) {
        const vId = params.vacancy;
        const lower = vId.toLowerCase();
        let found =
          vacanciesRef.current.find((v) => v.id === vId || v.id.toLowerCase() === lower) ||
          INITIAL_VACANCIES.find((v) => v.id === vId || v.id.toLowerCase() === lower);
        if (!found && typeof window !== 'undefined') {
          try {
            const cached = localStorage.getItem(`raj_offline_job_${vId}`);
            if (cached) found = JSON.parse(cached);
          } catch {}
        }
        if (found) {
          isUnresolvedInitialUrlRef.current = false;
          setSelectedVacancy(found);
          setActivePolicyView(null);
        } else {
          isUnresolvedInitialUrlRef.current = true;
        }
        return;
      }

      if (params.category && params.category.toUpperCase() !== 'ALL') {
        isUnresolvedInitialUrlRef.current = false;
        const normalizedCat = normalizePortalCategory(params.category);
        setSelectedCategory(normalizedCat);
        setActivePolicyView(null);
        setSelectedVacancy(null);
        return;
      }

      setSelectedVacancy(null);
      setSelectedCategory('ALL');
      setActivePolicyView(null);
    },
    []
  );

  // Sync dynamic JSON-LD schemas
  useDynamicBreadcrumbSchema({
    lang,
    selectedCategory,
    selectedVacancy,
    activePolicyView,
  });

  useDynamicJobSchema({
    vacancy: selectedVacancy,
    lang,
    origin: getCanonicalOrigin(),
  });

  useDynamicFaqSchema({
    vacancy: selectedVacancy,
    selectedCategory,
    vacancies,
    activePolicyView,
    lang,
  });

  // Update URL & <head> tags on client navigation (only on the main '/' portal route)
  useEffect(() => {
    if (!hasMounted || !isHomeRoute) return;
    try {
      const url = new URL(window.location.href);
      const metaDescEl = document.querySelector('meta[name="description"]');
      const currentVacancyId = url.searchParams.get('vacancy');
      const isHi = lang === 'hi';

      if (selectedVacancy) {
        isUnresolvedInitialUrlRef.current = false;
        const targetSlugPath = `/${encodeURIComponent(selectedVacancy.id)}`;
        if (url.pathname !== targetSlugPath || url.search !== '') {
          url.pathname = targetSlugPath;
          url.search = '';
          window.history.replaceState({ vacancyId: selectedVacancy.id }, '', url.toString());
        }
        const titleText = `${isHi ? selectedVacancy.titleHi || selectedVacancy.title : selectedVacancy.title} - sarkarivacancynews.com`;
        const descText =
          selectedVacancy.briefSummaryHi ||
          selectedVacancy.briefSummary ||
          selectedVacancy.descriptionHi ||
          selectedVacancy.title;
        const canonicalHref = buildCanonicalUrl({ vacancyId: selectedVacancy.id });
        const robotsEl = document.querySelector('meta[name="robots"]');
        if (robotsEl) {
          robotsEl.removeAttribute('data-ssr-status');
          robotsEl.setAttribute('content', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
        }
        document.title = titleText;
        if (metaDescEl) metaDescEl.setAttribute('content', descText);
        applyCanonicalTag(canonicalHref);

        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute('content', titleText);
        const ogDesc = document.querySelector('meta[property="og:description"]');
        if (ogDesc) ogDesc.setAttribute('content', descText);
        const twTitle = document.querySelector('meta[name="twitter:title"]');
        if (twTitle) twTitle.setAttribute('content', titleText);
        const twDesc = document.querySelector('meta[name="twitter:description"]');
        if (twDesc) twDesc.setAttribute('content', descText);

        const socialOgImage = getSocialOgImageUrl(selectedVacancy);
        const ogImg = document.querySelector('meta[property="og:image"]');
        if (ogImg) ogImg.setAttribute('content', socialOgImage);
        const twImg = document.querySelector('meta[name="twitter:image"]');
        if (twImg) twImg.setAttribute('content', socialOgImage);
      } else if (selectedCategory !== 'ALL') {
        if (currentVacancyId) {
          url.searchParams.delete('vacancy');
        }
        if (url.searchParams.get('category') !== selectedCategory || url.pathname !== '/') {
          url.pathname = '/';
          url.searchParams.set('category', selectedCategory);
          url.searchParams.delete('policy');
          window.history.replaceState({ category: selectedCategory }, '', url.toString());
        }

        const catTitle = `${getPortalSectionTitle(selectedCategory, lang)} 2026 - sarkarivacancynews.com`;
        const catDesc = `सभी ${getPortalSectionTitle(selectedCategory, lang)} की नवीनतम सूची, ऑनलाइन आवेदन, महत्वपूर्ण तिथियां व आधिकारिक अधिसूचना पीडीएफ यहां देखें।`;
        document.title = catTitle;
        if (metaDescEl) metaDescEl.setAttribute('content', catDesc);
        applyCanonicalTag(buildCanonicalUrl({ category: selectedCategory }));
      } else if (activePolicyView) {
        if (url.searchParams.get('policy') !== activePolicyView || url.pathname !== '/') {
          url.pathname = '/';
          url.searchParams.delete('vacancy');
          url.searchParams.delete('category');
          url.searchParams.set('policy', activePolicyView);
          window.history.replaceState({ policy: activePolicyView }, '', url.toString());
        }
        const policyTitles: Record<PolicyViewType, string> = {
          about: 'About Us (हमारे बारे में) - sarkarivacancynews.com',
          contact: 'Contact Us (संपर्क करें) - sarkarivacancynews.com',
          privacy: 'Privacy Policy (गोपनीयता नीति) - sarkarivacancynews.com',
          terms: 'Terms & Conditions (नियम एवं शर्तें) - sarkarivacancynews.com',
          disclaimer: 'Disclaimer (अस्वीकरण) - sarkarivacancynews.com',
          sitemap: 'HTML Sitemap Directory - sarkarivacancynews.com',
        };
        document.title = policyTitles[activePolicyView] || 'sarkarivacancynews.com';
        applyCanonicalTag(buildCanonicalUrl({ policy: activePolicyView }));
      } else {
        if (isUnresolvedInitialUrlRef.current) {
          document.title = 'पोस्ट उपलब्ध नहीं है (404) - sarkarivacancynews.com';
          return;
        }
        // If URL has initial query params or /:slug path that haven't committed state yet, hydrate them instead of stripping them
        const urlPolicy = url.searchParams.get('policy')?.trim().toLowerCase();
        const urlCategory = url.searchParams.get('category')?.trim();
        const cleanPathSlug = url.pathname.replace(/^\/+|\/+$/g, '');
        const pathVacancyId =
          cleanPathSlug &&
          cleanPathSlug !== 'photo-signature-resize-tool' &&
          cleanPathSlug !== 'admin' &&
          !cleanPathSlug.startsWith('admin/') &&
          !cleanPathSlug.includes('.')
            ? decodeURIComponent(cleanPathSlug)
            : null;
        const effectiveVacancyParam = currentVacancyId || pathVacancyId;
        if (effectiveVacancyParam || urlPolicy || (urlCategory && urlCategory.toUpperCase() !== 'ALL')) {
          hydrateInitialParams({
            vacancy: effectiveVacancyParam,
            category: urlCategory,
            policy: urlPolicy,
            search: url.searchParams.get('search'),
          });
          return;
        }
        document.title = 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal';
        applyCanonicalTag(buildCanonicalUrl({}));
      }
    } catch (e) {
      console.error('Error updating URL params and SEO titles', e);
    }
  }, [selectedVacancy, selectedCategory, activePolicyView, lang, hasMounted, isHomeRoute, hydrateInitialParams]);

  // Browser back/forward button
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const cleanPath = window.location.pathname.replace(/^\/|\/+$/g, '');
      const policyParam = params.get('policy');
      const categoryParam = params.get('category');
      let pathSlug: string | null = null;
      if (
        cleanPath &&
        cleanPath !== 'photo-signature-resize-tool' &&
        cleanPath !== 'admin' &&
        !cleanPath.startsWith('admin/') &&
        !cleanPath.includes('.')
      ) {
        try {
          pathSlug = decodeURIComponent(cleanPath);
        } catch {
          pathSlug = cleanPath;
        }
      }
      const vacancyId = params.get('vacancy') || pathSlug;
      if (vacancyId) {
        const lower = vacancyId.toLowerCase();
        const found =
          vacanciesRef.current.find((v) => v.id === vacancyId || v.id.toLowerCase() === lower) ||
          INITIAL_VACANCIES.find((v) => v.id === vacancyId || v.id.toLowerCase() === lower);
        setSelectedVacancy(found || null);
        setSelectedCategory('ALL');
        setActivePolicyView(null);
      } else if (categoryParam && categoryParam.toUpperCase() !== 'ALL') {
        setSelectedVacancy(null);
        setActivePolicyView(null);
        const normalizedCat = normalizePortalCategory(categoryParam);
        setSelectedCategory(normalizedCat);
      } else if (
        policyParam === 'privacy' ||
        policyParam === 'terms' ||
        policyParam === 'contact' ||
        policyParam === 'about' ||
        policyParam === 'disclaimer' ||
        policyParam === 'sitemap'
      ) {
        setSelectedVacancy(null);
        setSelectedCategory('ALL');
        setActivePolicyView(policyParam);
      } else {
        setSelectedVacancy(null);
        setSelectedCategory('ALL');
        setActivePolicyView(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Scroll to top once when navigating to a different post (never on background Firestore updates)
  const selectedVacancyId = selectedVacancy?.id ?? null;
  useEffect(() => {
    if (selectedVacancyId && lastScrolledVacancyIdRef.current !== selectedVacancyId) {
      lastScrolledVacancyIdRef.current = selectedVacancyId;
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (!selectedVacancyId) {
      lastScrolledVacancyIdRef.current = null;
    }
  }, [selectedVacancyId]);

  // Cache viewed vacancy for offline reading
  useEffect(() => {
    if (selectedVacancy && typeof window !== 'undefined') {
      try {
        localStorage.setItem(`raj_offline_job_${selectedVacancy.id}`, JSON.stringify(selectedVacancy));
      } catch {}
    }
  }, [selectedVacancy]);

  const resetLastDateFilters = useCallback(() => {
    setLastDateFilter('all');
    setLastDateBefore('');
    setLastDateSort('newest');
  }, []);

  const toggleLastDateFilterFromMenu = useCallback(() => {
    isUnresolvedInitialUrlRef.current = false;
    if (!isHomeRoute) {
      setSelectedCategory('ALL');
      setSelectedVacancy(null);
      setActivePolicyView(null);
      setIsLastDateFilterOpen(true);
      router.push('/');
      return;
    }
    if (selectedVacancy || activePolicyView || selectedCategory === 'scheme') {
      if (selectedCategory === 'scheme') {
        setSelectedCategory('ALL');
      }
      setSelectedVacancy(null);
      setActivePolicyView(null);
      setIsLastDateFilterOpen(true);
      if (typeof window !== 'undefined') {
        const nextCat = selectedCategory === 'scheme' ? 'ALL' : selectedCategory;
        const nextUrl = nextCat !== 'ALL' ? `/?category=${encodeURIComponent(nextCat)}` : '/';
        if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
          window.history.pushState({ category: nextCat === 'ALL' ? null : nextCat }, '', nextUrl);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    setIsLastDateFilterOpen((prev) => !prev);
  }, [isHomeRoute, router, selectedVacancy, activePolicyView, selectedCategory]);

  const handleGoHome = useCallback(() => {
    isUnresolvedInitialUrlRef.current = false;
    setSelectedCategory('ALL');
    setSearchQuery('');
    setSelectedVacancy(null);
    setActivePolicyView(null);
    resetLastDateFilters();
    setIsLastDateFilterOpen(false);
    if (!isHomeRoute) {
      router.push('/');
      return;
    }
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/' || window.location.search !== '') {
        window.history.pushState({ vacancyId: null, category: null, policy: null }, '', '/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [isHomeRoute, router, resetLastDateFilters]);

  const handleSelectVacancy = useCallback((item: VacancyItem) => {
    isUnresolvedInitialUrlRef.current = false;
    setVacancies((prev) =>
      prev.map((v) => (v.id === item.id ? { ...v, clicksCount: (v.clicksCount || 0) + 1 } : v))
    );
    setActivePolicyView(null);
    setSelectedCategory('ALL');
    setSelectedVacancy(item);
    const nextPath = `/${encodeURIComponent(item.id)}`;
    if (!isHomeRoute) {
      router.push(nextPath);
      return;
    }
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== nextPath || window.location.search !== '') {
        window.history.pushState({ vacancyId: item.id }, '', nextPath);
      }
    }
  }, [isHomeRoute, router]);

  const handleSelectCategory = useCallback((cat: string) => {
    isUnresolvedInitialUrlRef.current = false;
    const normalizedCat = normalizePortalCategory(cat);
    setSearchQuery('');
    setSelectedCategory(normalizedCat);
    setSelectedVacancy(null);
    setActivePolicyView(null);
    if (normalizedCat === 'scheme') {
      resetLastDateFilters();
      setIsLastDateFilterOpen(false);
    }
    const nextUrl = normalizedCat === 'ALL' ? '/' : `/?category=${encodeURIComponent(normalizedCat)}`;
    if (!isHomeRoute) {
      router.push(nextUrl);
      return;
    }
    if (typeof window !== 'undefined') {
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.pushState({ category: normalizedCat }, '', nextUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [isHomeRoute, router, resetLastDateFilters]);

  const handleSelectPolicy = useCallback((policy: PolicyViewType) => {
    isUnresolvedInitialUrlRef.current = false;
    setActivePolicyView(policy);
    setSelectedVacancy(null);
    setSelectedCategory('ALL');
    const nextUrl = `/?policy=${encodeURIComponent(policy)}`;
    if (!isHomeRoute) {
      router.push(nextUrl);
      return;
    }
    if (typeof window !== 'undefined') {
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.pushState({ policy }, '', nextUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [isHomeRoute, router]);

  const handleDeleteVacancy = useCallback(
    async (id: string) => {
      const targetJob = vacancies.find((v) => v.id === id);
      setDeletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setVacancies((prev) => prev.filter((v) => v.id !== id));
      setSelectedVacancy(null);

      const { markVacancyDeletedInCloud } = await import('../services/vacancyCloudSync');
      const cloudResult = await markVacancyDeletedInCloud(id, targetJob);
      if (cloudResult.synced) {
        showToast(lang === 'hi' ? '🗑️ पोस्ट सभी फोन से सफलतापूर्वक डिलीट कर दी गई!' : '🗑️ Post deleted across all devices!');
      } else {
        showToast(lang === 'hi' ? '🗑️ पोस्ट इस डिवाइस से डिलीट कर दी गई!' : '🗑️ Post deleted locally!');
      }
    },
    [vacancies, lang, showToast]
  );

  const filteredVacancies = useMemo(
    () => filterVacanciesByCategory(vacancies, selectedCategory, searchQuery),
    [vacancies, selectedCategory, searchQuery]
  );

  return (
    <PortalContext.Provider
      value={{
        lang,
        vacancies,
        filteredVacancies,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedVacancy,
        setSelectedVacancy,
        activePolicyView,
        setActivePolicyView,
        isAlertSheetOpen,
        setIsAlertSheetOpen,
        isAlertSubscribed,
        setIsAlertSubscribed,
        toastMessage,
        showToast,
        isCloudLoaded,
        lastDateFilter,
        setLastDateFilter,
        lastDateBefore,
        setLastDateBefore,
        lastDateSort,
        setLastDateSort,
        isLastDateFilterOpen,
        setIsLastDateFilterOpen,
        toggleLastDateFilterFromMenu,
        resetLastDateFilters,
        handleGoHome,
        handleSelectVacancy,
        handleSelectCategory,
        handleSelectPolicy,
        handleDeleteVacancy,
        hydrateInitialParams,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}

export function useOptionalPortal() {
  return useContext(PortalContext);
}
