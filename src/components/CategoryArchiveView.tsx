'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Trash2,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { VacancyItem, LanguageMode } from '../types';
import { AdSection } from './AdSection';
import { AdSlotWrapper } from './AdSlotWrapper';
import { LastDateFilterBar } from './LastDateFilterBar';
import { useOptionalPortal } from '../context/PortalContext';
import { formatDisplayDate, compareVacanciesNewestFirst } from '../utils/dateUtils';
import { filterVacanciesByCategory, matchesVacancyCategory } from '../utils/categoryFilter';
import { generateCategoryArchiveFaqs } from '../utils/faqSchemaBuilder';
import {
  filterAndSortByLastDate,
  getPostLastDateMeta,
  getTodayIsoIST,
  type LastDateFilterMode,
  type LastDateSortMode,
  type LastDateState,
} from '../utils/lastDateFilter';
import { getCompactPostTitle, getFullPostTitle } from '../utils/titleUtils';

interface CategoryArchiveViewProps {
  categoryKey: string;
  categoryTitle: string;
  categoryTitleHi: string;
  vacancies: VacancyItem[];
  allVacancies: VacancyItem[];
  lang: LanguageMode;
  onSelectVacancy: (item: VacancyItem) => void;
  onClearCategory: () => void;
  onSelectCategory: (catKey: string) => void;
  isAdmin?: boolean;
  onDeleteVacancy?: (id: string) => void;
}

const ALL_CATEGORY_DEFINITIONS = [
  { key: 'latest_job', title: 'Latest Jobs', titleHi: 'सरकारी भर्तियां' },
  { key: 'admit_card', title: 'Admit Card', titleHi: 'प्रवेश पत्र' },
  { key: 'result', title: 'Results', titleHi: 'रिजल्ट' },
  { key: 'exam_date', title: 'Exam Date', titleHi: 'परीक्षा तिथि' },
  { key: 'news', title: 'Latest News', titleHi: 'लेटेस्ट न्यूज़' },
  { key: 'scheme', title: 'Sarkari Yojana', titleHi: 'सरकारी योजनाएं' },
  { key: 'answer_key', title: 'Answer Key', titleHi: 'उत्तर कुंजी' },
  { key: 'syllabus', title: 'Syllabus', titleHi: 'सिलेबस' },
] as const;

