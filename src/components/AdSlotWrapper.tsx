'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface AdSlotWrapperProps {
  /** Maximum height hint for filled ad slot */
  height?: number;
  /** Optional outer wrapper classes (margins, max-width, borders) */
  className?: string;
  /** Optional accessible label for the ad region */
  ariaLabel?: string;
  /** Optional muted text displayed above filled ads */
  skeletonLabel?: string;
  children: React.ReactNode;
}

/**
 * AdSlotWrapper
 * Renders Google AdSense units cleanly while strictly collapsing unfilled slots
 * so visitors and AdSense reviewers never see empty placeholder rectangles or
 * fake skeleton boxes when ads are unavailable or pending site approval.
 */
export const AdSlotWrapper: React.FC<AdSlotWrapperProps> = ({
  height = 120,
  className = '',
  ariaLabel = 'Advertisement',
  children,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'pending' | 'filled' | 'unfilled'>('pending');

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof MutationObserver === 'undefined') return;

    const inspectAdStatus = () => {
      const ins = el.querySelector('ins.adsbygoogle');
      if (!ins) return;
      const adStatus = ins.getAttribute('data-ad-status');
      const iframe = ins.querySelector('iframe');
      const iframeHeight = iframe ? iframe.getBoundingClientRect().height : 0;

      if (adStatus === 'unfilled') {
        setStatus('unfilled');
      } else if (adStatus === 'filled' && (!iframe || iframeHeight > 20)) {
        setStatus('filled');
      }
    };

    inspectAdStatus();

    const observer = new MutationObserver(() => {
      inspectAdStatus();
    });

    observer.observe(el, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-ad-status', 'data-adsbygoogle-status', 'style'],
    });

    // If AdSense marks the slot unfilled, collapse cleanly without hiding pending units with opacity:0 or 1px height
    const checkUnfilledTimer = window.setTimeout(() => {
      const ins = el.querySelector('ins.adsbygoogle');
      const adStatus = ins?.getAttribute('data-ad-status');
      if (adStatus === 'unfilled') {
        setStatus('unfilled');
      }
    }, 4500);

    return () => {
      window.clearTimeout(checkUnfilledTimer);
      observer.disconnect();
    };
  }, []);

  if (status === 'unfilled') {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      role="region"
      aria-label={ariaLabel}
      className={`relative w-full ${className}`}
      style={
        status === 'filled'
          ? { minHeight: `${Math.min(height, 140)}px` }
          : undefined
      }
    >
      <div className="relative w-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

export default AdSlotWrapper;
