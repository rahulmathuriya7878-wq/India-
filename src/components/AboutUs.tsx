'use client';

import React from 'react';
import { LanguageMode } from '../types';
import { Info, ArrowLeft, Target, Award, Mail, ShieldCheck, CheckCircle2, BookOpen } from 'lucide-react';

interface AboutUsProps {
  lang: LanguageMode;
  onBack: () => void;
}

export const AboutUs: React.FC<AboutUsProps> = ({ lang, onBack }) => {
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
        <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold shrink-0">
          <Info className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {isHi ? 'हमारे बारे में (About Us) – sarkarivacancynews.com' : 'About Us – sarkarivacancynews.com'}
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {isHi
              ? 'https://sarkarivacancynews.com | स्वतंत्र शैक्षणिक एवं करियर सूचना पोर्टल'
              : 'https://sarkarivacancynews.com | Independent Educational & Career Information Portal'}
          </p>
        </div>
      </header>

      <div className="space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <p className="text-sm font-medium leading-relaxed text-slate-800">
            {isHi
              ? 'sarkarivacancynews.com (https://sarkarivacancynews.com) पर आपका स्वागत है। यह राजस्थान और भारत के विद्यार्थियों व प्रतियोगी परीक्षा अभ्यर्थियों के लिए बनाया गया एक स्वतंत्र शैक्षणिक (Educational) एवं करियर सूचना पोर्टल है। हमारी संपादकीय टीम राजस्थान राज्य तथा केंद्र सरकार की भर्तियों, प्रवेश पत्रों, परीक्षा परिणामों और जनकल्याणकारी योजनाओं की आधिकारिक अधिसूचनाओं का विश्लेषण कर उन्हें सरल, स्पष्ट और पठनीय हिंदी में प्रस्तुत करती है।'
              : 'Welcome to sarkarivacancynews.com (https://sarkarivacancynews.com). We are an independent educational and career information portal dedicated to students and competitive exam aspirants across Rajasthan and India. Our editorial team reviews official recruitment notifications, admit cards, exam results, and public welfare schemes and summarizes them in clear, structured Hindi.'}
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{isHi ? 'हम क्या सेवाएं प्रदान करते हैं (What We Provide)' : 'What We Provide'}</span>
          </h2>
          <p>
            {isHi
              ? 'आधिकारिक भर्ती पीडीएफ कई बार 20 से 60 पृष्ठों के जटिल विधिक प्रारूप में होते हैं। sarkarivacancynews.com पर हम RPSC, RSSB (RSMSSB), राजस्थान पुलिस, राजस्थान हाई कोर्ट, SSC, रेलवे (RRB), IBPS एवं केंद्र सरकार के विभागों के मूल नोटिफिकेशन से महत्वपूर्ण बिंदु निकालकर अभ्यर्थियों के लिए आसान सारांश तैयार करते हैं:'
              : 'Official recruitment PDFs are often lengthy and complex. At sarkarivacancynews.com, we distill key details from RPSC, RSSB (RSMSSB), Rajasthan Police, High Court, SSC, RRB, IBPS, and Central Government notices into easy-to-verify guides:'}
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>{isHi ? 'नवीनतम राज्य और केंद्र सरकार की भर्ती अधिसूचनाएं, पात्रता व आयु सीमा (Latest Vacancy Notifications)' : 'Latest State & Central Government Vacancy Notifications, Eligibility & Age Limits'}</li>
            <li>{isHi ? 'परीक्षा तिथियां, विस्तृत परीक्षा पैटर्न और सिलेबस गाइड (Exam Dates, Pattern & Syllabus)' : 'Exam Dates, Detailed Exam Patterns & Syllabus Guides'}</li>
            <li>{isHi ? 'एडमिट कार्ड, उत्तर कुंजी एवं परिणाम डाउनलोड प्रक्रिया (Admit Cards, Answer Keys & Results)' : 'Admit Card, Answer Key & Exam Result Guides'}</li>
            <li>{isHi ? 'राजस्थान व केंद्र सरकार की छात्रवृत्ति व जनकल्याणकारी योजनाएं (Sarkari Yojana)' : 'Rajasthan & Central Government Scholarships and Public Welfare Schemes'}</li>
            <li>{isHi ? 'निःशुल्क ऑनलाइन Photo & Signature Resize Tool — RPSC, RSSB/SSO, SSC व UPSC आवेदन फॉर्म के लिए सटीक KB व पिक्सेल इमेज बनाने हेतु' : 'Free browser-based Photo & Signature Resize Tool tailored for RPSC, RSSB/SSO, SSC, and UPSC online forms'}</li>
          </ul>
        </section>

        <section className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{isHi ? 'संपादकीय एवं तथ्य-जांच नीति (Editorial & Fact-Checking Policy)' : 'Editorial & Fact-Checking Policy'}</span>
          </h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>{isHi ? 'केवल आधिकारिक स्रोत:' : 'Official Sources Only:'}</strong>{' '}
                {isHi
                  ? 'प्रत्येक पोस्ट प्रकाशित करने से पहले संबंधित विभाग की आधिकारिक वेबसाइट (.gov.in / .nic.in / .org.in) या राजपत्र/रोजगार समाचार से तिथियों, पदों की संख्या और पात्रता का मिलान किया जाता है।'
                  : 'Every post is cross-checked against official government portals (.gov.in / .nic.in / official boards) before publication.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>{isHi ? 'सीधे आधिकारिक लिंक:' : 'Direct Official Links:'}</strong>{' '}
                {isHi
                  ? 'हर लेख में संबंधित सरकारी पोर्टल और नोटिफिकेशन का सीधा लिंक उपलब्ध कराया जाता है ताकि अभ्यर्थी स्वयं मूल विज्ञापन की पुष्टि कर सकें।'
                  : 'Every article includes direct links to the official department website so candidates can verify original notifications independently.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>{isHi ? 'त्वरित त्रुटि सुधार (Correction Policy):' : 'Prompt Correction Policy:'}</strong>{' '}
                {isHi
                  ? 'यदि किसी भी लेख में कोई तिथि या विवरण बदला गया हो या अनजाने में कोई त्रुटि दिखे, तो पाठक हमें ईमेल कर सकते हैं — हमारी टीम 24 कार्य घंटों के भीतर उसकी जांच कर अपडेट करती है।'
                  : 'If an official board revises a schedule or a reader spots an error, our editorial team investigates and updates the article within 24 working hours.'}
              </span>
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{isHi ? 'हमारा उद्देश्य एवं पारदर्शिता (Mission & Independence)' : 'Our Mission & Independence'}</span>
          </h2>
          <p>
            {isHi
              ? 'हमारा लक्ष्य राजस्थान और देश के ग्रामीण व शहरी क्षेत्रों के अभ्यर्थियों तक सटीक, निष्पक्ष और समयबद्ध करियर सूचना पहुंचाना है। यह सेवा सभी पाठकों के लिए पूर्णतः निःशुल्क है और इसका संचालन Google AdSense विज्ञापनों के माध्यम से होता है।'
              : 'Our mission is to deliver accurate, unbiased, and timely career information to students across rural and urban India completely free of cost, supported transparently by Google AdSense advertising.'}
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>{isHi ? 'महत्वपूर्ण घोषणा:' : 'Important Notice:'}</strong>{' '}
              {isHi
                ? 'sarkarivacancynews.com (https://sarkarivacancynews.com) एक निजी व स्वतंत्र सूचनात्मक वेबसाइट है। हमारा राजस्थान सरकार, भारत सरकार, RPSC, RSSB या किसी भी सरकारी संस्था से कोई संबंध नहीं है। हम कभी भी किसी अभ्यर्थी से आवेदन शुल्क या नौकरी के नाम पर कोई राशि नहीं लेते।'
                : 'sarkarivacancynews.com (https://sarkarivacancynews.com) is a private, independent informational website with no affiliation to the Government of Rajasthan, Government of India, RPSC, RSSB, or any recruitment agency. We never collect application fees or money from candidates.'}
            </p>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{isHi ? 'संपादकीय टीम से संपर्क (Editorial Contact)' : 'Editorial Contact'}</span>
          </h2>
          <p>
            {isHi ? (
              <>
                संपादक / संचालक (Publisher): <strong>sarkarivacancynews.com Editorial Team (Rajasthan, India)</strong>। किसी भी सुझाव, भर्ती सुधार या शिकायत के लिए हमें ईमेल करें:{' '}
                <a href="mailto:rahulmathuriya7878@gmail.com" className="font-mono font-bold text-emerald-800 hover:underline">
                  rahulmathuriya7878@gmail.com
                </a>
              </>
            ) : (
              <>
                Publisher: <strong>sarkarivacancynews.com Editorial Team (Rajasthan, India)</strong>. For suggestions, corrections, or inquiries, email:{' '}
                <a href="mailto:rahulmathuriya7878@gmail.com" className="font-mono font-bold text-emerald-800 hover:underline">
                  rahulmathuriya7878@gmail.com
                </a>
              </>
            )}
          </p>
        </section>
      </div>
    </article>
  );
};