export const CategoryArchiveView: React.FC<CategoryArchiveViewProps> = ({
  categoryKey,
  categoryTitle,
  categoryTitleHi,
  vacancies,
  allVacancies,
  lang,
  onSelectVacancy,
  onClearCategory,
  onSelectCategory,
  isAdmin = false,
  onDeleteVacancy,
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

  const isSchemeArchive = categoryKey === 'scheme';

  const isLastDateFilterActive =
    !isSchemeArchive &&
    (lastDateFilter !== 'all' || lastDateBefore !== '' || lastDateSort !== 'newest');

  const strictCategoryVacancies = useMemo(
    () => vacancies.filter((item) => matchesVacancyCategory(item, categoryKey)),
    [vacancies, categoryKey]
  );

  const todayIso = useMemo(() => getTodayIsoIST(), []);

  const filteredCategoryEntries = useMemo(() => {
    if (isSchemeArchive) {
      return strictCategoryVacancies.map((item) => ({
        item,
        meta: getPostLastDateMeta(item, todayIso),
      }));
    }
    return filterAndSortByLastDate(strictCategoryVacancies, {
      filterMode: lastDateFilter,
      beforeDate: lastDateBefore,
      sortMode: lastDateSort,
      todayIso,
    });
  }, [isSchemeArchive, strictCategoryVacancies, lastDateFilter, lastDateBefore, lastDateSort, todayIso]);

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

  // Only list categories that currently have published posts so users & crawlers never hit empty archives
  const activeSections = ALL_CATEGORY_DEFINITIONS.filter(
    (sec) => sec.key === categoryKey || filterVacanciesByCategory(allVacancies, sec.key).length > 0
  );

  const recentPosts = [...allVacancies]
    .sort(compareVacanciesNewestFirst)
    .slice(0, 10);

  return (
    <div className="w-full space-y-6">
      {/* Category Archive Header Card */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 headlight">
            {isHi ? categoryTitleHi : categoryTitle}
          </h1>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            {categoryKey === 'scheme'
              ? (isHi
                  ? 'उत्तर प्रदेश, राजस्थान एवं केंद्र सरकार की सभी जनकल्याणकारी योजनाओं, छात्रवृत्ति, लोन सब्सिडी, पात्रता शर्तें, आवश्यक दस्तावेज व ऑनलाइन आवेदन की संपूर्ण जानकारी।'
                  : 'Complete details of Uttar Pradesh, Rajasthan & Central Government welfare schemes, scholarships, subsidies, eligibility, documents, and online apply portals.')
              : categoryKey === 'answer_key'
              ? (isHi
                  ? 'राज्य एवं केंद्रीय भर्ती परीक्षाओं की आधिकारिक उत्तर कुंजी (Answer Key PDF), मास्टर प्रश्न-पत्र, ऑनलाइन आपत्ति तिथियां, शुल्क एवं आधिकारिक पोर्टल लिंक्स।'
                  : 'Official Answer Keys, Master Question Papers, online objection schedules, fees, and direct portal links for State & Central Govt examinations.')
              : (isHi
                  ? `${categoryTitleHi} से संबंधित सभी सत्यापित सूचनाएं, पात्रता विवरण, महत्वपूर्ण तिथियां एवं आधिकारिक पोर्टल लिंक्स।`
                  : `All verified notifications, eligibility summaries, important dates, and official portal links under ${categoryTitle}.`)}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-center flex-wrap shrink-0">
          <button
            type="button"
            onClick={onClearCategory}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isHi ? 'सभी अपडेट्स देखें' : 'View All Updates'}</span>
          </button>
        </div>
      </div>

      {/* 2-Column Desktop Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Posts Archive List */}
        <div className="lg:col-span-8 space-y-4">
          {!isSchemeArchive && strictCategoryVacancies.length > 0 && (
            <LastDateFilterBar
              vacancies={strictCategoryVacancies}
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
              filteredCount={filteredCategoryEntries.length}
            />
          )}

          {filteredCategoryEntries.length > 0 ? (
            <div className="space-y-4">
              {filteredCategoryEntries.map(({ item, meta }) => {
                const title = getFullPostTitle(item, isHi);
                const compactTitle = getCompactPostTitle(item, isHi);
                const fallbackDate =
                  item.importantDates?.examDate ||
                  item.importantDates?.admitCardDate ||
                  item.importantDates?.resultDate ||
                  formatDisplayDate(item.updatedAt || item.createdAt);

                return (
                  <article
                    key={item.id}
                    className="inside-article job-archive-card bg-white p-3.5 sm:p-5 border border-slate-200 shadow-xs rounded-md hover:border-slate-300 transition-all min-w-0 max-w-full overflow-hidden"
                  >
                    <header className="entry-header space-y-2">
                      {isAdmin && (
                        <div className="mb-2 p-2 bg-amber-50 border border-amber-200 rounded flex items-center justify-between text-xs">
                          <span className="font-bold text-amber-900 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                            <span>एडमिन कंट्रोल्स</span>
                          </span>
                          <div className="flex items-center gap-2">
                            {onDeleteVacancy && (
                              <button
                                type="button"
                                onClick={() => onDeleteVacancy(item.id)}
                                className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded flex items-center gap-1 transition cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                <span>डिलीट करें</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      <h2 className="entry-title leading-snug">
                        <a
                          href={`/${encodeURIComponent(item.id)}`}
                          title={title}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            onSelectVacancy(item);
                          }}
                          className="post-title-link transition cursor-pointer line-clamp-2 no-underline"
                          style={{ color: '#0066cc', textDecoration: 'none' }}
                        >
                          {compactTitle}
                        </a>
                      </h2>

                      {(meta.state !== 'none' || fallbackDate) && (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold text-slate-500 pt-0.5">
                          {meta.state !== 'none' ? (
                            <span className="tabular-nums text-slate-700">
                              {item.category === 'answer_key'
                                ? (isHi ? 'आपत्ति अंतिम तिथि:' : 'Objection Last Date:')
                                : (isHi ? 'अंतिम तिथि:' : 'Last Date:')}{' '}
                              {meta.displayDate}{' '}
                              <span className={getStatusTextClass(meta.state)}>
                                ({isHi ? meta.statusLabelHi : meta.statusLabelEn})
                              </span>
                            </span>
                          ) : (
                            <span className="tabular-nums">
                              {isHi ? 'अपडेट/तिथि:' : 'Date:'} {fallbackDate}
                            </span>
                          )}
                        </div>
                      )}
                    </header>
                  </article>
                );
              })}
            </div>
          ) : isLastDateFilterActive && strictCategoryVacancies.length > 0 ? (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {isHi
                  ? 'चुनी गई अंतिम तिथि सीमा में इस श्रेणी की कोई पोस्ट नहीं मिली।'
                  : 'No posts in this category match the selected last date filter.'}
              </p>
              <button
                type="button"
                onClick={resetLastDateFilters}
                className="px-4 py-2 rounded-lg bg-[#15803d] text-white text-xs font-bold hover:bg-[#166534] transition cursor-pointer"
              >
                {isHi ? 'अंतिम तिथि फ़िल्टर रीसेट करें' : 'Reset Last Date Filter'}
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {isHi ? 'इस श्रेणी में वर्तमान में कोई पोस्ट उपलब्ध नहीं है।' : 'No posts found in this category.'}
              </p>
              <button
                type="button"
                onClick={onClearCategory}
                className="px-4 py-2 rounded-lg bg-[#15803d] text-white text-xs font-bold hover:bg-[#166534] transition cursor-pointer"
              >
                {isHi ? 'सभी सरकारी भर्तियां एवं परिणाम देखें' : 'View All Vacancies & Updates'}
              </button>
            </div>
          )}

          {/* Only serve ads when meaningful publisher content exists (never on empty/thin archives) */}
          {filteredCategoryEntries.length >= 2 && (
            <div className="pt-2">
              <AdSlotWrapper
                height={130}
                ariaLabel={isHi ? 'विज्ञापन (Advertisement)' : 'Advertisement'}
              >
                <AdSection slot="3785509362" minHeight={90} embedded />
              </AdSlotWrapper>
            </div>
          )}

          {/* Visible Category Editorial FAQs aligned with FAQPage JSON-LD */}
          {strictCategoryVacancies.length > 0 && (() => {
            const catFaqs = generateCategoryArchiveFaqs(categoryKey, allVacancies, lang);
            if (catFaqs.length === 0) return null;
            return (
              <section className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#15803d] shrink-0" aria-hidden="true" />
                  <span>
                    {isHi
                      ? `${categoryTitleHi} — महत्वपूर्ण प्रश्न एवं उत्तर (FAQs)`
                      : `${categoryTitle} — Frequently Asked Questions`}
                  </span>
                </h2>
                <div className="divide-y divide-slate-100">
                  {catFaqs.map((faq, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                        {idx + 1}. {isHi ? faq.qHi || faq.q : faq.q || faq.qHi}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {isHi ? faq.aHi || faq.a : faq.a || faq.aHi}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}
        </div>

        {/* Right Column: Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          {/* 1. Active Category Sections Filter */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2 mb-3 headlight">
              {isHi ? 'मुख्य सेक्शंस' : 'Important Sections'}
            </h3>
            <div className="space-y-1.5">
              {activeSections.map((sec) => {
                const isCurrent = categoryKey === sec.key;
                return (
                  <a
                    key={sec.key}
                    href={`/?category=${encodeURIComponent(sec.key)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onSelectCategory(sec.key);
                    }}
                    className={`no-link-color w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      isCurrent
                        ? 'bg-[#15803d] !text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#15803d]'
                    }`}
                  >
                    <span>{isHi ? sec.titleHi : sec.title}</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* 2. Recent Posts Widget */}
          <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-xs">
            <h3
              className="text-xs font-extrabold uppercase tracking-wider text-[#0056b3] border-b border-blue-200 pb-2 mb-3 flex items-center gap-1.5"
              style={{ color: '#0056b3' }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#0056b3] inline-block shrink-0" aria-hidden="true" />
              <span className="text-[#0056b3]">{isHi ? 'हाल ही की पोस्ट (Recent Posts)' : 'Recent Posts'}</span>
            </h3>
            <ul className="divide-y divide-blue-50">
              {recentPosts.map((post) => {
                const fullTitle = getFullPostTitle(post, isHi);
                const compactTitle = getCompactPostTitle(post, isHi);
                return (
                <li key={post.id} className="py-2.5 first:pt-0 last:pb-0">
                  <a
                    href={`/${encodeURIComponent(post.id)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onSelectVacancy(post);
                    }}
                    className="text-left text-xs font-bold text-[#0056b3] hover:text-blue-900 hover:underline transition line-clamp-2 cursor-pointer leading-snug group"
                    style={{ color: '#0056b3' }}
                    title={fullTitle}
                  >
                    <span className="text-[#0056b3] group-hover:text-blue-900 group-hover:underline">
                      {compactTitle}
                    </span>
                  </a>
                  <span className="text-[10px] text-blue-700/80 mt-1 block font-medium">
                    {formatDisplayDate(post.updatedAt || post.importantDates?.notificationDate || post.createdAt)}
                  </span>
                </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
