'use client';

import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { VacancyItem, LanguageMode, CategoryType } from '../types';
import { AdSection } from './AdSection';
import { AdSlotWrapper } from './AdSlotWrapper';
import { LastDateFilterBar } from './LastDateFilterBar';
import { useOptionalPortal } from '../context/PortalContext';
import { filterVacanciesByCategory, matchesVacancyCategory } from '../utils/categoryFilter';
import {
  filterAndSortByLastDate,
  getCategoryShortLabel,
  getTodayIsoIST,
  type LastDateFilterMode,
  type LastDateSortMode,
  type LastDateState,
} from '../utils/lastDateFilter';
import { getCompactPostTitle, getFullPostTitle } from '../utils/titleUtils';
import { getCategoryPath } from '../utils/seoCanonical';

interface FastUpdatesGridProps {
  vacancies: VacancyItem[];
  lang: LanguageMode;
  onSelectVacancy: (item: VacancyItem) => void;
  onFilterCategory?: (category: CategoryType) => void;
  isAdmin?: boolean;
  onDeleteVacancy?: (id: string) => void;
  showAds?: boolean;
}

export const FastUpdatesGrid: React.FC<FastUpdatesGridProps> = ({
  vacancies,
  lang,
  onSelectVacancy,
  onFilterCategory,
  isAdmin = false,
  onDeleteVacancy,
  showAds = true,
}) => {
  const isHi = lang === 'hi';
  const portal = useOptionalPortal();
  const [localFilter, setLocalFilter] = useState<LastDateFilterMode>('all');
  const [localBeforeDate, setLocalBeforeDate] = useState<string>('');
  const [localSort, setLocalSort] = useState<LastDateSortMode>('newest');
  const [localFilterOpen, setLocalFilterOpen] = useState<boolean>(false);

  const lastDateFilter = portal?.lastDateFilter ?? localFilter;
  const setLastDateFilter = portal?.setLastDateFilter ?? setLocalFilter;
  const lastDateBefore = portal?.lastDateBefore ?? localBeforeDate;
  const setLastDateBefore = portal?.setLastDateBefore ?? setLocalBeforeDate;
  const lastDateSort = portal?.lastDateSort ?? localSort;
  const setLastDateSort = portal?.setLastDateSort ?? setLocalSort;
  const isLastDateFilterOpen = portal?.isLastDateFilterOpen ?? localFilterOpen;
  const setIsLastDateFilterOpen = portal?.setIsLastDateFilterOpen ?? setLocalFilterOpen;
  const resetLastDateFilters =
    portal?.resetLastDateFilters ??
    (() => {
      setLocalFilter('all');
      setLocalBeforeDate('');
      setLocalSort('newest');
    });

  const isLastDateFilterActive =
    lastDateFilter !== 'all' || lastDateBefore !== '' || lastDateSort !== 'newest';

  const todayIso = useMemo(() => getTodayIsoIST(), []);

  const nonSchemeVacancies = useMemo(
    () => vacancies.filter((item) => !matchesVacancyCategory(item, 'scheme')),
    [vacancies]
  );

  const lastDateMatched = useMemo(
    () =>
      filterAndSortByLastDate(nonSchemeVacancies, {
        filterMode: lastDateFilter,
        beforeDate: lastDateBefore,
        sortMode: lastDateSort,
        todayIso,
      }),
    [nonSchemeVacancies, lastDateFilter, lastDateBefore, lastDateSort, todayIso]
  );

  const getStatusTextClass = (state: LastDateState): string => {
    switch (state) {
      case 'today':
      case 'closing_soon':
        return 'text-amber-700';
      case 'closed':
        return 'text-rose-700';
      case 'open':
      case 'ongoing':
        return 'text-[#15803d]';
      default:
        return 'text-slate-600';
    }
  };

  // Memoize all 7 category buckets arranged into 2-column rows (Row 1: Latest Jobs & Results)
  const { row1Sections, row2Sections, row3Sections, row4Sections } = useMemo(() => {
    const latestJobs = filterVacanciesByCategory(vacancies, 'latest_job');
    const admitCards = filterVacanciesByCategory(vacancies, 'admit_card');
    const results = filterVacanciesByCategory(vacancies, 'result');
    const examDates = filterVacanciesByCategory(vacancies, 'exam_date');
    const latestNews = filterVacanciesByCategory(vacancies, 'news');
    const sarkariYojanas = filterVacanciesByCategory(vacancies, 'scheme');
    const answerKeys = filterVacanciesByCategory(vacancies, 'answer_key');
    const admissions = filterVacanciesByCategory(vacancies, 'admission');

    return {
      row1Sections: [
        { key: 'latest_job', title: 'Latest Jobs', titleHi: 'Latest Jobs', categoryType: 'latest_job' as CategoryType, items: latestJobs },
        { key: 'result', title: 'Results', titleHi: 'Results', categoryType: 'result' as CategoryType, items: results },
      ],
      row2Sections: [
        { key: 'admit_card', title: 'Admit Card', titleHi: 'Admit Card', categoryType: 'admit_card' as CategoryType, items: admitCards },
        { key: 'exam_date', title: 'Exam Date', titleHi: 'Exam Date', categoryType: 'exam_date' as CategoryType, items: examDates },
      ],
      row3Sections: [
        { key: 'answer_key', title: 'Answer Key', titleHi: 'Answer Key', categoryType: 'answer_key' as CategoryType, items: answerKeys },
        { key: 'admission', title: 'Admission', titleHi: 'Admission', categoryType: 'admission' as CategoryType, items: admissions },
      ],
      row4Sections: [
        { key: 'news', title: 'Latest News', titleHi: 'Latest News', categoryType: 'news' as CategoryType, items: latestNews },
        { key: 'scheme', title: 'Sarkari Yojana', titleHi: 'Sarkari Yojana', categoryType: 'scheme' as CategoryType, items: sarkariYojanas },
      ],
    };
  }, [vacancies]);

  const MAX_POSTS_PER_HOME_BOX = 10;

  const renderSectionBox = (sec: typeof row1Sections[0]) => {
    const isYojanaBox = sec.key === 'scheme';
    const visibleItems = sec.items.slice(0, MAX_POSTS_PER_HOME_BOX);
    const hasMorePosts = sec.items.length > MAX_POSTS_PER_HOME_BOX;

    return (
      <div 
        key={sec.key}
        className="job-section-card bg-white rounded-lg border border-slate-300 shadow-xs flex flex-col justify-between transition-shadow hover:shadow-sm min-w-0 max-w-full overflow-hidden"
      >
        {/* Signature Green Rounded Header */}
        <div className="job-section-card-header p-3 sm:p-3.5 pb-2">
          <h2 className="m-0">
            <a
              href={getCategoryPath(sec.categoryType)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                if (onFilterCategory) {
                  e.preventDefault();
                  onFilterCategory(sec.categoryType);
                }
              }}
              className="no-link-color block w-full text-center font-bold !text-white text-lg sm:text-xl py-2 px-3 sm:px-4 rounded-lg select-none bg-[#15803d] hover:bg-[#166534] transition-colors cursor-pointer shadow-xs no-underline tracking-wide"
              style={{ 
                backgroundColor: '#15803d',
                color: '#ffffff',
                borderRadius: '8px',
                fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
                fontSize: '18px',
                lineHeight: 1.3
              }}
            >
              {sec.title}
            </a>
          </h2>
          {isYojanaBox && (
            <p className="text-[11px] font-semibold text-emerald-800 text-center mt-1.5 tracking-normal">
              {isHi
                ? 'सरकारी योजनाएं · पात्रता, दस्तावेज व ऑनलाइन आवेदन'
                : 'Govt Schemes · Eligibility & Online Apply'}
            </p>
          )}
        </div>

        {/* Clean Single-Column List of Posts */}
        <div className="job-section-card-body p-3 sm:p-4 pt-2 flex-1 flex flex-col justify-between min-w-0">
          <div className="space-y-3 sm:space-y-3.5 min-w-0">
            {visibleItems.length > 0 ? (
              visibleItems.map((item) => {
                const fullTitle = getFullPostTitle(item, isHi);
                const compactTitle = getCompactPostTitle(item, isHi);
                return (
                <div 
                  key={item.id} 
                  className="group min-w-0"
                >
                  <div className="flex items-start justify-between gap-1.5 min-w-0">
                    <a
                      href={`/${encodeURIComponent(item.id)}`}
                      title={fullTitle}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        onSelectVacancy(item);
                      }}
                      className="text-left flex-1 min-w-0 cursor-pointer block group no-underline"
                    >
                      <h3 
                        className="post-title-link font-semibold leading-snug cursor-pointer line-clamp-2 break-words no-underline"
                        style={{
                          fontFamily: "'Mangal', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif",
                          color: '#0066cc',
                          textDecoration: 'none',
                        }}
                      >
                        {compactTitle}
                      </h3>
                    </a>

                    {/* Admin Actions (Delete) for logged-in Admin */}
                    {isAdmin && onDeleteVacancy && (
                      <div className="flex items-center gap-1 shrink-0 ml-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteVacancy(item.id);
                          }}
                          className="p-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 transition"
                          title={isHi ? 'पोस्ट डिलीट करें' : 'Delete Post'}
                          aria-label={isHi ? `${fullTitle} पोस्ट डिलीट करें` : `Delete ${fullTitle}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                );
              })
            ) : (
              <div className="py-6 text-center text-slate-600 text-xs">
                {isHi
                  ? (isYojanaBox ? 'जल्द ही नई सरकारी योजनाएं यहां जोड़ी जाएंगी' : 'जल्द ही नए अपडेट यहां जोड़े जाएंगे')
                  : 'New updates will be published soon'}
              </div>
            )}
          </div>

          {/* View More Link at Bottom Right (only shown when posts exceed 10) */}
          {hasMorePosts && (
            <div className="text-right pt-3 mt-2 border-t border-slate-100">
              <a
                href={getCategoryPath(sec.categoryType)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  if (onFilterCategory) {
                    e.preventDefault();
                    onFilterCategory(sec.categoryType);
                  }
                }}
                aria-label={
                  isYojanaBox
                    ? (isHi ? 'सभी सरकारी योजनाएं देखें' : 'View All Sarkari Yojana')
                    : (isHi ? `${sec.title} की सभी पोस्ट देखें` : `View more ${sec.title}`)
                }
                className="font-bold text-xs hover:underline cursor-pointer inline-flex items-center gap-0.5"
                style={{ color: '#b91c1c' }}
              >
                <span>{isYojanaBox ? (isHi ? 'सभी योजनाएं देखें..' : 'View All Schemes..') : 'View More..'}</span>
                <span className="sr-only"> ({sec.title})</span>
              </a>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-5">
      {/* Primary Homepage H1 Heading for Semantic SEO Structure */}
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {isHi
            ? 'सरकारी वैकेंसी न्यूज़ — लेटेस्ट जॉब्स, एडमिट कार्ड, रिजल्ट व सरकारी योजनाएं 2026'
            : 'Sarkari Vacancy News — Latest Govt Jobs, Admit Cards, Results & Schemes 2026'}
        </h1>
      </div>

      {/* Post Last Date Filter System (excluding Sarkari Yojana posts) */}
      <LastDateFilterBar
        vacancies={nonSchemeVacancies}
        lang={lang}
        isOpen={isLastDateFilterOpen}
        onClose={() => setIsLastDateFilterOpen(false)}
        filterMode={lastDateFilter}
        onChangeFilterMode={setLastDateFilter}
        beforeDate={lastDateBefore}
        onChangeBeforeDate={setLastDateBefore}
        sortMode={lastDateSort}
        onChangeSortMode={setLastDateSort}
        onReset={resetLastDateFilters}
        filteredCount={lastDateMatched.length}
      />

      {isLastDateFilterActive ? (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="bg-[#15803d] text-white px-4 py-2.5 flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold !text-white m-0">
                {isHi
                  ? 'अंतिम तिथि के अनुसार पोस्ट सूची (Post Last Date Directory)'
                  : 'Filtered Posts by Last Date'}
              </h2>
              <span className="text-xs font-semibold text-emerald-100 tabular-nums shrink-0">
                {lastDateMatched.length} {isHi ? 'पोस्ट' : 'Posts'}
              </span>
            </div>

            {lastDateMatched.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {lastDateMatched.map(({ item, meta }) => {
                  const categoryLabel = getCategoryShortLabel(item.category, lang);
                  const statusLabel = isHi ? meta.statusLabelHi : meta.statusLabelEn;
                  const fullTitle = getFullPostTitle(item, isHi);
                  const compactTitle = getCompactPostTitle(item, isHi);
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-3.5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <a
                          href={`/${encodeURIComponent(item.id)}`}
                          title={fullTitle}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            onSelectVacancy(item);
                          }}
                          className="post-title-link font-semibold leading-snug line-clamp-2 break-words no-underline"
                          style={{
                            fontFamily: "'Mangal', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif",
                            color: '#0066cc',
                            textDecoration: 'none',
                          }}
                        >
                          {compactTitle}
                        </a>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">{categoryLabel}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="text-left sm:text-right">
                          <div className="text-xs font-bold text-slate-900 tabular-nums">
                            {item.category === 'answer_key'
                              ? (isHi ? 'आपत्ति अंतिम तिथि:' : 'Objection Last Date:')
                              : (isHi ? 'अंतिम तिथि:' : 'Last Date:')}{' '}
                            {meta.displayDate}
                          </div>
                          {meta.state !== 'none' && (
                            <div className={`text-[11px] font-bold tabular-nums ${getStatusTextClass(meta.state)}`}>
                              {statusLabel}
                            </div>
                          )}
                        </div>

                        {isAdmin && onDeleteVacancy && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteVacancy(item.id);
                            }}
                            className="p-1.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 transition cursor-pointer"
                            title={isHi ? 'पोस्ट डिलीट करें' : 'Delete Post'}
                            aria-label={isHi ? `${item.titleHi || item.title} पोस्ट डिलीट करें` : `Delete ${item.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-10 px-4 text-center space-y-3">
                <p className="text-sm font-medium text-slate-700">
                  {isHi
                    ? 'चुनी गई अंतिम तिथि सीमा में वर्तमान में कोई पोस्ट उपलब्ध नहीं है।'
                    : 'No posts match the selected last date filter.'}
                </p>
                <button
                  type="button"
                  onClick={resetLastDateFilters}
                  className="px-4 py-2 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white text-xs font-bold transition cursor-pointer"
                >
                  {isHi ? 'सभी पोस्ट देखें (फ़िल्टर रीसेट करें)' : 'Reset Filter & Show All Posts'}
                </button>
              </div>
            )}
          </div>

          {showAds && lastDateMatched.length >= 2 && (
            <div className="w-full my-2 flex justify-center">
              <AdSlotWrapper
                height={140}
                className="max-w-5xl"
                ariaLabel={isHi ? 'विज्ञापन (Advertisement)' : 'Advertisement'}
              >
                <AdSection
                  slot="3785509362"
                  client="ca-pub-3176571184961509"
                  minHeight={100}
                  embedded
                />
              </AdSlotWrapper>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Row 1: Latest Jobs & Results (2-column grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch min-w-0">
            {row1Sections.map(renderSectionBox)}
          </div>

          {/* Center Responsive Google AdSense Ad Unit */}
          {showAds && (
            <div className="w-full my-2 flex justify-center">
              <AdSlotWrapper
                height={140}
                className="max-w-5xl"
                ariaLabel={isHi ? 'विज्ञापन (Advertisement)' : 'Advertisement'}
              >
                <AdSection 
                  slot="3785509362" 
                  client="ca-pub-3176571184961509" 
                  minHeight={100}
                  embedded
                />
              </AdSlotWrapper>
            </div>
          )}

          {/* Row 2: Admit Card & Exam Date (2-column grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch min-w-0">
            {row2Sections.map(renderSectionBox)}
          </div>

          {/* Row 3: Answer Key & Admission (2-column grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch min-w-0">
            {row3Sections.map(renderSectionBox)}
          </div>

          {/* Row 4: Latest News & Sarkari Yojana (2-column grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch min-w-0">
            {row4Sections.map(renderSectionBox)}
          </div>
        </>
      )}
    </div>
  );
};
