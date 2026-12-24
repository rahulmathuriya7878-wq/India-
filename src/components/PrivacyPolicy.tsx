'use client';

import React from 'react';
import { LanguageMode } from '../types';
import {
  ShieldCheck,
  ArrowLeft,
  Lock,
  Database,
  FileText,
  Globe,
  Users,
  CheckCircle2,
  Mail,
  SlidersHorizontal,
} from 'lucide-react';

interface PrivacyPolicyProps {
  lang: LanguageMode;
  onBack: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ lang, onBack }) => {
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
        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
          <ShieldCheck className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {isHi ? 'गोपनीयता नीति (Privacy Policy) – sarkarivacancynews.com' : 'Privacy Policy – sarkarivacancynews.com'}
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {isHi
              ? 'अंतिम अपडेट: 23 दिसंबर 2026 | https://sarkarivacancynews.com'
              : 'Last Updated: 23 December 2026 | https://sarkarivacancynews.com'}
          </p>
        </div>
      </header>

      <div className="space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <p>
            {isHi
              ? 'sarkarivacancynews.com (https://sarkarivacancynews.com) पर हमारे सभी पाठकों और विज़िटर्स की गोपनीयता (Privacy) हमारे लिए सर्वोच्च प्राथमिकता है। इस गोपनीयता नीति में विस्तार से बताया गया है कि हमारी वेबसाइट किस प्रकार की जानकारी एकत्र करती है, कुकीज़ व Google AdSense विज्ञापन सेवाओं का उपयोग कैसे किया जाता है, और उपयोगकर्ताओं के पास अपनी गोपनीयता नियंत्रित करने के कौन-से अधिकार हैं।'
              : 'At sarkarivacancynews.com (https://sarkarivacancynews.com), the privacy of our visitors is our top priority. This Privacy Policy explains what information we collect, how cookies and Google AdSense advertising services work, and how you can control your privacy preferences.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>1. हम कौन-सी जानकारी एकत्र करते हैं (Information We Collect)</span>
          </h2>
          <p>
            {isHi
              ? 'हमारी वेबसाइट पर सरकारी भर्ती, एडमिट कार्ड, परीक्षा परिणाम, योजना जानकारी पढ़ने अथवा हमारे निःशुल्क Photo & Signature Resize Tool का उपयोग करने के लिए किसी भी प्रकार के अकाउंट रजिस्ट्रेशन या व्यक्तिगत पहचान पत्र (जैसे आधार नंबर, बैंक विवरण या पासवर्ड) देने की आवश्यकता नहीं है। Photo & Signature Resize Tool में अपलोड की गई इमेज पूरी तरह आपके डिवाइस के ब्राउज़र में प्रोसेस होती है और हमारे सर्वर पर कभी अपलोड या सेव नहीं की जाती।'
              : 'You do not need to create an account or submit personal identity documents to read recruitment updates or use our free Photo & Signature Resize Tool. Images processed in our resize tool stay strictly inside your browser and are never uploaded to our servers.'}
          </p>
          <p>
            {isHi
              ? 'यदि आप स्वेच्छा से हमें सीधे ईमेल या संपर्क फ़ॉर्म (Contact Us) के माध्यम से संदेश भेजते हैं, तो हम केवल आपके प्रश्न, सुझाव या त्रुटि सुधार अनुरोध का उत्तर देने हेतु आपका नाम, ईमेल पता और संदेश विवरण प्राप्त कर सकते हैं।'
              : 'If you voluntarily contact us via email or our Contact Us page, we only use your name, email address, and message content to reply to your inquiry or correction request.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>2. लॉग फ़ाइलें और वेबसाइट एनालिटिक्स (Log Files &amp; Analytics)</span>
          </h2>
          <p>
            {isHi
              ? 'अन्य मानक वेबसाइटों की तरह, sarkarivacancynews.com सर्वर लॉग फ़ाइलों एवं Google Analytics / Google Tag Manager का उपयोग करती है। इनमें इंटरनेट प्रोटोकॉल (IP) पता, ब्राउज़र का प्रकार, डिवाइस श्रेणी, रेफरिंग/एग्जिट पेज, दिनांक व समय और विज़िट किए गए पेजों की संख्या जैसी सामान्य गैर-व्यक्तिगत तकनीकी जानकारी शामिल होती है। इसका उपयोग केवल वेबसाइट की गति, सुरक्षा और पाठक अनुभव बेहतर बनाने के लिए किया जाता है।'
              : 'Like standard websites, sarkarivacancynews.com uses log files and Google Analytics / Tag Manager to measure site performance, traffic trends, and security. Collected technical metrics (browser type, device type, timestamps, referring pages) are not linked to personally identifiable information.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>3. कुकीज़ और ब्राउज़र स्टोरेज (Cookies &amp; Local Storage)</span>
          </h2>
          <p>
            {isHi
              ? 'हमारी वेबसाइट उपयोगकर्ता की प्राथमिकताओं (जैसे कुकी सहमति विकल्प और तेज़ पेज लोडिंग) को सुरक्षित रखने के लिए कुकीज़ तथा ब्राउज़र Local Storage का उपयोग करती है। आप किसी भी समय अपने ब्राउज़र की सेटिंग्स से कुकीज़ को अक्षम (Disable) या डिलीट कर सकते हैं।'
              : 'Our website uses cookies and browser local storage to remember visitor preferences (such as cookie consent choices) and improve page load performance. You can disable or clear cookies anytime through your browser settings.'}
          </p>
        </section>

        <section className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>4. Google AdSense, विज्ञापन कुकीज़ एवं थर्ड-पार्टी विक्रेता (Google AdSense &amp; Advertising Cookies)</span>
          </h2>
          <p>
            {isHi
              ? 'Google हमारी वेबसाइट पर Google AdSense (Publisher ID: ca-pub-3176571184961509) के माध्यम से एक तृतीय-पक्ष विज्ञापन विक्रेता (Third-Party Vendor) के रूप में विज्ञापन प्रदर्शित करता है। Google तथा अन्य तृतीय-पक्ष विज्ञापन विक्रेता https://sarkarivacancynews.com अथवा इंटरनेट की अन्य वेबसाइटों पर आपकी पिछली विज़िट के आधार पर प्रासंगिक विज्ञापन दिखाने के लिए विज्ञापन कुकीज़ (जिसमें Google DoubleClick / DART Cookie शामिल है) का उपयोग करते हैं।'
              : 'Third-party vendors, including Google via Google AdSense (Publisher ID: ca-pub-3176571184961509), use cookies to serve ads based on a user’s prior visits to https://sarkarivacancynews.com or other websites on the Internet. Google’s use of advertising cookies (including the DoubleClick / DART cookie) enables it and its partners to serve ads based on your visit to our site and/or other sites.'}
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              {isHi ? (
                <>
                  उपयोगकर्ता किसी भी समय{' '}
                  <a
                    href="https://adssettings.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-blue-700"
                  >
                    Google Ads Settings (adssettings.google.com)
                  </a>{' '}
                  पर जाकर व्यक्तिगत विज्ञापनों (Personalized Advertising) से ऑप्ट-आउट (Opt-out) कर सकते हैं।
                </>
              ) : (
                <>
                  Users may opt out of personalized advertising anytime by visiting{' '}
                  <a
                    href="https://adssettings.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-blue-700"
                  >
                    Google Ads Settings
                  </a>.
                </>
              )}
            </li>
            <li>
              {isHi ? (
                <>
                  अन्य तृतीय-पक्ष विज्ञापन नेटवर्क की कुकीज़ को बंद करने के लिए आप{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-blue-700"
                  >
                    www.aboutads.info/choices
                  </a>{' '}
                  पर जा सकते हैं।
                </>
              ) : (
                <>
                  Alternatively, you can opt out of third-party vendor cookies for personalized advertising by visiting{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-blue-700"
                  >
                    www.aboutads.info/choices
                  </a>.
                </>
              )}
            </li>
            <li>
              {isHi ? (
                <>
                  Google विज्ञापन डेटा का उपयोग कैसे करता है, इसकी पूर्ण जानकारी{' '}
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-blue-700"
                  >
                    Google Advertising &amp; Privacy Policies
                  </a>{' '}
                  पर पढ़ी जा सकती है।
                </>
              ) : (
                <>
                  Learn more about how Google uses data on partner sites at{' '}
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-blue-700"
                  >
                    Google Advertising Policies
                  </a>.
                </>
              )}
            </li>
          </ul>
          <p className="text-xs text-slate-600">
            {isHi
              ? 'नोट: sarkarivacancynews.com का तृतीय-पक्ष विज्ञापनदाताओं द्वारा उपयोग की जाने वाली कुकीज़ पर सीधा नियंत्रण नहीं होता है।'
              : 'Note: sarkarivacancynews.com has no direct access to or control over cookies set by third-party advertisers.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>5. उपयोगकर्ता गोपनीयता अधिकार (GDPR, CCPA &amp; India DPDP Rights)</span>
          </h2>
          <p>
            {isHi
              ? 'हम सभी पाठकों के डेटा गोपनीयता अधिकारों का सम्मान करते हैं। यदि आपने हमें ईमेल के माध्यम से कोई जानकारी भेजी है, तो आप किसी भी समय उस डेटा की प्रति प्राप्त करने, उसमें सुधार करवाने या उसे स्थायी रूप से हटाने (Deletion Request) के लिए हमें ईमेल कर सकते हैं। हम किसी भी उपयोगकर्ता का डेटा किसी तीसरी पार्टी को बेचते या किराए पर नहीं देते।'
              : 'We respect your data privacy rights under GDPR, CCPA, and India’s Digital Personal Data Protection (DPDP) framework. You may request access to, correction of, or deletion of any personal communication you sent us. We never sell or rent visitor data.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>6. बाहरी सरकारी पोर्टल और थर्ड-पार्टी नीतियां (External Links)</span>
          </h2>
          <p>
            {isHi
              ? 'sarkarivacancynews.com की गोपनीयता नीति हमारे लेखों में दिए गए बाहरी आधिकारिक सरकारी पोर्टल्स (जैसे sso.rajasthan.gov.in, rpsc.rajasthan.gov.in, rssb.rajasthan.gov.in, ssc.gov.in) या अन्य विज्ञापनदाताओं पर लागू नहीं होती है। किसी भी बाहरी वेबसाइट पर आवेदन करने से पहले उनकी आधिकारिक गोपनीयता नीति अवश्य पढ़ें।'
              : 'This Privacy Policy does not apply to external official government portals or other advertisers linked from our articles. Please review the respective privacy policies of those external websites.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>7. बच्चों की जानकारी (Children&apos;s Privacy)</span>
          </h2>
          <p>
            {isHi
              ? 'sarkarivacancynews.com जानबूझकर 13 वर्ष से कम आयु के बच्चों से कोई भी व्यक्तिगत पहचान योग्य जानकारी एकत्र नहीं करती है। यदि किसी अभिभावक को लगता है कि उनके बच्चे ने हमें कोई व्यक्तिगत जानकारी ईमेल की है, तो कृपया तुरंत सूचित करें ताकि हम उसे अविलंब हटा सकें।'
              : 'sarkarivacancynews.com does not knowingly collect any personally identifiable information from children under the age of 13. If a parent believes such information was shared, please contact us immediately for prompt removal.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>8. सहमति एवं नीति में बदलाव (Consent &amp; Updates)</span>
          </h2>
          <p>
            {isHi
              ? 'हमारी वेबसाइट https://sarkarivacancynews.com का उपयोग करके आप हमारी इस गोपनीयता नीति और इसकी शर्तों से सहमत होते हैं। नीति में किया गया कोई भी अद्यतन इसी पृष्ठ पर नवीनतम तिथि के साथ प्रकाशित किया जाएगा।'
              : 'By using https://sarkarivacancynews.com, you consent to our Privacy Policy and agree to its terms. Any updates to this policy will be posted clearly on this page with a revised date.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>9. संपर्क करें (Privacy Contact)</span>
          </h2>
          <p>
            {isHi ? (
              <>
                यदि इस गोपनीयता नीति या आपके डेटा अधिकारों के संबंध में कोई प्रश्न है, तो कृपया हमसे इस ईमेल पर संपर्क करें:{' '}
                <a href="mailto:rahulmath0508@gmail.com" className="font-mono font-bold text-emerald-800 hover:underline">
                  rahulmath0508@gmail.com
                </a>
              </>
            ) : (
              <>
                For any questions about this Privacy Policy or your data rights, please contact us at:{' '}
                <a href="mailto:rahulmath0508@gmail.com" className="font-mono font-bold text-emerald-800 hover:underline">
                  rahulmath0508@gmail.com
                </a>
              </>
            )}
          </p>
        </section>
      </div>
    </article>
  );
};
