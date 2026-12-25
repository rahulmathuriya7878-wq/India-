'use client';

import React, { useEffect, useRef } from 'react';
import { isPolicyPathname } from '../utils/seoCanonical';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export interface AdSectionProps {
  /** AdSense Slot ID */
  slot?: string;
  /** AdSense Client ID (defaults to NEXT_PUBLIC_ADSENSE_CLIENT_ID) */
  client?: string;
  /** Responsive ad format */
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical';
  /** Custom wrapper styling */
  className?: string;
  /** Optional label shown above ad (e.g., 'Advertisement' / 'विज्ञापन') */
  label?: string;
  /** Minimum height hint for filled ad */
  minHeight?: string | number;
  /** Enable full width responsive behavior */
  responsive?: boolean;
  /** Optional inline styles for the outer ad container */
  style?: React.CSSProperties;
  /** Set true when rendered inside AdSlotWrapper */
  embedded?: boolean;
}

/**
 * Policy-Compliant AdSection Component
 * - Never triggers ads on /admin routes or legal/policy pages (/privacy-policy, /about, /contact, etc.)
 * - Safely waits for container width > 0 before pushing to adsbygoogle
 * - Relies on the official AdSense <script> rendered in <head> (layout.tsx)
 */
const DEFAULT_ADSENSE_CLIENT = 'ca-pub-3176571184961509';

export const AdSection: React.FC<AdSectionProps> = ({
  slot = '3785509362',
  client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || DEFAULT_ADSENSE_CLIENT,
  format = 'auto',
  className = '',
  label = '',
  minHeight = '90px',
  responsive = true,
  style,
  embedded = false,
}) => {
  const resolvedClient = /^ca-pub-\d+$/.test(String(client || '').trim())
    ? String(client).trim()
    : DEFAULT_ADSENSE_CLIENT;
  const containerRef = useRef<HTMLDivElement>(null);
  const adRef = useRef<HTMLModElement>(null);
  const isPushed = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Never serve ads on admin routes or legal/policy views
    const path = window.location.pathname || '';
    const params = new URLSearchParams(window.location.search || '');
    if (path.startsWith('/admin') || isPolicyPathname(path) || params.has('policy')) {
      return;
    }

    isPushed.current = false;
    let observer: ResizeObserver | null = null;

    const tryPushAd = (observedWidth?: number): boolean => {
      if (isPushed.current || !adRef.current || !containerRef.current) {
        return false;
      }

      const status = adRef.current.getAttribute('data-adsbygoogle-status');
      const adStatus = adRef.current.getAttribute('data-ad-status');
      if (status || adStatus) {
        isPushed.current = true;
        return true;
      }

      const width = typeof observedWidth === 'number' ? observedWidth : containerRef.current.clientWidth;
      if (width <= 0) {
        return false;
      }

      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        isPushed.current = true;
        return true;
      } catch {
        isPushed.current = true;
        return true;
      }
    };

    let rafId: number | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver((entries) => {
        const entryWidth = entries[0]?.contentRect?.width ?? 0;
        if (entryWidth > 0 && tryPushAd(entryWidth)) {
          observer?.disconnect();
          observer = null;
        }
      });
      observer.observe(containerRef.current);
    } else {
      rafId = window.requestAnimationFrame(() => {
        tryPushAd();
      });
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (observer) {
        observer.disconnect();
      }
    };
  }, [resolvedClient, slot]);

  const resolvedMinHeight = typeof minHeight === 'number' ? `${minHeight}px` : minHeight;
  const resolvedSlot = /^\d+$/.test(String(slot).trim()) ? String(slot).trim() : '3785509362';

  return (
    <div
      ref={containerRef}
      className={
        embedded
          ? `w-full min-w-[250px] overflow-hidden text-center flex flex-col justify-center ${className}`
          : `w-full min-w-[250px] my-3 overflow-hidden text-center ${className}`
      }
      style={{ contain: 'layout', ...style }}
    >
      {label && !embedded && (
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 text-center mb-1 select-none">
          {label}
        </div>
      )}

      <div className="block w-full" suppressHydrationWarning>
        <ins
          ref={adRef}
          className="adsbygoogle"
          suppressHydrationWarning
          style={
            embedded
              ? {
                  display: 'block',
                  width: '100%',
                }
              : {
                  display: 'block',
                  width: '100%',
                  minWidth: '250px',
                  minHeight: resolvedMinHeight,
                }
          }
          data-ad-client={resolvedClient}
          data-ad-slot={resolvedSlot}
          data-ad-format={format}
          data-full-width-responsive={responsive ? 'true' : 'false'}
        />
      </div>
    </div>
  );
};

export default AdSection;
