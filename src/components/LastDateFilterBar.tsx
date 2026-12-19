'use client';

import React, { useMemo } from 'react';
import { ArrowUpDown, RotateCcw, X } from 'lucide-react';
import type { LanguageMode, VacancyItem } from '../types';
import {
  getLastDateBucketCounts,
  getTodayIsoIST,
  type LastDateFilterMode,
  type LastDateSortMode,
} from '../utils/lastDateFilter';

interface LastDateFilterBarProps {
  vacancies: VacancyItem[];
  lang: LanguageMode;
  isOpen?: boolean;
  onClose?: () => void;
  filterMode: LastDateFilterMode;
  onChangeFilterMode: (mode: LastDateFilterMode) => void;
  beforeDate: string;
  onChangeBeforeDate: (isoDate: string) => void;
  sortMode: LastDateSortMode;
  onChangeSortMode: (sort: LastDateSortMode) => void;
  onReset: () => void;
  filteredCount: number;
}

export const LastDateFilterBar: React.FC<LastDateFilterBarProps> = ({
  vacancies,
  lang,
  isOpen = false,
  onClose,
  filterMode,
  onChangeFilterMode,
  beforeDate,
  onChangeBeforeDate,
  sortMode,
  onChangeSortMode,
  onReset,
  filteredCount,
}) => {
  const isHi = lang === 'hi';
  const todayIso = useMemo(() => getTodayIsoIST(), []);
  const counts = useMemo(
    () => getLastDateBucketCounts(vacancies, todayIso),
    [vacancies, todayIso]
  );

  const hasActiveFilter =
    filterMode !== 'all' || beforeDate !== '' || sortMode !== 'newest';
  const showPanel = isOpen || hasActiveFilter;

  const filterTabs: Array<{
    key: LastDateFilterMode;
    label: string;
    count: number;
  }> = [
    { key: 'all', label: isHi ? 'सभी पोस्ट' : 'All Posts', count: counts.all },
    { key: 'open', label: isHi ? 'आवेदन खुले हैं' : 'Open Now', count: counts.open },
    { key: 'closing_soon', label: isHi ? '10 दिन में अंतिम तिथि' : 'Closing in 10d', count: counts.closing_soon },
    { key: 'this_month', label: isHi ? 'इस माह अंतिम तिथि' : 'This Month', count: counts.this_month },
    { key: 'closed', label: isHi ? 'अंतिम तिथि समाप्त' : 'Closed', count: counts.closed },
  ];

  if (!showPanel) {
    return null;
  }

  return (
    <section
      aria-label={isHi ? 'अंतिम तिथि फ़िल्टर' : 'Last Date Filter'}
      className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 shadow-xs space-y-3"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Left: Segmented Filter Tabs */}
        <div
          role="tablist"
          aria-label={isHi ? 'अंतिम तिथि स्थिति' : 'Deadline status'}
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full"
        >
          {filterTabs.map((tab) => {
            const isActive = filterMode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeFilterMode(tab.key)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#15803d] text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-white/70'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums text-[11px] font-bold ${
                    isActive ? 'text-emerald-100' : 'text-slate-500'
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Exact Before-Date Picker, Sort Order, Reset & Hide */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="flex items-center gap-1.5 text-xs text-slate-700 font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 min-h-[36px]">
            <span className="whitespace-nowrap shrink-0 text-slate-600">
              {isHi ? 'तिथि तक:' : 'Up to:'}
            </span>
            <input
              type="date"
              value={beforeDate}
              onChange={(e) => onChangeBeforeDate(e.target.value)}
              aria-label={isHi ? 'चुनी हुई अंतिम तिथि तक की पोस्ट देखें' : 'Filter posts closing on or before date'}
              className="bg-transparent text-xs font-semibold text-slate-900 tabular-nums focus:outline-none cursor-pointer"
            />
          </label>

          <label className="flex items-center gap-1.5 text-xs text-slate-700 font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 min-h-[36px]">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <select
              value={sortMode}
              onChange={(e) => onChangeSortMode(e.target.value as LastDateSortMode)}
              aria-label={isHi ? 'पोस्ट क्रम चुनें' : 'Sort posts by last date'}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1"
            >
              <option value="newest">{isHi ? 'नवीनतम अपडेट पहले' : 'Newest Updates First'}</option>
              <option value="last_date_asc">{isHi ? 'नजदीकी अंतिम तिथि पहले' : 'Soonest Last Date First'}</option>
              <option value="last_date_desc">{isHi ? 'अधिकतम अंतिम तिथि पहले' : 'Latest Last Date First'}</option>
            </select>
          </label>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isHi ? 'रीसेट' : 'Reset'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (hasActiveFilter) onReset();
              onClose?.();
            }}
            aria-label={isHi ? 'फ़िल्टर छुपाएं' : 'Hide filter'}
            className="p-2 min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {hasActiveFilter && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="tabular-nums font-medium">
            {isHi ? (
              <>
                परिणाम: <strong className="text-slate-900">{filteredCount}</strong> पोस्ट मिलीं
                {beforeDate ? ` · अंतिम तिथि ${beforeDate.split('-').reverse().join('/')} तक` : ''}
              </>
            ) : (
              <>
                Showing <strong className="text-slate-900">{filteredCount}</strong> matching posts
                {beforeDate ? ` · Closing up to ${beforeDate.split('-').reverse().join('/')}` : ''}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
