'use client';

import React, { useEffect, useMemo } from 'react';
import { BellRing } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { compareVacanciesNewestFirst } from '../utils/dateUtils';

export const ALERT_SUBSCRIBED_STORAGE_KEY = 'svn_alert_subscribed_v1';
export const ALERT_DISMISSED_AT_STORAGE_KEY = 'svn_alert_dismissed_at_v1';
const ALERT_DISMISSED_ALERTS_STORAGE_KEY = 'svn_alert_dismissed_alerts_v1';
const ALERT_PAGE_COOLDOWNS_STORAGE_KEY = 'svn_alert_page_cooldowns_v1';
const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000;

const POST_OPEN_ALERT_DELAY_MS = 40 * 1000;
const SUBSCRIBED_COOKIE_NAME = 'svn_alert_subscribed_v1';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
  } catch {
    return null;
  }
}

function writeSubscribedCookie(value: 'true' | 'false'): void {
  if (typeof document === 'undefined') return;
  try {
    const maxAge = 365 * 24 * 60 * 60;
    document.cookie = `${SUBSCRIBED_COOKIE_NAME}=${value}; path=/; max-age=${maxAge}; SameSite=Lax`;
  } catch {
    // Ignore cookie errors in restricted contexts
  }
}

function readIsSubscribed(): boolean {
  try {
    const stored = localStorage.getItem(ALERT_SUBSCRIBED_STORAGE_KEY);
    if (stored === 'false') return false;
    if (stored === 'true') return true;
  } catch {
    // Ignore storage errors
  }

  const cookieVal = readCookie(SUBSCRIBED_COOKIE_NAME);
  if (cookieVal === 'false') return false;
  if (cookieVal === 'true') return true;

  try {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      return true;
    }
  } catch {
    // Ignore Notification API errors
  }

  return false;
}

