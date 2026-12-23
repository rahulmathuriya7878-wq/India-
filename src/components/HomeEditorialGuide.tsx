'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  FileCheck2,
  HelpCircle,
  Image as ImageIcon,
  ShieldCheck,
} from 'lucide-react';
import { LanguageMode } from '../types';

interface HomeEditorialGuideProps {
  lang?: LanguageMode;
}

const HOME_FAQS = [
  {
    q: 'क्या sarkarivacancynews.com कोई आधिकारिक सरकारी वेबसाइट है?',
    a: 'नहीं, sarkarivacancynews.com (https://sarkarivacancynews.com) एक स्वतंत्र शैक्षणिक और रोजगार सूचना पोर्टल है। हम आधिकारिक सरकारी पोर्टलों (.gov.in / .nic.in) पर जारी भर्ती नोटिफिकेशन, एडमिट कार्ड, रिजल्ट और योजनाओं की जानकारी सरल हिंदी में उपलब्ध कराते हैं तथा हर पोस्ट में मूल आधिकारिक लिंक देते हैं।',
  },
  {
    q: 'राजस्थान में RPSC और RSSB भर्तियों के लिए One Time Registration (OTR) क्यों आवश्यक है?',
    a: 'राजस्थान सरकार के नियमानुसार SSO पोर्टल (sso.rajasthan.gov.in) पर एक बार OTR शुल्क जमा करने के बाद अभ्यर्थी को RPSC एवं RSSB की आगामी सीधी भर्तियों में बार-बार आवेदन शुल्क नहीं देना पड़ता। नाम, जन्मतिथि और श्रेणी (Category) OTR में आधार/जन-आधार से सही-सही सत्यापित करना जरूरी है।',
  },
  {
    q: 'ऑनलाइन आवेदन फॉर्म भरते समय फोटो और सिग्नेचर का सही साइज़ कैसे बनाएं?',
    a: 'आप हमारे निःशुल्क ब्राउज़र-आधारित Photo & Signature Resize Tool (/photo-signature-resize-tool) का उपयोग करके 30 सेकंड में Rajasthan SSO, RPSC, RSSB, SSC या UPSC के लिए 20 KB से 100 KB तक की पासपोर्ट फोटो और हस्ताक्षर तैयार कर सकते हैं। आपकी फोटो किसी सर्वर पर अपलोड नहीं होती।',
  },
  {
    q: 'किसी भर्ती की अंतिम तिथि या परीक्षा तिथि में बदलाव होने पर सत्यापन कैसे करें?',
    a: 'हमारी संपादकीय टीम प्रत्येक संशोधन को शीघ्र अपडेट करती है, फिर भी आवेदन शुल्क जमा करने या परीक्षा केंद्र जाने से पहले संबंधित पोस्ट में दिए गए Official Website लिंक से मूल अधिसूचना PDF अवश्य जांच लें।',
  },
];

