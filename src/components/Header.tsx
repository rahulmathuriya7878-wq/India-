'use client';

import React from 'react';
import Link from 'next/link';
import {
  X,
  Menu,
  Briefcase,
  Ticket,
  Award,
  Megaphone,
  Landmark,
  MessageCircle,
  Image as ImageIcon,
  Bell,
  Calendar,
} from 'lucide-react';
import { useOptionalPortal } from '../context/PortalContext';
import { LanguageMode, VacancyItem } from '../types';
import { compareVacanciesNewestFirst } from '../utils/dateUtils';

interface HeaderProps {
  lang?: LanguageMode;
  onGoHome?: () => void;
  latestVacancies?: VacancyItem[];
  onSelectVacancy?: (item: VacancyItem) => void;
  onSelectCategory?: (category: string) => void;
  selectedCategory?: string;
}

export const Header: React.FC<HeaderProps> = ({
  lang: langProp,
  onGoHome: onGoHomeProp,
  latestVacancies: latestVacanciesProp,
  onSelectVacancy: onSelectVacancyProp,
  onSelectCategory: onSelectCategoryProp,
  selectedCategory: selectedCategoryProp,
}) => {
  const portal = useOptionalPortal();
  const lang = langProp ?? portal?.lang ?? 'hi';
  const onGoHome = onGoHomeProp ?? portal?.handleGoHome;
  const latestVacancies = latestVacanciesProp ?? portal?.vacancies ?? [];
  const onSelectVacancy = onSelectVacancyProp ?? portal?.handleSelectVacancy;
  const onSelectCategory = onSelectCategoryProp ?? portal?.handleSelectCategory;
  const selectedCategory = selectedCategoryProp ?? portal?.selectedCategory ?? 'ALL';
  const isHi = lang === 'hi';

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Sort vacancies by newest added/updated date (memoized to avoid re-sorting on every render)
  const tickerItems = React.useMemo(
    () => [...latestVacancies].sort(compareVacanciesNewestFirst).slice(0, 8),
    [latestVacancies]
  );

  // Key important sections of the portal - strictly limited to the 5 requested sections
  const importantSections = [
    {
      key: 'news',
      title: 'Latest News',
      titleHi: 'लेटेस्ट न्यूज़ (Latest News)',
      shortTitle: 'Latest News',
      icon: Megaphone,
      type: 'category' as const,
    },
    {
      key: 'latest_job',
      title: 'Latest Job',
      titleHi: 'सरकारी नौकरी (Latest Job)',
      shortTitle: 'Latest Job',
      icon: Briefcase,
      type: 'category' as const,
    },
    {
      key: 'result',
      title: 'Result',
      titleHi: 'रिजल्ट (Result)',
      shortTitle: 'Result',
      icon: Award,
      type: 'category' as const,
    },
    {
      key: 'admit_card',
      title: 'Admit Card',
      titleHi: 'एडमिट कार्ड (Admit Card)',
      shortTitle: 'Admit Card',
      icon: Ticket,
      type: 'category' as const,
    },
    {
      key: 'scheme',
      title: 'Sarkari Yojana',
      titleHi: 'सरकारी योजना (Sarkari Yojana)',
      shortTitle: 'Sarkari Yojana',
      icon: Landmark,
      type: 'category' as const,
    },
  ];

  const handleSectionClick = (sec: typeof importantSections[0]) => {
    if (onSelectCategory) {
      onSelectCategory(sec.key);
    }
    if (mobileMenuOpen) setMobileMenuOpen(false);
  };

  const isDateFilterActive = Boolean(
    portal?.isLastDateFilterOpen ||
      (portal?.lastDateFilter && portal.lastDateFilter !== 'all') ||
      portal?.lastDateBefore ||
      (portal?.lastDateSort && portal.lastDateSort !== 'newest')
  );

  const handleLastDateFilterClick = () => {
    portal?.toggleLastDateFilterFromMenu();
    if (mobileMenuOpen) setMobileMenuOpen(false);
  };

  return (
    <header className="w-full bg-white shadow-xs border-b border-slate-200 text-base">
      {/* Top Scrolling Ticker Bar for Latest Added Posts */}
      <div className="bg-slate-50 text-slate-700 text-[11px] sm:text-xs font-medium py-1.5 px-3 border-b border-slate-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Marquee Ticker with latest added posts */}
          <div className="overflow-hidden whitespace-nowrap flex-1 relative group">
            <div className="animate-marquee inline-flex items-center gap-6" style={{ animationDuration: '200s', animation: 'marquee 200s linear infinite' }}>
              {tickerItems.length > 0 ? (
                <>
                  <div className="inline-flex items-center gap-6">
                    {tickerItems.map((item) => (
                      <a
                        key={item.id}
                        href={`/${encodeURIComponent(item.id)}`}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          if (onSelectVacancy) {
                            e.preventDefault();
                            onSelectVacancy(item);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 hover:text-[#15803d] transition text-[11px] sm:text-xs font-medium cursor-pointer group/item text-left"
                        title={isHi ? item.titleHi : item.title}
                      >
                        <span className="text-[10px] bg-white text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded font-bold uppercase tracking-wide shrink-0">
                          {item.organization || (isHi ? 'भर्ती' : 'Job')}
                        </span>
                        <span className="group-hover/item:underline underline-offset-2 text-slate-800 font-semibold">
                          {isHi ? (item.titleHi || item.title) : item.title}
                        </span>
                        {typeof item.totalPosts === 'number' && item.totalPosts > 0 && (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded-full shrink-0">
                            {item.totalPosts} {isHi ? 'पद' : 'Posts'}
                          </span>
                        )}
                        <span aria-hidden="true" className="text-slate-400 font-mono select-none mx-1.5">•</span>
                      </a>
                    ))}
                  </div>
                  <div className="inline-flex items-center gap-6" aria-hidden="true">
                    {tickerItems.map((item) => (
                      <a
                        key={`${item.id}-dup`}
                        href={`/${encodeURIComponent(item.id)}`}
                        tabIndex={-1}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          if (onSelectVacancy) {
                            e.preventDefault();
                            onSelectVacancy(item);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 hover:text-[#15803d] transition text-[11px] sm:text-xs font-medium cursor-pointer group/item text-left"
                        title={isHi ? item.titleHi : item.title}
                      >
                        <span className="text-[10px] bg-white text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded font-bold uppercase tracking-wide shrink-0">
                          {item.organization || (isHi ? 'भर्ती' : 'Job')}
                        </span>
                        <span className="group-hover/item:underline underline-offset-2 text-slate-800 font-semibold">
                          {isHi ? (item.titleHi || item.title) : item.title}
                        </span>
                        {typeof item.totalPosts === 'number' && item.totalPosts > 0 && (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded-full shrink-0">
                            {item.totalPosts} {isHi ? 'पद' : 'Posts'}
                          </span>
                        )}
                        <span aria-hidden="true" className="text-slate-400 font-mono select-none mx-1.5">•</span>
                      </a>
                    ))}
                  </div>
                </>
              ) : (
                <span className="text-xs text-slate-600">
                  {isHi ? 'नई सरकारी भर्ती एवं परिणाम सूचनाएं यहां प्रदर्शित होंगी' : 'New job announcements will scroll here'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Branding & Navigation Header */}
      <div className="bg-white text-slate-900 border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3">
          <div className="flex items-center justify-between gap-2.5 sm:gap-4">
            {/* Left Side: Logo & Identity */}
            <a
              href="/"
              onClick={(e) => {
                if (onGoHome) {
                  e.preventDefault();
                  onGoHome();
                }
              }}
              className="no-link-color flex items-center gap-2.5 sm:gap-3 cursor-pointer hover:opacity-90 transition no-underline min-w-0 flex-1"
              title="Sarkari Vacancy News (sarkarivacancynews.com)"
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-[#15803d] flex items-center justify-center text-white font-extrabold shadow-xs shrink-0" aria-hidden="true">
                <div className="text-center leading-none">
                  <span className="text-[9px] block font-mono text-white font-bold">SVN</span>
                  <span className="text-[11px] sm:text-xs font-black tracking-tight text-white">NEWS</span>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center">
                  <span className="text-[16px] sm:text-xl font-black tracking-tight text-slate-900 leading-tight">
                    Sarkari <span className="text-[#15803d]">Vacancy News</span>
                  </span>
                </div>
                <p className="text-[10.5px] sm:text-xs text-slate-600 font-medium leading-tight mt-0.5">
                  {isHi
                    ? 'सरकारी नौकरी, रिजल्ट, एडमिट कार्ड व योजना पोर्टल'
                    : 'Govt Jobs, Results, Admit Cards & Schemes'}
                </p>
              </div>
            </a>

            {/* Right Side: Alert Bell Button + Mobile Menu Button */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => portal?.setIsAlertSheetOpen(true)}
                className="relative inline-flex items-center justify-center gap-1.5 h-9 px-2.5 md:px-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 active:scale-95 font-bold text-xs transition cursor-pointer shrink-0"
                aria-label={isHi ? 'जॉब अलर्ट नोटिफिकेशन' : 'Job Alert Notifications'}
                title={
                  portal?.isAlertSubscribed
                    ? (isHi ? 'अलर्ट सक्रिय हैं — लेटेस्ट अपडेट देखें' : 'Subscribed to Alerts')
                    : (isHi ? 'जॉब अलर्ट चालू करें' : 'Subscribe to Job Alerts')
                }
              >
                <Bell className="w-4 h-4 text-slate-800" aria-hidden="true" />
                <span className="hidden md:inline">
                  {portal?.isAlertSubscribed ? (isHi ? 'अलर्ट चालू' : 'Alerts On') : (isHi ? 'अलर्ट पाएं' : 'Alerts')}
                </span>
                {!portal?.isAlertSubscribed && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 md:static md:w-2 md:h-2 w-2 h-2 rounded-full ring-2 ring-white md:ring-0 bg-emerald-500 animate-pulse"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(!mobileMenuOpen);
                }}
                className="md:hidden inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 active:scale-95 font-bold text-xs transition cursor-pointer shrink-0"
                aria-label="Toggle Menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X className="w-4 h-4 text-slate-800" aria-hidden="true" />
                ) : (
                  <Menu className="w-4 h-4 text-slate-800" aria-hidden="true" />
                )}
                <span>Menu</span>
              </button>
            </div>
          </div>

          {/* Mobile Navigation Dropdown Drawer with all Important Sections - Clean White Background */}
          {mobileMenuOpen && (
            <nav aria-label="Mobile Navigation" className="md:hidden mt-3 pt-3 border-t border-slate-200 flex flex-col gap-1.5 text-xs font-bold text-slate-800 animate-fadeIn bg-white p-3 rounded-xl shadow-lg border border-slate-200 max-h-[75vh] overflow-y-auto">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 px-2 py-1">
                {isHi ? 'वेबसाइट के मुख्य सेक्शंस' : 'Important Website Sections'}
              </div>

              {importantSections.map((sec) => {
                const isActive = selectedCategory === sec.key;
                const Icon = sec.icon;
                return (
                  <a
                    key={sec.key}
                    href={`/?category=${encodeURIComponent(sec.key)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSectionClick(sec);
                    }}
                    className={`no-link-color text-left px-3 py-2 rounded-lg transition flex items-center justify-between cursor-pointer ${
                      isActive 
                        ? 'bg-[#15803d] !text-white font-extrabold shadow-xs' 
                        : 'hover:bg-slate-100 text-slate-800 font-semibold'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#15803d]'}`} />
                      <span className="text-xs font-bold">{isHi ? sec.titleHi : sec.title}</span>
                    </div>
                  </a>
                );
              })}

              <Link
                href="/photo-signature-resize-tool"
                onClick={() => setMobileMenuOpen(false)}
                className="no-link-color text-left px-3 py-2 rounded-lg transition flex items-center justify-between cursor-pointer hover:bg-slate-100 text-slate-800 font-semibold"
              >
                <div className="flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 shrink-0 text-[#15803d]" aria-hidden="true" />
                  <span className="text-xs font-bold">{isHi ? 'फोटो व सिग्नेचर टूल (Photo Resize Tool)' : 'Photo & Signature Resize Tool'}</span>
                </div>
              </Link>

              <button
                type="button"
                onClick={handleLastDateFilterClick}
                aria-expanded={Boolean(portal?.isLastDateFilterOpen)}
                className={`text-left px-3 py-2 rounded-lg transition flex items-center justify-between cursor-pointer ${
                  isDateFilterActive
                    ? 'bg-[#15803d] text-white font-extrabold shadow-xs'
                    : 'hover:bg-slate-100 text-slate-800 font-semibold'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Calendar className={`w-4 h-4 shrink-0 ${isDateFilterActive ? 'text-white' : 'text-[#15803d]'}`} aria-hidden="true" />
                  <span className="text-xs font-bold">{isHi ? 'तिथि फ़िल्टर' : 'Date Filter'}</span>
                </div>
              </button>

              {/* Official WhatsApp Channel Link in Mobile Menu */}
              <a
                href="https://whatsapp.com/channel/0029VbEOVh74dTnTUUmjcS0j"
                target="_blank"
                rel="noopener noreferrer"
                className="no-link-color mt-2 px-3 py-2.5 rounded-lg bg-[#15803d] hover:bg-[#166534] !text-white font-extrabold text-xs flex items-center justify-between transition shadow-xs cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>{isHi ? 'WhatsApp चैनल जॉइन करें' : 'Join WhatsApp Channel'}</span>
                </div>
                <span className="text-[10px] bg-white text-emerald-800 px-1.5 py-0.5 rounded font-black">
                  FREE
                </span>
              </a>
            </nav>
          )}
        </div>
      </div>

      {/* Dedicated Full-Width "Important Website Sections" Navigation Bar - Clean White Theme */}
      <nav 
        aria-label="Important Website Sections"
        className="hidden md:block w-full bg-white border-b border-slate-200 select-none shadow-xs text-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-start gap-2 overflow-x-auto py-2 scrollbar-none">
            {importantSections.map((sec) => {
              const isActive = selectedCategory === sec.key;
              const Icon = sec.icon;

              let buttonClasses = 'no-link-color px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ';

              if (isActive) {
                buttonClasses += 'bg-[#15803d] !text-white font-extrabold shadow-xs ';
              } else {
                buttonClasses += 'text-slate-700 hover:text-slate-900 hover:bg-slate-100 active:scale-95 ';
              }

              return (
                <a
                  key={sec.key}
                  href={`/?category=${encodeURIComponent(sec.key)}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    handleSectionClick(sec);
                  }}
                  className={buttonClasses}
                  style={{
                    fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif"
                  }}
                  title={isHi ? sec.titleHi : sec.title}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#15803d]'}`} />
                  <span className="text-xs font-bold whitespace-nowrap">
                    {sec.shortTitle}
                  </span>
                </a>
              );
            })}
            <Link
              href="/photo-signature-resize-tool"
              className="no-link-color px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer text-slate-700 hover:text-slate-900 hover:bg-slate-100 active:scale-95"
              style={{
                fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif"
              }}
              title={isHi ? 'फोटो और सिग्नेचर रीसाइज़ टूल' : 'Photo & Signature Resize Tool'}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#15803d]" aria-hidden="true" />
              <span className="text-xs font-bold whitespace-nowrap">Photo Resize Tool</span>
            </Link>
            <button
              type="button"
              onClick={handleLastDateFilterClick}
              aria-expanded={Boolean(portal?.isLastDateFilterOpen)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                isDateFilterActive
                  ? 'bg-[#15803d] text-white font-extrabold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100 active:scale-95'
              }`}
              style={{
                fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif"
              }}
              title={isHi ? 'अंतिम तिथि के अनुसार पोस्ट फ़िल्टर करें' : 'Filter posts by Last Date'}
            >
              <Calendar className={`w-3.5 h-3.5 ${isDateFilterActive ? 'text-white' : 'text-[#15803d]'}`} aria-hidden="true" />
              <span className="text-xs font-bold whitespace-nowrap">
                {isHi ? 'तिथि फ़िल्टर' : 'Date Filter'}
              </span>
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