function readDismissedAlertIds(): string[] {
  try {
    const raw = localStorage.getItem(ALERT_DISMISSED_ALERTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readPageCooldowns(): Record<string, number> {
  try {
    const raw = localStorage.getItem(ALERT_PAGE_COOLDOWNS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, number>;
  } catch {
    return {};
  }
}

export const AlertSubscriptionSheet: React.FC = () => {
  const {
    lang,
    vacancies,
    selectedVacancy,
    isAlertSheetOpen,
    setIsAlertSheetOpen,
    isAlertSubscribed,
    setIsAlertSubscribed,
    handleSelectVacancy,
    showToast,
  } = usePortal();

  const isHi = lang === 'hi';
  const selectedVacancyId = selectedVacancy?.id ?? null;
  const [dismissedAlertIds, setDismissedAlertIds] = React.useState<string[]>([]);

  const sortedAlerts = useMemo(
    () => [...vacancies].sort(compareVacanciesNewestFirst),
    [vacancies]
  );

  const latestAlert = useMemo(() => {
    if (sortedAlerts.length === 0) return null;
    const dismissedSet = new Set(dismissedAlertIds);
    const freshOther = sortedAlerts.find(
      (v) => v.id !== selectedVacancyId && !dismissedSet.has(v.id)
    );
    if (freshOther) return freshOther;

    const freshAny = sortedAlerts.find((v) => !dismissedSet.has(v.id));
    if (freshAny) return freshAny;

    const lastDismissedId = dismissedAlertIds[dismissedAlertIds.length - 1];
    return (
      sortedAlerts.find((v) => v.id !== selectedVacancyId && v.id !== lastDismissedId) ||
      sortedAlerts.find((v) => v.id !== lastDismissedId) ||
      sortedAlerts[0]
    );
  }, [sortedAlerts, dismissedAlertIds, selectedVacancyId]);

  // Hydrate subscription status and previously dismissed alert post IDs on mount
  useEffect(() => {
    try {
      const savedSub = readIsSubscribed();
      setIsAlertSubscribed(savedSub);
      setDismissedAlertIds(readDismissedAlertIds());
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [setIsAlertSubscribed]);

  // Auto-prompt 40 seconds after a post is opened (never shown automatically to subscribed users)
  useEffect(() => {
    if (!selectedVacancyId || isAlertSubscribed || readIsSubscribed()) return;

    let promptTimer: number | null = null;
    try {
      if (readIsSubscribed()) return;

      const globalDismissedRaw = localStorage.getItem(ALERT_DISMISSED_AT_STORAGE_KEY);
      const globalDismissedAt = globalDismissedRaw ? Number(globalDismissedRaw) : 0;
      const hasGlobalCooldown =
        Number.isFinite(globalDismissedAt) && Date.now() - globalDismissedAt < DISMISS_COOLDOWN_MS;

      const pageCooldowns = readPageCooldowns();
      const postDismissedAt = pageCooldowns[selectedVacancyId] || 0;
      const isPostInCooldown =
        Number.isFinite(postDismissedAt) && Date.now() - postDismissedAt < DISMISS_COOLDOWN_MS;

      const permissionBlocked =
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'denied';

      if (!hasGlobalCooldown && !isPostInCooldown && !permissionBlocked) {
        promptTimer = window.setTimeout(() => {
          try {
            const latestSub = readIsSubscribed();
            if (latestSub) {
              setIsAlertSubscribed(true);
              return;
            }
            const latestGlobalRaw = localStorage.getItem(ALERT_DISMISSED_AT_STORAGE_KEY);
            const latestGlobalAt = latestGlobalRaw ? Number(latestGlobalRaw) : 0;
            const stillGlobalCooldown =
              Number.isFinite(latestGlobalAt) &&
              Date.now() - latestGlobalAt < DISMISS_COOLDOWN_MS;

            const latestPageCooldowns = readPageCooldowns();
            const latestPostAt = latestPageCooldowns[selectedVacancyId] || 0;
            const stillPostCooldown =
              Number.isFinite(latestPostAt) && Date.now() - latestPostAt < DISMISS_COOLDOWN_MS;

            const stillBlocked =
              typeof window !== 'undefined' &&
              'Notification' in window &&
              Notification.permission === 'denied';

            if (!latestSub && !stillGlobalCooldown && !stillPostCooldown && !stillBlocked) {
              setIsAlertSheetOpen(true);
            }
          } catch {
            setIsAlertSheetOpen(true);
          }
        }, POST_OPEN_ALERT_DELAY_MS);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }

    return () => {
      if (promptTimer !== null) {
        window.clearTimeout(promptTimer);
      }
    };
  }, [selectedVacancyId, isAlertSubscribed, setIsAlertSheetOpen, setIsAlertSubscribed]);

  // Close sheet on Escape key
  useEffect(() => {
    if (!isAlertSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleDismiss = () => {
    setIsAlertSheetOpen(false);
    try {
      if (latestAlert) {
        setDismissedAlertIds((prev) => {
          const allDismissed = prev.includes(latestAlert.id) ? prev : [...prev, latestAlert.id];
          const nextIds =
            sortedAlerts.length > 1 && allDismissed.length >= sortedAlerts.length
              ? [latestAlert.id]
              : allDismissed;
          try {
            localStorage.setItem(ALERT_DISMISSED_ALERTS_STORAGE_KEY, JSON.stringify(nextIds));
          } catch {}
          return nextIds;
        });
      }
      if (!isAlertSubscribed && selectedVacancyId) {
        const now = Date.now();
        const cooldowns = readPageCooldowns();
        const pruned: Record<string, number> = {};
        for (const [k, ts] of Object.entries(cooldowns)) {
          if (Number.isFinite(ts) && now - ts < DISMISS_COOLDOWN_MS) {
            pruned[k] = ts;
          }
        }
        pruned[selectedVacancyId] = now;
        localStorage.setItem(ALERT_PAGE_COOLDOWNS_STORAGE_KEY, JSON.stringify(pruned));
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubscribe = async () => {
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission().catch(() => {});
      }
    } catch {
      // Ignore Notification permission error inside restricted iframes
    }

    try {
      localStorage.setItem(ALERT_SUBSCRIBED_STORAGE_KEY, 'true');
      localStorage.removeItem(ALERT_DISMISSED_AT_STORAGE_KEY);
      localStorage.removeItem(ALERT_PAGE_COOLDOWNS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    writeSubscribedCookie('true');

    setIsAlertSubscribed(true);
    setIsAlertSheetOpen(false);
    showToast(
      isHi
        ? 'sarkarivacancynews.com अपडेट अलर्ट चालू हो गए हैं!'
        : 'Subscribed to sarkarivacancynews.com updates!'
    );

    try {
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted' &&
        latestAlert
      ) {
        const notifTitle = latestAlert.shortTitleHi || latestAlert.titleHi || latestAlert.title;
        const notif = new Notification('sarkarivacancynews.com Alert', {
          body: notifTitle,
          icon: '/pwa-192x192.png',
        });
        notif.onclick = () => {
          window.focus();
          handleSelectVacancy(latestAlert);
          notif.close();
        };
      }
    } catch {
      // Non-blocking fallback
    }
  };

  const handleUnsubscribe = () => {
    try {
      localStorage.setItem(ALERT_SUBSCRIBED_STORAGE_KEY, 'false');
      localStorage.setItem(ALERT_DISMISSED_AT_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
    writeSubscribedCookie('false');
    setIsAlertSubscribed(false);
    setIsAlertSheetOpen(false);
    showToast(isHi ? 'जॉब अलर्ट सब्सक्रिप्शन बंद कर दिया गया है।' : 'Unsubscribed from job alerts.');
  };

  const handleOpenLatestAlert = () => {
    if (!latestAlert) return;
    setIsAlertSheetOpen(false);
    handleSelectVacancy(latestAlert);
  };

  if (!isAlertSheetOpen) return null;

  const latestAlertTitle = latestAlert
    ? latestAlert.shortTitleHi || latestAlert.titleHi || latestAlert.title
    : isHi
      ? 'नई सरकारी भर्ती, एडमिट कार्ड व रिजल्ट अपडेट्स'
      : 'Latest Sarkari Jobs, Admit Cards & Results';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="svn-alert-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleDismiss();
        }
      }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        {/* Header with Bell Icon & Status Text */}
        <div className="flex items-start gap-3.5">
          <div
            className="w-11 h-11 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs"
            aria-hidden="true"
          >
            <BellRing className="w-6 h-6 text-amber-500 fill-amber-400" />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h2
              id="svn-alert-sheet-title"
              onClick={isAlertSubscribed ? handleDismiss : undefined}
              className={`text-[15px] sm:text-base font-extrabold text-slate-900 leading-snug ${
                isAlertSubscribed ? 'cursor-pointer hover:text-[#15803d] transition-colors' : ''
              }`}
              style={{ fontSize: '15px', lineHeight: 1.35 }}
            >
              {isAlertSubscribed
                ? 'You are subscribed to sarkarivacancynews.com updates'
                : 'Subscribe to sarkarivacancynews.com updates'}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-700">Latest alert: </span>
              {latestAlert ? (
                <a
                  href={`/${encodeURIComponent(latestAlert.id)}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    handleOpenLatestAlert();
                  }}
                  className="text-[#15803d] hover:underline font-semibold cursor-pointer"
                >
                  {latestAlertTitle}
                </a>
              ) : (
                <span>{latestAlertTitle}</span>
              )}
            </p>
          </div>
        </div>

        {/* Action Buttons Row */}
        {isAlertSubscribed ? (
          <div className="grid grid-cols-2 gap-3 pt-0.5">
            <button
              type="button"
              onClick={handleUnsubscribe}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-800 font-bold text-sm transition cursor-pointer"
            >
              Unsubscribe
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="w-full py-2.5 px-4 rounded-xl bg-[#15803d] hover:bg-[#166534] active:scale-[0.99] text-white font-bold text-sm transition shadow-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-0.5">
            <button
              type="button"
              onClick={handleDismiss}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 font-bold text-sm transition cursor-pointer"
            >
              Not Now
            </button>
            <button
              type="button"
              onClick={handleSubscribe}
              className="w-full py-2.5 px-4 rounded-xl bg-[#15803d] hover:bg-[#166534] active:scale-[0.99] text-white font-bold text-sm transition shadow-xs cursor-pointer"
            >
              Subscribe
            </button>
          </div>
        )}

        {/* Bottom Tagline */}
        <div className="pt-2.5 border-t border-slate-100 text-center text-[11px] font-medium text-slate-500">
          {isHi
            ? 'Instant Sarkari Job, Admit Card & Result Alerts'
            : 'Instant Sarkari Job, Admit Card & Result Alerts'}
        </div>
      </div>
    </div>
  );
};

export default AlertSubscriptionSheet;
