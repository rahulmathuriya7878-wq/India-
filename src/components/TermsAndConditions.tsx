'use client';

import React from 'react';
import { LanguageMode } from '../types';
import { FileText, ArrowLeft, CheckCircle2, AlertOctagon, Scale, BookOpen, Megaphone, ShieldAlert } from 'lucide-react';

interface TermsAndConditionsProps {
  lang: LanguageMode;
  onBack: () => void;
}

export const TermsAndConditions: React.FC<TermsAndConditionsProps> = ({ lang, onBack }) => {
  const isHi = lang === 'hi';

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 bg-white rounded-2xl shadow-xs border border-slate-200 my-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{isHi ? 'मुख्य पृष्ठ पर लौटें' : 'Back to Home'}</span>
      </button>

      <header className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-4">
        <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold shrink-0">
          <FileText className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {isHi ? 'नियम व शर्तें (Terms & Conditions) – sarkarivacancynews.com' : 'Terms & Conditions – sarkarivacancynews.com'}
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {isHi ? 'अंतिम अपडेट: 28 नवंबर 2026 | https://sarkarivacancynews.com' : 'Last Updated: 28 November 2026 | https://sarkarivacancynews.com'}
          </p>
        </div>
      </header>

      <div className="space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <p>
            {isHi
              ? 'sarkarivacancynews.com पोर्टल (https://sarkarivacancynews.com) पर आपका स्वागत है। इस वेबसाइट का उपयोग करने से पहले कृपया इन नियमों और शर्तों को ध्यानपूर्वक पढ़ें। इस पोर्टल का उपयोग जारी रखकर आप इन शर्तों तथा हमारी गोपनीयता नीति से पूर्णतः सहमत होते हैं।'
              : 'Welcome to sarkarivacancynews.com (https://sarkarivacancynews.com). Please read these Terms & Conditions carefully before using our website. By continuing to use this site, you agree to be bound by these terms and our Privacy Policy.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>1. पोर्टल का उद्देश्य (Purpose of Portal)</span>
          </h2>
          <p>
            {isHi
              ? 'यह पोर्टल राजस्थान एवं केंद्र सरकार की सीधी भर्तियों, प्रवेश पत्रों (Admit Cards), परीक्षा परिणाम (Results), सरकारी योजनाओं एवं अभ्यर्थी उपयोगी टूल्स (जैसे Photo & Signature Resize Tool) को सरल हिंदी भाषा में निःशुल्क उपलब्ध कराने हेतु बनाया गया एक स्वतंत्र शैक्षणिक मंच है।'
              : 'This portal is an independent educational platform built to provide Rajasthan and Central government recruitment summaries, exam schedules, schemes, and free student utilities (such as the Photo & Signature Resize Tool) in clear Hindi.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>2. सूचना की प्रामाणिकता और सत्यापन (Verification)</span>
          </h2>
          <p>
            {isHi
              ? 'यद्यपि हम प्रत्येक भर्ती नोटिफिकेशन, परीक्षा तिथि और परिणाम अपडेट को प्रकाशित करने से पहले पूरी सतर्कता बरतते हैं, फिर भी मानवीय त्रुटि या आधिकारिक संशोधन संभव है। सभी अभ्यर्थियों को सलाह दी जाती है कि वे आवेदन करने या शुल्क जमा करने से पहले संबंधित आयोग (जैसे RPSC, RSSB/RSMSSB, SSC) की आधिकारिक वेबसाइट पर जारी मूल विज्ञापन की पुष्टि अवश्य करें।'
              : 'While we verify details prior to publication, errors or official revisions may occur. Candidates must cross-verify all recruitment details on the official department portal before submitting forms or fees.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>3. बौद्धिक संपदा, कॉपीराइट और DMCA नीति (Intellectual Property &amp; Copyright)</span>
          </h2>
          <p>
            {isHi
              ? 'इस वेबसाइट पर प्रस्तुत सभी मूल हिंदी सारांश, गाइड, लेआउट और टूल कोड https://sarkarivacancynews.com के स्वामित्व में हैं। बिना लिखित अनुमति के स्वचालित स्क्रेपिंग (Scraping) या वाणिज्यिक कॉपी वर्जित है। यदि किसी अधिकार धारक को लगता है कि साइट की किसी सामग्री से उनके कॉपीराइट का उल्लंघन हुआ है, तो वे rahulmathuriya7878@gmail.com पर विवरण भेज सकते हैं — जांच के उपरांत सामग्री को शीघ्र हटा दिया जाएगा।'
              : 'Original Hindi summaries, guides, layouts, and utilities on https://sarkarivacancynews.com are our intellectual property. Automated scraping or commercial reproduction without permission is prohibited. Copyright/DMCA notices may be sent to rahulmathuriya7878@gmail.com for prompt review and removal.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>4. विज्ञापन एवं बाहरी लिंक (Advertising &amp; Third-Party Links)</span>
          </h2>
          <p>
            {isHi
              ? 'इस वेबसाइट पर Google AdSense द्वारा संचालित विज्ञापन तथा आधिकारिक सरकारी पोर्टलों के बाहरी लिंक प्रदर्शित हो सकते हैं। हम किसी भी उपयोगकर्ता को विज्ञापनों पर क्लिक करने के लिए बाध्य या प्रेरित नहीं करते। बाहरी वेबसाइटों की सामग्री और सुरक्षा के लिए संबंधित पोर्टल स्वयं उत्तरदायी हैं।'
              : 'This website may display ads served by Google AdSense and links to external official portals. We never encourage or incentivize invalid ad clicks. External websites remain responsible for their own content and policies.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>5. अनुचित उपयोग निषेध (Acceptable Use)</span>
          </h2>
          <p>
            {isHi
              ? 'उपयोगकर्ता इस वेबसाइट का उपयोग किसी भी अवैध गतिविधि, स्पैम, मैलवेयर प्रसारण, अथवा वेबसाइट की सुरक्षा को बाधित करने के लिए नहीं कर सकते।'
              : 'Users must not misuse this website for unlawful activity, automated spam, malware distribution, or attempts to disrupt site security.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>6. दायित्व की सीमा एवं लागू कानून (Liability &amp; Governing Law)</span>
          </h2>
          <p>
            {isHi
              ? 'इस पोर्टल पर दी गई सूचनाओं के आधार पर लिए गए किसी भी निर्णय, आवेदन विलंब या वित्तीय लेन-देन से होने वाले किसी भी प्रत्यक्ष या अप्रत्यक्ष नुकसान के लिए sarkarivacancynews.com (https://sarkarivacancynews.com) उत्तरदायी नहीं होगा। ये नियम भारत के लागू कानूनों के अधीन होंगे।'
              : 'sarkarivacancynews.com (https://sarkarivacancynews.com) shall not be liable for any direct or indirect loss arising from reliance on site content. These terms are governed by the applicable laws of India.'}
          </p>
        </section>
      </div>
    </article>
  );
};
