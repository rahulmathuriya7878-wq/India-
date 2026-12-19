'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { OfflineIndicator } from './OfflineIndicator';
import { CookieConsentBanner } from './CookieConsentBanner';
import { AlertSubscriptionSheet } from './AlertSubscriptionSheet';

export const PortalShellExtras: React.FC = () => {
  const { lang, toastMessage } = usePortal();

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-semibold border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <AlertSubscriptionSheet />
      <CookieConsentBanner />
      <OfflineIndicator lang={lang} />
    </>
  );
};

export default PortalShellExtras;
