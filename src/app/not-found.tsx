import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Briefcase, FileSearch, Home, Ticket } from 'lucide-react';

export const metadata: Metadata = {
  title: 'पृष्ठ उपलब्ध नहीं है (404) - sarkarivacancynews.com',
  description: 'खोजा गया पृष्ठ उपलब्ध नहीं है। नवीनतम सरकारी भर्ती, एडमिट कार्ड, रिजल्ट व सरकारी योजनाओं की जानकारी देखें।',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto my-10 px-5 py-10 bg-white rounded-2xl border border-slate-200 shadow-xs text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-700 mx-auto flex items-center justify-center">
        <FileSearch className="w-7 h-7" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">404 — Page Not Found</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          यह पृष्ठ उपलब्ध नहीं है
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          आपके द्वारा खोजा गया लिंक हटा दिया गया है या उसका पता बदल गया है। नीचे दिए गए अनुभागों से नवीनतम सरकारी भर्ती, एडमिट कार्ड, परीक्षा परिणाम एवं सरकारी योजनाओं की जानकारी देखें।
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white text-xs sm:text-sm font-bold transition no-underline"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>मुख्य पृष्ठ (Home)</span>
        </Link>
        <Link
          href="/?category=latest_job"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition no-underline"
        >
          <Briefcase className="w-4 h-4 text-[#15803d]" aria-hidden="true" />
          <span>Latest Jobs</span>
        </Link>
        <Link
          href="/?category=admit_card"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition no-underline"
        >
          <Ticket className="w-4 h-4 text-[#15803d]" aria-hidden="true" />
          <span>Admit Card</span>
        </Link>
        <Link
          href="/photo-signature-resize-tool"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition no-underline"
        >
          <ArrowLeft className="w-4 h-4 text-[#15803d]" aria-hidden="true" />
          <span>Photo &amp; Signature Tool</span>
        </Link>
      </div>
    </div>
  );
}
