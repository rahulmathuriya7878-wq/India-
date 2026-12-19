'use client';

import React from 'react';
import { LanguageMode } from '../types';
import { AlertTriangle, ArrowLeft, ShieldAlert, FileWarning, Info, ExternalLink, Scale, Megaphone } from 'lucide-react';

interface DisclaimerProps {
  lang: LanguageMode;
  onBack: () => void;
}

export const Disclaimer: React.FC<DisclaimerProps> = ({ lang, onBack }) => {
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
        <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold shrink-0">
          <AlertTriangle className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {isHi ? 'अस्वीकरण (Disclaimer) – sarkarivacancynews.com' : 'Disclaimer – sarkarivacancynews.com'}
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {isHi
              ? 'अंतिम अपडेट: 28 नवंबर 2026 | https://sarkarivacancynews.com'
              : 'Last Updated: 28 November 2026 | https://sarkarivacancynews.com'}
          </p>
        </div>
      </header>

      <div className="space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>1. यह कोई आधिकारिक सरकारी वेबसाइट नहीं है (No Government Affiliation)</span>
          </h2>
          <p>
            {isHi
              ? 'sarkarivacancynews.com (https://sarkarivacancynews.com) एक निजी और स्वतंत्र शैक्षणिक (Educational) तथा सूचनात्मक वेबसाइट है। हमारा राजस्थान सरकार, भारत सरकार, या किसी भी सरकारी विभाग, आयोग, बोर्ड या भर्ती एजेंसी (जैसे RPSC, RSSB/RSMSSB, SSC, UPSC, RRB, IBPS आदि) से कोई संबंध नहीं है और न ही हम इनके द्वारा अधिकृत हैं।'
              : 'sarkarivacancynews.com (https://sarkarivacancynews.com) is a private, independent educational and informational website. We are not affiliated with, endorsed by, or authorized by the Government of Rajasthan, Government of India, RPSC, RSSB/RSMSSB, SSC, UPSC, RRB, IBPS, or any government recruitment board.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Info className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>2. जानकारी का उद्देश्य (Informational Purpose)</span>
          </h2>
          <p>
            {isHi
              ? 'इस वेबसाइट पर प्रकाशित सभी सरकारी नौकरी की अधिसूचनाएं (Notifications), परीक्षा तिथियां, एडमिट कार्ड, परिणाम (Results) और सरकारी योजनाओं की जानकारी केवल छात्रों और नौकरी की तलाश कर रहे उम्मीदवारों की सुविधा व सामान्य जागरूकता के लिए आधिकारिक पोर्टल, रोजगार समाचार और सार्वजनिक सूचनाओं से संकलित की जाती है।'
              : 'All recruitment notifications, exam schedules, admit cards, results, and scheme summaries published on this portal are compiled from official portals and public notices purely for candidates’ convenience and general educational awareness.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileWarning className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>3. सटीकता और आधिकारिक सत्यापन (Accuracy &amp; Official Verification)</span>
          </h2>
          <p>
            {isHi
              ? 'हम प्रत्येक जानकारी को सटीक और समय पर प्रकाशित करने का पूरा प्रयास करते हैं, लेकिन मानवीय त्रुटि या आधिकारिक नियमों/तिथियों में अंतिम समय पर बदलाव संभव है। https://sarkarivacancynews.com पर दी गई किसी भी जानकारी के आधार पर आवेदन करने से पहले, उपयोगकर्ताओं को सलाह दी जाती है कि वे संबंधित विभाग की आधिकारिक वेबसाइट और मूल अधिसूचना (Official PDF) से सभी विवरणों की पुष्टि अवश्य करें।'
              : 'While we strive for accuracy, human error or last-minute official revisions are possible. Before applying or acting on any post on https://sarkarivacancynews.com, users must verify all terms directly on the official department website and original notification PDF.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>4. बाहरी लिंक (External Official Links)</span>
          </h2>
          <p>
            {isHi
              ? 'हमारे लेखों में सीधे आवेदन करने या मूल नोटिफिकेशन डाउनलोड करने के लिए बाहरी आधिकारिक सरकारी वेबसाइटों के लिंक दिए जाते हैं। उन बाहरी वेबसाइटों की सामग्री, उपलब्धता या गोपनीयता नीतियों पर हमारा कोई नियंत्रण नहीं है।'
              : 'Our articles include links to external official portals for applying online or downloading original PDFs. We do not control the availability, content, or privacy policies of those external websites.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>5. तृतीय-पक्ष विज्ञापन (Third-Party Advertisements)</span>
          </h2>
          <p>
            {isHi
              ? 'इस वेबसाइट के निःशुल्क संचालन हेतु Google AdSense के माध्यम से विज्ञापन प्रदर्शित किए जा सकते हैं। विज्ञापनों में दिखाए गए किसी भी उत्पाद या सेवा का किसी सरकारी विभाग से कोई संबंध नहीं होता और न ही sarkarivacancynews.com उनकी गारंटी देता है।'
              : 'To keep this portal free for students, advertisements may be served via Google AdSense. Advertised third-party products or services are independent and do not imply endorsement by sarkarivacancynews.com or any government agency.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>6. उत्तरदायित्व की सीमा (Limitation of Liability)</span>
          </h2>
          <p>
            {isHi
              ? 'इस वेबसाइट पर प्रकाशित जानकारी पर भरोसा करने से होने वाले किसी भी नुकसान, अंतिम तिथि चूकने या असुविधा के लिए https://sarkarivacancynews.com और इसकी टीम जिम्मेदार नहीं होगी। हम किसी भी प्रकार का आवेदन शुल्क या धनराशि सीधे स्वीकार नहीं करते; सभी शुल्क केवल संबंधित सरकारी पोर्टल पर ही जमा किए जाने चाहिए।'
              : 'https://sarkarivacancynews.com and its editorial team shall not be liable for any loss, missed deadline, or inconvenience resulting from reliance on site content. We never collect application fees directly; fees must only be paid on official government portals.'}
          </p>
        </section>
      </div>
    </article>
  );
};
