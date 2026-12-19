'use client';

import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { LanguageMode } from '../types';

interface FloatingSocialButtonsProps {
  lang?: LanguageMode;
  whatsappUrl?: string;
  telegramUrl?: string;
}

/**
 * Floating Call-to-Action Buttons including prominent "Join WhatsApp for Updates"
 * and "Join Telegram for Updates" CTA pills linking to the official recruitment updates channels.
 */
export const FloatingSocialButtons: React.FC<FloatingSocialButtonsProps> = ({
  lang = 'hi',
  whatsappUrl = 'https://whatsapp.com/channel/0029VbEOVh74dTnTUUmjcS0j',
  telegramUrl = 'https://t.me/sarkarivacancynew',
}) => {
  const isHi = lang === 'hi';
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="fixed right-3 bottom-3.5 z-30 flex flex-col items-end gap-2 pointer-events-none">
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="pointer-events-auto w-5 h-5 rounded-full bg-white/95 border border-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-xs transition cursor-pointer"
        aria-label={isHi ? 'सोशल बटन छिपाएं' : 'Hide social buttons'}
        title={isHi ? 'छिपाएं' : 'Hide'}
      >
        <X className="w-2.5 h-2.5" aria-hidden="true" />
      </button>

      {/* WhatsApp CTA Button (Compact circle on mobile, pill on desktop) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="no-link-color pointer-events-auto flex items-center gap-2 bg-[#15803d] hover:bg-[#166534] !text-white p-1.5 sm:pl-3.5 sm:pr-2 sm:py-1.5 rounded-full shadow-lg border border-white/25 group transition-transform hover:scale-105 active:scale-95 cursor-pointer select-none"
        title={isHi ? 'रियल-टाइम भर्ती अपडेट के लिए व्हाट्सएप चैनल से जुड़ें' : 'Join WhatsApp for Updates'}
        aria-label="Join WhatsApp for Updates"
      >
        <div className="hidden sm:flex flex-col text-left leading-tight">
          <span className="text-xs font-extrabold tracking-wide text-white whitespace-nowrap">
            Join WhatsApp for Updates
          </span>
          <span className="text-[9.5px] font-medium text-emerald-100 whitespace-nowrap">
            {isHi ? 'तुरंत सरकारी भर्ती व रिजल्ट अलर्ट' : 'Real-Time Govt Job Alerts'}
          </span>
        </div>
        <div
          className="w-8 h-8 rounded-full bg-white text-[#15803d] flex items-center justify-center shadow-xs shrink-0 transition-transform group-hover:rotate-6"
          aria-hidden="true"
        >
          <MessageCircle className="w-4 h-4 fill-[#15803d]" />
        </div>
      </a>

      {/* Telegram CTA Button (Compact circle on mobile, pill on desktop) */}
      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="no-link-color pointer-events-auto flex items-center gap-2 bg-[#0088cc] hover:bg-[#0077b5] !text-white p-1.5 sm:pl-3.5 sm:pr-2 sm:py-1.5 rounded-full shadow-lg border border-white/25 group transition-transform hover:scale-105 active:scale-95 cursor-pointer select-none"
        title={isHi ? 'रियल-टाइम भर्ती अपडेट के लिए टेलीग्राम चैनल से जुड़ें' : 'Join Telegram for Updates'}
        aria-label="Join Telegram for Updates"
      >
        <div className="hidden sm:flex flex-col text-left leading-tight">
          <span className="text-xs font-extrabold tracking-wide text-white whitespace-nowrap">
            Join Telegram for Updates
          </span>
          <span className="text-[9.5px] font-medium text-sky-100 whitespace-nowrap">
            {isHi ? 'तुरंत सरकारी भर्ती व रिजल्ट अलर्ट' : 'Real-Time Govt Job Alerts'}
          </span>
        </div>
        <div
          className="w-8 h-8 rounded-full bg-white text-[#0088cc] flex items-center justify-center shadow-xs shrink-0 transition-transform group-hover:rotate-6"
          aria-hidden="true"
        >
          <Send className="w-4 h-4 fill-[#0088cc] -translate-x-0.5 translate-y-0.5" />
        </div>
      </a>
    </div>
  );
};

export default FloatingSocialButtons;