export const HomeEditorialGuide: React.FC<HomeEditorialGuideProps> = ({ lang = 'hi' }) => {
  const isHi = lang === 'hi';

  return (
    <div className="w-full space-y-6 pt-2 cv-auto">
      {/* Featured Free Student Utility Tool */}
      <section className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#15803d] text-white flex items-center justify-center shrink-0 mt-0.5">
            <ImageIcon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              {isHi
                ? 'निःशुल्क Photo & Signature Resize Tool (RPSC, RSSB, SSO, SSC, UPSC)'
                : 'Free Online Photo & Signature Resize Tool for Govt Forms'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl">
              {isHi
                ? 'सरकारी नौकरी के ऑनलाइन फॉर्म के लिए पासपोर्ट फोटो (20 KB – 100 KB), हस्ताक्षर (10 KB – 50 KB), अंगूठे का निशान व नाम-तारीख (DOP) पट्टी सीधे अपने ब्राउज़र में बिना सर्वर अपलोड किए तैयार करें।'
                : 'Resize passport photos (20KB–100KB), signatures (10KB–50KB), and thumb impressions directly in your browser with zero server upload.'}
            </p>
          </div>
        </div>
        <Link
          href="/photo-signature-resize-tool"
          className="no-link-color inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#15803d] hover:bg-[#166534] !text-white text-xs sm:text-sm font-bold transition shrink-0 whitespace-nowrap shadow-xs"
        >
          <span>{isHi ? 'फोटो रीसाइज़ टूल खोलें' : 'Open Resize Tool'}</span>
        </Link>
      </section>

      {/* Original Candidate Preparation & Document Verification Guide */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <header className="border-b border-slate-200 pb-3">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#15803d] shrink-0" aria-hidden="true" />
            <span>राजस्थान एवं केंद्र सरकारी भर्ती आवेदन मार्गदर्शिका 2026 (Candidate Guide)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            प्रतियोगी परीक्षाओं की तैयारी कर रहे अभ्यर्थियों के लिए सही दस्तावेज़, समयबद्ध आवेदन और आधिकारिक स्रोत सत्यापन उतना ही महत्वपूर्ण है जितनी लिखित परीक्षा की तैयारी। नीचे आवेदन से पूर्व ध्यान रखने योग्य प्रमुख बिंदु दिए गए हैं:
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <div className="space-y-2.5 bg-slate-50/70 rounded-xl p-4 border border-slate-200">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#15803d] shrink-0" aria-hidden="true" />
              <span>1. ऑनलाइन फॉर्म भरने से पहले जरूरी दस्तावेज़ चेकलिस्ट</span>
            </h3>
            <ul className="space-y-1.5">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong>शैक्षणिक अंकतालिकाएं:</strong> 10वीं (जन्मतिथि प्रमाण हेतु), 12वीं, स्नातक/डिप्लोमा एवं आवश्यक कंप्यूटर कोर्स (जैसे RSCIT) प्रमाण पत्र।</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong>आरक्षण एवं निवास प्रमाण पत्र:</strong> राजस्थान मूल निवास, नवीनतम OBC-NCL / MBC / EWS प्रमाण पत्र (नियमानुसार वित्तीय वर्ष वैधता के भीतर) अथवा SC/ST प्रमाण पत्र।</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong>पहचान व स्कैन फाइलें:</strong> सक्रिय मोबाइल नंबर, ईमेल आईडी, आधार/जन-आधार विवरण तथा स्पष्ट बैकग्राउंड वाली नवीनतम पासपोर्ट फोटो व हस्ताक्षर।</span>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 bg-slate-50/70 rounded-xl p-4 border border-slate-200">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803d] shrink-0" aria-hidden="true" />
              <span>2. राजस्थान SSO OTR और सुरक्षित आवेदन के नियम</span>
            </h3>
            <ul className="space-y-1.5">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong>नाम व जन्मतिथि का मिलान:</strong> आवेदन फॉर्म, आधार कार्ड और 10वीं की मार्कशीट में नाम की स्पेलिंग पूरी तरह समान होनी चाहिए ताकि दस्तावेज़ सत्यापन (DV) में समस्या न आए।</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong>अंतिम तिथि से पूर्व आवेदन:</strong> अंतिम 2–3 दिनों में सरकारी सर्वर पर भारी ट्रैफ़िक रहता है; इसलिए समय रहते आवेदन पूरा कर रसीद (PDF) सुरक्षित रखें।</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong>अफवाहों से बचाव:</strong> सोशल मीडिया पर वायरल अपुष्ट तिथियों पर भरोसा न करें — हमेशा संबंधित बोर्ड की आधिकारिक वेबसाइट से पुष्टि करें।</span>
              </li>
            </ul>
          </div>
        </div>


      </section>

      {/* Frequently Asked Questions */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#15803d] shrink-0" aria-hidden="true" />
          <span>अक्सर पूछे जाने वाले सवाल (Frequently Asked Questions)</span>
        </h2>
        <div className="divide-y divide-slate-200">
          {HOME_FAQS.map((faq, idx) => (
            <div key={idx} className="py-3 first:pt-0 last:pb-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                {idx + 1}. {faq.q}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomeEditorialGuide;
