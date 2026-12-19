'use client';

import React, { useEffect, useState } from 'react';
import { Cookie, ShieldCheck } from 'lucide-react';
import { useOptionalPortal } from '../context/PortalContext';

const CONSENT_STORAGE_KEY = 'raj_cookie_consent_v1';

export const CookieConsentBanner: React.FC = () => {
  const portal = useOptionalPortal();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const handleChoice = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie and Privacy Notice"
      className="fixed bottom-3 left-3 right-3 sm:right-auto sm:max-w-md z-40 bg-white border border-slate-300 rounded-xl shadow-lg p-3.5 text-xs text-slate-700"
    >
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
          <Cookie className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-2 flex-1 min-w-0">
          <p className="leading-relaxed text-slate-700">
            <strong className="text-slate-900">कुकीज़ एवं गोपनीयता सूचना:</strong> हम बेहतर अनुभव, ट्रैफ़िक विश्लेषण और Google AdSense विज्ञापनों के लिए कुकीज़ का उपयोग करते हैं।{' '}
            <a
              href="/?policy=privacy"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                if (portal?.handleSelectPolicy) {
                  e.preventDefault();
                  portal.handleSelectPolicy('privacy');
                }
              }}
              className="text-emerald-800 font-bold underline hover:text-emerald-900"
            >
              गोपनीयता नीति (Privacy Policy)
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleChoice('accepted')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white font-bold text-[11px] transition cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>स्वीकार करें (Accept)</span>
            </button>
            <button
              type="button"
              onClick={() => handleChoice('essential')}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition cursor-pointer"
            >
              केवल आवश्यक (Essential Only)
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default CookieConsentBanner;
