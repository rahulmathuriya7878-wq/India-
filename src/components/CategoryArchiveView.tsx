'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Trash2,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { VacancyItem, LanguageMode } from '../types';
import { AdSection } from './AdSection';
import { AdSlotWrapper } from './AdSlotWrapper';
import { LastDateFilterBar } from './LastDateFilterBar';
import { useOptionalPortal } from '../context/PortalContext';
import { formatDisplayDate, getRecentPosts } from '../utils/dateUtils';
import { filterVacanciesByCategory, matchesVacancyCategory } from '../utils/categoryFilter';
import { generateCategoryArchiveFaqs } from '../utils/faqSchemaBuilder';
import {
  filterAndSortByLastDate,
  getPostLastDateMeta,
  getTodayIsoIST,
  type LastDateFilterMode,
  type LastDateSortMode,
  type LastDateState,
} from '../utils/lastDateFilter';
import { getCompactPostTitle, getFullPostTitle } from '../utils/titleUtils';

interface CategoryArchiveViewProps {
  categoryKey: string;
  categoryTitle: string;
  categoryTitleHi: string;
  vacancies: VacancyItem[];
  allVacancies: VacancyItem[];
  lang: LanguageMode;
  onSelectVacancy: (item: VacancyItem) => void;
  onClearCategory: () => void;
  onSelectCategory: (catKey: string) => void;
  isAdmin?: boolean;
  onDeleteVacancy?: (id: string) => void;
}

const ALL_CATEGORY_DEFINITIONS = [
  { key: 'latest_job', title: 'Latest Jobs', titleHi: 'सरकारी भर्तियां' },
  { key: 'admit_card', title: 'Admit Card', titleHi: 'प्रवेश पत्र' },
  { key: 'result', title: 'Results', titleHi: 'रिजल्ट' },
  { key: 'exam_date', title: 'Exam Date', titleHi: 'परीक्षा तिथि' },
  { key: 'news', title: 'Latest News', titleHi: 'लेटेस्ट न्यूज़' },
  { key: 'scheme', title: 'Sarkari Yojana', titleHi: 'सरकारी योजनाएं' },
  { key: 'answer_key', title: 'Answer Key', titleHi: 'उत्तर कुंजी' },
  { key: 'admission', title: 'Admission', titleHi: 'एडमिशन (Admission)' },
  { key: 'syllabus', title: 'Syllabus', titleHi: 'सिलेबस' },
] as const;

const CATEGORY_ARCHIVE_GUIDES: Record<
  string,
  {
    headingHi: string;
    headingEn: string;
    introHi: string;
    introEn: string;
    pointsHi: string[];
    pointsEn: string[];
  }
> = {
  answer_key: {
    headingHi: 'आधिकारिक उत्तर कुंजी (Answer Key) डाउनलोड एवं आपत्ति दर्ज करने की मार्गदर्शिका',
    headingEn: 'Official Answer Key Download & Online Objection Verification Guide',
    introHi:
      'परीक्षा आयोजित होने के बाद संबंधित भर्ती बोर्ड (जैसे RSSB, RPSC, SSC, RRB, UPPRPB) अपनी वेबसाइट पर प्रारंभिक उत्तर कुंजी (Provisional Answer Key) व मास्टर प्रश्न-पत्र जारी करता है। केवल आधिकारिक पोर्टल से डाउनलोड की गई PDF का ही मिलान करें।',
    introEn:
      'After an examination concludes, boards (such as RSSB, RPSC, SSC, RRB, UPPRPB) publish the Master Question Paper and Provisional Answer Key PDF on their official portals.',
    pointsHi: [
      'मास्टर प्रश्न-पत्र सेट से अपने प्रश्न क्रमांक और विकल्प का सटीक मिलान करें तथा नेगेटिव मार्किंग नियम (जैसे 1/3 या 1/4 अंक) के साथ संभावित स्कोर की गणना करें।',
      'यदि किसी उत्तर पर त्रुटि प्रतीत होती है, तो निर्धारित आपत्ति विंडो के भीतर ऑनलाइन लॉगिन (राजस्थान परीक्षाओं के लिए SSO ID व केंद्रीय परीक्षाओं के लिए बोर्ड पोर्टल) से आपत्ति दर्ज करें।',
      'प्रत्येक आपत्ति के साथ NCERT, RBSE अथवा मानक प्रामाणिक पुस्तक का स्पष्ट स्कैन पृष्ठ प्रमाण (PDF) अपलोड करना और निर्धारित शुल्क जमा करना आवश्यक होता है।',
      'आपत्तियों की विशेषज्ञ समिति द्वारा समीक्षा के बाद अंतिम उत्तर कुंजी (Final Answer Key) के साथ ही मेरिट लिस्ट व परिणाम घोषित किया जाता है।',
    ],
    pointsEn: [
      'Match your question numbers against the official Master Question Paper and apply the prescribed negative marking rule to estimate your raw score.',
      'Submit online objections only within the official objection window with scanned reference book proof and prescribed per-question fee.',
      'The final merit list and scorecard are prepared strictly based on the Final Answer Key reviewed by the subject expert committee.',
    ],
  },
  exam_date: {
    headingHi: 'आधिकारिक परीक्षा तिथि, शिफ्ट टाइमिंग एवं एडमिट कार्ड शेड्यूल की जांच कैसे करें?',
    headingEn: 'How to Verify Official Exam Dates, Shift Schedules & Admit Card Timelines',
    introHi:
      'किसी भी राज्य या केंद्रीय भर्ती परीक्षा की तैयारी में आधिकारिक परीक्षा कैलेंडर, शिफ्ट समय और एग्जाम सिटी इंटिमेशन स्लिप की सटीक जानकारी अत्यंत महत्वपूर्ण होती है।',
    introEn:
      'Tracking official exam calendars, shift timings, and exam city intimation slips helps candidates plan travel and final revision accurately.',
    pointsHi: [
      'परीक्षा तिथि से 7 से 10 दिन पहले संबंधित आयोग या बोर्ड (RPSC, RSSB, SSC, UPSC, RRB) द्वारा एग्जाम सिटी स्लिप जारी की जाती है।',
      'ई-एडमिट कार्ड सामान्यतः परीक्षा से 3 से 7 दिन पूर्व डाउनलोड के लिए उपलब्ध होते हैं — एडमिट कार्ड पर परीक्षा केंद्र कोड, रिपोर्टिंग समय और गेट क्लोजिंग टाइम अवश्य जांचें।',
      'यदि परीक्षा तिथि में कोई प्रशासनिक संशोधन होता है, तो सबसे पहले आयोग के आधिकारिक प्रेस नोट व इस सेक्शन के ताज़ा अपडेट में संशोधित तिथि प्रकाशित की जाती है।',
    ],
    pointsEn: [
      'Exam City Intimation Slips are usually published 7–10 days before the test date, followed by e-Admit Cards 3–7 days prior.',
      'Always verify reporting time, gate closing deadline, and allowed original Photo ID instructions printed on the admit card.',
    ],
  },
  admit_card: {
    headingHi: 'ई-एडमिट कार्ड डाउनलोड करने व परीक्षा केंद्र प्रवेश के अनिवार्य नियम',
    headingEn: 'Mandatory Guidelines for e-Admit Card Download & Exam Centre Entry',
    introHi:
      'राजस्थान SSO ID एवं उत्तर प्रदेश व केंद्रीय भर्ती बोर्ड (SSC, IBPS, UPPRPB, UPSC) की परीक्षाओं के लिए प्रवेश पत्र केवल ऑनलाइन माध्यम से जारी किए जाते हैं।',
    introEn:
      'Admit cards for Rajasthan SSO, UP, and Central Govt recruitments are released exclusively online on respective official portals.',
    pointsHi: [
      'प्रवेश पत्र डाउनलोड करते ही अपना नाम, पिता का नाम, जन्मतिथि, फोटो, हस्ताक्षर व परीक्षा केंद्र का पूरा पता जांच लें।',
      'परीक्षा केंद्र पर ई-एडमिट कार्ड के स्पष्ट प्रिंटआउट के साथ मूल वैध फोटो पहचान पत्र (आधार कार्ड/पैन कार्ड/वोटर आईडी) और 2 पासपोर्ट फोटो ले जाना अनिवार्य है।',
      'अधिकांश परीक्षाओं में प्रवेश द्वार परीक्षा प्रारंभ होने से 60 मिनट पहले बंद कर दिए जाते हैं, इसलिए कम से कम 90 मिनट पहले केंद्र पर पहुंचें।',
    ],
    pointsEn: [
      'Verify candidate name, date of birth, photo, signature, and exam venue immediately after downloading the e-Admit Card.',
      'Carry the printed Admit Card, an original photo ID proof, and 2 recent passport photographs at least 90 minutes before exam start.',
    ],
  },
  result: {
    headingHi: 'सरकारी परीक्षा परिणाम, कट-ऑफ मार्क्स एवं दस्तावेज सत्यापन (DV) प्रक्रिया',
    headingEn: 'Merit List PDF, Category Cut-Off & Document Verification Checklist',
    introHi:
      'बोर्ड द्वारा परिणाम जारी किए जाने पर योग्य अभ्यर्थियों की रोल नंबर सूची PDF और श्रेणीवार कट-ऑफ अंक आधिकारिक वेबसाइट पर अपलोड किए जाते हैं।',
    introEn:
      'Exam results are published as official Roll Number Merit List PDFs alongside category-wise cut-off marks and individual scorecards.',
    pointsHi: [
      'PDF मेरिट लिस्ट में Ctrl+F या सर्च विकल्प का उपयोग कर अपना रोल नंबर जांचें और जनरल, OBC, EWS, SC, ST व महिला वर्ग की कट-ऑफ का मिलान करें।',
      'प्रारंभिक या मुख्य परीक्षा में उत्तीर्ण अभ्यर्थियों को अगले चरण (PET/PST, टाइपिंग टेस्ट, इंटरव्यू या Document Verification) के लिए बुलाया जाता है।',
      'दस्तावेज सत्यापन के लिए 10वीं-12वीं/डिग्री की मूल अंकतालिका, जाति व मूल निवास प्रमाण पत्र तथा आवेदन फॉर्म की प्रति सुरक्षित तैयार रखें।',
    ],
    pointsEn: [
      'Search your Roll Number inside the Merit List PDF and review horizontal/vertical category cut-off marks.',
      'Keep original educational certificates, caste/domicile proofs, and application printout ready for Document Verification (DV).',
    ],
  },
  latest_job: {
    headingHi: 'सरकारी नौकरी ऑनलाइन आवेदन से पूर्व ध्यान रखने योग्य प्रमुख बिंदु',
    headingEn: 'Essential Pre-Application Checklist for Government Job Notifications',
    introHi:
      'उत्तर प्रदेश, राजस्थान एवं केंद्रीय विभागों में आवेदन करते समय पदवार पात्रता, आयु सीमा गणना तिथि और वन टाइम रजिस्ट्रेशन (OTR) की जांच करना आवश्यक है।',
    introEn:
      'Before applying for UP, Rajasthan, or Central Govt vacancies, verify post-wise qualification, age cut-off date, and OTR profile accuracy.',
    pointsHi: [
      'राजस्थान भर्तियों के लिए SSO ID पर OTR तथा UPSC/SSC/UP भर्तियों के लिए संबंधित आयोग पोर्टल पर सही आधार-सत्यापित प्रोफाइल का उपयोग करें।',
      'अंतिम तिथि के दिन सर्वर व्यस्त रहने की समस्या से बचने के लिए निर्धारित तिथि से कम से कम 4–5 दिन पहले आवेदन एवं शुल्क भुगतान पूरा करें।',
      'फोटो (20–50 KB) व हस्ताक्षर (10–20 KB) सही पिक्सेल में बनाने के लिए पोर्टल के निःशुल्क Photo & Signature Resize Tool का उपयोग कर सकते हैं।',
    ],
    pointsEn: [
      'Ensure your One Time Registration (OTR) / portal profile matches your 10th marksheet and Aadhaar details.',
      'Complete online submission and fee payment well before the final closing date to avoid portal congestion.',
    ],
  },
  scheme: {
    headingHi: 'सरकारी योजनाओं में आवेदन, जन आधार e-KYC एवं DBT लाभ जांच निर्देश',
    headingEn: 'Sarkari Yojana Eligibility, e-KYC & DBT Payment Verification Guide',
    introHi:
      'कल्याणकारी योजनाओं, छात्रवृत्ति और स्वरोजगार सब्सिडी का सीधा लाभ (DBT) समय पर प्राप्त करने के लिए आवेदक के दस्तावेज व बैंक लिंकिंग अपडेट होना जरूरी है।',
    introEn:
      'Timely scholarship and subsidy disbursement depends on Aadhaar-seeded DBT bank accounts and updated family/domicile records.',
    pointsHi: [
      'सुनिश्चित करें कि आपका बैंक खाता आधार कार्ड से लिंक (NPCI/DBT Enabled) है और नाम-जन्मतिथि आधार के अनुरूप है।',
      'राजस्थान की योजनाओं के लिए जन आधार कार्ड में परिवार के सभी सदस्यों का डेटा व केवाईसी तथा यूपी योजनाओं में पारिवारिक/निवास प्रमाण अपडेट रखें।',
      'आवेदन जमा करने के बाद प्राप्त रसीद संख्या (Application Reference No.) सुरक्षित रखें ताकि आधिकारिक पोर्टल पर स्टेटस ट्रैक किया जा सके।',
    ],
    pointsEn: [
      'Verify that your bank account is Aadhaar-seeded for Direct Benefit Transfer (DBT).',
      'Keep your Application Reference Number safely to track departmental verification status on the official .gov.in portal.',
    ],
  },
  news: {
    headingHi: 'सत्यापित भर्ती समाचार एवं तिथि संशोधन की आधिकारिक पुष्टि कैसे करें?',
    headingEn: 'How Portal Recruitment News & Date Extensions Are Verified',
    introHi:
      'भर्ती प्रक्रिया के दौरान अंतिम तिथि विस्तार, पद वृद्धि (Post Increase), परीक्षा स्थगन या छात्रवृत्ति संशोधन से जुड़े ताज़ा अपडेट सीधे विभागीय प्रेस नोट से प्रकाशित किए जाते हैं।',
    introEn:
      'All deadline extensions, vacancy amendments, and departmental press notes are cross-checked with official government portals.',
    pointsHi: [
      'हर समाचार पोस्ट में संबंधित विभाग की आधिकारिक .gov.in या .nic.in वेबसाइट का सीधा संदर्भ और अधिसूचना विवरण दिया जाता है।',
      'संशोधित अंतिम तिथि या नया शेड्यूल आने पर संबंधित मुख्य भर्ती पोस्ट एवं कैटेगरी सूची भी तुरंत अपडेट की जाती है।',
    ],
    pointsEn: [
      'Every news brief references the official departmental press note and .gov.in/.nic.in verification link.',
    ],
  },
  admission: {
    headingHi: 'विश्वविद्यालय प्रवेश, एंट्रेंस परीक्षा एवं काउंसलिंग आवेदन के मुख्य नियम',
    headingEn: 'University, Entrance & Diploma Admission Application Checklist',
    introHi:
      'IGNOU, CUET, JEE, NEET, पॉलिटेक्निक, ITI, B.Ed एवं राज्य विश्वविद्यालय प्रवेश प्रक्रिया में समय पर ऑनलाइन रजिस्ट्रेशन, दस्तावेज अपलोड और काउंसलिंग चॉइस लॉकिंग बेहद जरूरी होती है।',
    introEn:
      'Timely online registration, document verification, and counselling choice locking are essential for University, Diploma, and Entrance Admissions.',
    pointsHi: [
      'आवेदन करने से पूर्व संबंधित विश्वविद्यालय या NTA/बोर्ड की पात्रता (न्यूनतम अंक, विषय व आयु सीमा) तथा कोर्स शुल्क की पुष्टि अवश्य करें।',
      'फॉर्म भरते समय अपनी 10वीं/12वीं की अंकतालिका, आधार कार्ड, जाति/EWS/निवास प्रमाण पत्र (नवीनतम वित्तीय वर्ष का) और पासपोर्ट फोटो-सिग्नेचर तैयार रखें।',
      'प्रवेश परीक्षा या मेरिट सूची जारी होने के बाद निर्धारित तिथियों के भीतर ऑनलाइन काउंसलिंग व सीट लॉकिंग प्रक्रिया पूरी करें।',
    ],
    pointsEn: [
      'Verify minimum percentage, subject eligibility, and course fee structure from the official admission brochure before applying.',
      'Keep educational marksheets, Aadhaar, updated category/domicile certificates, and scanned photo/signature ready.',
    ],
  },
};

export const CategoryArchiveView: React.FC<CategoryArchiveViewProps> = ({
  categoryKey,
  categoryTitle,
  categoryTitleHi,
  vacancies,
  allVacancies,
  lang,
  onSelectVacancy,
  onClearCategory,
  onSelectCategory,
  isAdmin = false,
  onDeleteVacancy,
}) => {
  const isHi = lang === 'hi';
  const portal = useOptionalPortal();
  const [localFilter, setLocalFilter] = useState<LastDateFilterMode>('all');
  const [localBeforeDate, setLocalBeforeDate] = useState<string>('');
  const [localSort, setLocalSort] = useState<LastDateSortMode>('newest');
  const [localFilterOpen, setLocalFilterOpen] = useState<boolean>(false);

  const lastDateFilter = portal?.lastDateFilter ?? localFilter;
  const setLastDateFilter = portal?.setLastDateFilter ?? setLocalFilter;
  const lastDateBefore = portal?.lastDateBefore ?? localBeforeDate;
  const setLastDateBefore = portal?.setLastDateBefore ?? setLocalBeforeDate;
  const lastDateSort = portal?.lastDateSort ?? localSort;
  const setLastDateSort = portal?.setLastDateSort ?? setLocalSort;
  const isLastDateFilterOpen = portal?.isLastDateFilterOpen ?? localFilterOpen;
  const setIsLastDateFilterOpen = portal?.setIsLastDateFilterOpen ?? setLocalFilterOpen;
  const resetLastDateFilters =
    portal?.resetLastDateFilters ??
    (() => {
      setLocalFilter('all');
      setLocalBeforeDate('');
      setLocalSort('newest');
    });

  const isSchemeArchive = categoryKey === 'scheme';

  const isLastDateFilterActive =
    !isSchemeArchive &&
    (lastDateFilter !== 'all' || lastDateBefore !== '' || lastDateSort !== 'newest');

  const strictCategoryVacancies = useMemo(
    () => vacancies.filter((item) => matchesVacancyCategory(item, categoryKey)),
    [vacancies, categoryKey]
  );

  const todayIso = useMemo(() => getTodayIsoIST(), []);

  const filteredCategoryEntries = useMemo(() => {
    if (isSchemeArchive) {
      return strictCategoryVacancies.map((item) => ({
        item,
        meta: getPostLastDateMeta(item, todayIso),
      }));
    }
    return filterAndSortByLastDate(strictCategoryVacancies, {
      filterMode: lastDateFilter,
      beforeDate: lastDateBefore,
      sortMode: lastDateSort,
      todayIso,
    });
  }, [isSchemeArchive, strictCategoryVacancies, lastDateFilter, lastDateBefore, lastDateSort, todayIso]);

  const getStatusTextClass = (state: LastDateState): string => {
    switch (state) {
      case 'today':
      case 'closing_soon':
        return 'text-amber-700';
      case 'closed':
        return 'text-rose-700';
      case 'open':
      case 'ongoing':
        return 'text-[#15803d]';
      default:
        return 'text-slate-600';
    }
  };

  // Only list categories that currently have published posts so users & crawlers never hit empty archives
  const activeSections = ALL_CATEGORY_DEFINITIONS.filter(
    (sec) => sec.key === categoryKey || filterVacanciesByCategory(allVacancies, sec.key).length > 0
  );

  const recentPosts = useMemo(
    () => getRecentPosts(allVacancies, { limit: 10 }),
    [allVacancies]
  );

  return (
    <div className="w-full space-y-6">
      {/* Category Archive Header Card */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 headlight">
            {isHi ? categoryTitleHi : categoryTitle}
          </h1>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            {categoryKey === 'scheme'
              ? (isHi
                  ? 'उत्तर प्रदेश, राजस्थान एवं केंद्र सरकार की सभी जनकल्याणकारी योजनाओं, छात्रवृत्ति, लोन सब्सिडी, पात्रता शर्तें, आवश्यक दस्तावेज व ऑनलाइन आवेदन की संपूर्ण जानकारी।'
                  : 'Complete details of Uttar Pradesh, Rajasthan & Central Government welfare schemes, scholarships, subsidies, eligibility, documents, and online apply portals.')
              : categoryKey === 'answer_key'
              ? (isHi
                  ? 'राज्य एवं केंद्रीय भर्ती परीक्षाओं की आधिकारिक उत्तर कुंजी (Answer Key PDF), मास्टर प्रश्न-पत्र, ऑनलाइन आपत्ति तिथियां, शुल्क एवं आधिकारिक पोर्टल लिंक्स।'
                  : 'Official Answer Keys, Master Question Papers, online objection schedules, fees, and direct portal links for State & Central Govt examinations.')
              : categoryKey === 'admission'
              ? (isHi
                  ? 'सभी प्रमुख विश्वविद्यालयों (IGNOU, CUET, राज्य विश्वविद्यालय), पॉलिटेक्निक, B.Ed/D.El.Ed व राष्ट्रीय प्रवेश परीक्षाओं के ऑनलाइन एडमिशन फॉर्म, पात्रता, शुल्क व अंतिम तिथि।'
                  : 'Latest University, Entrance Exam, Polytechnic, B.Ed & Online Admission forms with eligibility, fee structure, dates, and official apply links.')
              : (isHi
                  ? `${categoryTitleHi} से संबंधित सभी सत्यापित सूचनाएं, पात्रता विवरण, महत्वपूर्ण तिथियां एवं आधिकारिक पोर्टल लिंक्स।`
                  : `All verified notifications, eligibility summaries, important dates, and official portal links under ${categoryTitle}.`)}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-center flex-wrap shrink-0">
          <button
            type="button"
            onClick={onClearCategory}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isHi ? 'सभी अपडेट्स देखें' : 'View All Updates'}</span>
          </button>
        </div>
      </div>

      {/* 2-Column Desktop Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Posts Archive List */}
        <div className="lg:col-span-8 space-y-4">
          {!isSchemeArchive && strictCategoryVacancies.length > 0 && (
            <LastDateFilterBar
              vacancies={strictCategoryVacancies}
              lang={lang}
              isOpen={isLastDateFilterOpen}
              onClose={() => setIsLastDateFilterOpen(false)}
              filterMode={lastDateFilter}
              onChangeFilterMode={setLastDateFilter}
              beforeDate={lastDateBefore}
              onChangeBeforeDate={setLastDateBefore}
              sortMode={lastDateSort}
              onChangeSortMode={setLastDateSort}
              onReset={resetLastDateFilters}
              filteredCount={filteredCategoryEntries.length}
            />
          )}

          {filteredCategoryEntries.length > 0 ? (
            <div className="space-y-4">
              {filteredCategoryEntries.map(({ item, meta }) => {
                const title = getFullPostTitle(item, isHi);
                const compactTitle = getCompactPostTitle(item, isHi);
                const fallbackDate =
                  item.importantDates?.examDate ||
                  item.importantDates?.admitCardDate ||
                  item.importantDates?.resultDate ||
                  formatDisplayDate(item.updatedAt || item.createdAt);

                return (
                  <article
                    key={item.id}
                    className="inside-article job-archive-card bg-white p-3.5 sm:p-5 border border-slate-200 shadow-xs rounded-md hover:border-slate-300 transition-all min-w-0 max-w-full overflow-hidden"
                  >
                    <header className="entry-header space-y-2">
                      {isAdmin && (
                        <div className="mb-2 p-2 bg-amber-50 border border-amber-200 rounded flex items-center justify-between text-xs">
                          <span className="font-bold text-amber-900 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                            <span>एडमिन कंट्रोल्स</span>
                          </span>
                          <div className="flex items-center gap-2">
                            {onDeleteVacancy && (
                              <button
                                type="button"
                                onClick={() => onDeleteVacancy(item.id)}
                                className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded flex items-center gap-1 transition cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                <span>डिलीट करें</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      <h2 className="entry-title leading-snug">
                        <a
                          href={`/${encodeURIComponent(item.id)}`}
                          title={title}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            onSelectVacancy(item);
                          }}
                          className="post-title-link transition cursor-pointer line-clamp-2 no-underline"
                          style={{ color: '#0066cc', textDecoration: 'none' }}
                        >
                          {compactTitle}
                        </a>
                      </h2>

                      {(meta.state !== 'none' || fallbackDate || item.organization) && (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold text-slate-600 pt-0.5">
                          {item.organization && (
                            <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800 font-bold">
                              {item.organization}
                            </span>
                          )}
                          {item.totalPosts && String(item.totalPosts).trim() !== '' && String(item.totalPosts) !== 'विभिन्न पद' && (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#15803d] font-bold">
                              {typeof item.totalPosts === 'number'
                                ? `${item.totalPosts} ${isHi ? 'पद' : 'Posts'}`
                                : item.totalPosts}
                            </span>
                          )}
                          {meta.state !== 'none' ? (
                            <span className="tabular-nums text-slate-700">
                              {item.category === 'answer_key'
                                ? (isHi ? 'आपत्ति अंतिम तिथि:' : 'Objection Last Date:')
                                : (isHi ? 'अंतिम तिथि:' : 'Last Date:')}{' '}
                              {meta.displayDate}{' '}
                              <span className={getStatusTextClass(meta.state)}>
                                ({isHi ? meta.statusLabelHi : meta.statusLabelEn})
                              </span>
                            </span>
                          ) : (
                            fallbackDate && (
                              <span className="tabular-nums">
                                {isHi ? 'अपडेट/तिथि:' : 'Date:'} {fallbackDate}
                              </span>
                            )
                          )}
                        </div>
                      )}

                      {(item.briefSummaryHi || item.descriptionHi || item.briefSummary || item.description) && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3 pt-1">
                          {isHi
                            ? item.briefSummaryHi || item.descriptionHi || item.briefSummary || item.description
                            : item.briefSummary || item.description || item.briefSummaryHi || item.descriptionHi}
                        </p>
                      )}

                      <div className="pt-1 flex items-center justify-between gap-2 text-xs">
                        {item.qualificationDetailsHi && (
                          <span className="text-slate-500 line-clamp-1">
                            {isHi ? 'योग्यता/पात्रता: ' : 'Eligibility: '}
                            <strong className="text-slate-700 font-semibold">{item.qualificationDetailsHi}</strong>
                          </span>
                        )}
                        <a
                          href={`/${encodeURIComponent(item.id)}`}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            onSelectVacancy(item);
                          }}
                          className="text-[#15803d] hover:underline font-bold shrink-0 ml-auto"
                        >
                          {isHi ? 'विवरण देखें →' : 'View Details →'}
                        </a>
                      </div>
                    </header>
                  </article>
                );
              })}
            </div>
          ) : isLastDateFilterActive && strictCategoryVacancies.length > 0 ? (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {isHi
                  ? 'चुनी गई अंतिम तिथि सीमा में इस श्रेणी की कोई पोस्ट नहीं मिली।'
                  : 'No posts in this category match the selected last date filter.'}
              </p>
              <button
                type="button"
                onClick={resetLastDateFilters}
                className="px-4 py-2 rounded-lg bg-[#15803d] text-white text-xs font-bold hover:bg-[#166534] transition cursor-pointer"
              >
                {isHi ? 'अंतिम तिथि फ़िल्टर रीसेट करें' : 'Reset Last Date Filter'}
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {isHi ? 'इस श्रेणी में वर्तमान में कोई पोस्ट उपलब्ध नहीं है।' : 'No posts found in this category.'}
              </p>
              <button
                type="button"
                onClick={onClearCategory}
                className="px-4 py-2 rounded-lg bg-[#15803d] text-white text-xs font-bold hover:bg-[#166534] transition cursor-pointer"
              >
                {isHi ? 'सभी सरकारी भर्तियां एवं परिणाम देखें' : 'View All Vacancies & Updates'}
              </button>
            </div>
          )}

          {/* Only serve ads when meaningful publisher content exists (never on empty/thin archives) */}
          {filteredCategoryEntries.length >= 2 && (
            <div className="pt-2">
              <AdSlotWrapper
                height={130}
                ariaLabel={isHi ? 'विज्ञापन (Advertisement)' : 'Advertisement'}
              >
                <AdSection slot="3785509362" minHeight={90} embedded />
              </AdSlotWrapper>
            </div>
          )}

          {/* Visible Category Editorial FAQs aligned with FAQPage JSON-LD */}
          {strictCategoryVacancies.length > 0 && (() => {
            const catFaqs = generateCategoryArchiveFaqs(categoryKey, allVacancies, lang);
            if (catFaqs.length === 0) return null;
            return (
              <section className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#15803d] shrink-0" aria-hidden="true" />
                  <span>
                    {isHi
                      ? `${categoryTitleHi} — महत्वपूर्ण प्रश्न एवं उत्तर (FAQs)`
                      : `${categoryTitle} — Frequently Asked Questions`}
                  </span>
                </h2>
                <div className="divide-y divide-slate-100">
                  {catFaqs.map((faq, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                        {idx + 1}. {isHi ? faq.qHi || faq.q : faq.q || faq.qHi}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {isHi ? faq.aHi || faq.a : faq.a || faq.aHi}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Category Editorial Guide to ensure substantial, helpful context on every archive */}
          {(() => {
            const guide = CATEGORY_ARCHIVE_GUIDES[categoryKey] || CATEGORY_ARCHIVE_GUIDES.latest_job;
            if (!guide) return null;
            const points = isHi ? guide.pointsHi : guide.pointsEn;
            return (
              <section className="bg-slate-50 rounded-xl p-5 border border-slate-200 shadow-xs space-y-2.5">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {isHi ? guide.headingHi : guide.headingEn}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {isHi ? guide.introHi : guide.introEn}
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700">
                  {points.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </section>
            );
          })()}
        </div>

        {/* Right Column: Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          {/* 1. Active Category Sections Filter */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2 mb-3 headlight">
              {isHi ? 'मुख्य सेक्शंस' : 'Important Sections'}
            </h3>
            <div className="space-y-1.5">
              {activeSections.map((sec) => {
                const isCurrent = categoryKey === sec.key;
                return (
                  <a
                    key={sec.key}
                    href={`/?category=${encodeURIComponent(sec.key)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onSelectCategory(sec.key);
                    }}
                    className={`no-link-color w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      isCurrent
                        ? 'bg-[#15803d] !text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#15803d]'
                    }`}
                  >
                    <span>{isHi ? sec.titleHi : sec.title}</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* 2. Recent Posts Widget */}
          <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-xs">
            <h3
              className="text-xs font-extrabold uppercase tracking-wider text-[#0056b3] border-b border-blue-200 pb-2 mb-3 flex items-center gap-1.5"
              style={{ color: '#0056b3' }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#0056b3] inline-block shrink-0" aria-hidden="true" />
              <span className="text-[#0056b3]">{isHi ? 'हाल ही की पोस्ट (Recent Posts)' : 'Recent Posts'}</span>
            </h3>
            <ul className="divide-y divide-blue-50">
              {recentPosts.map((post) => {
                const fullTitle = getFullPostTitle(post, isHi);
                const compactTitle = getCompactPostTitle(post, isHi, 72);
                return (
                <li key={post.id} className="py-2.5 first:pt-0 last:pb-0">
                  <a
                    href={`/${encodeURIComponent(post.id)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onSelectVacancy(post);
                    }}
                    className="text-left text-xs font-bold text-[#0056b3] hover:text-blue-900 hover:underline transition line-clamp-2 cursor-pointer leading-snug group block"
                    style={{ color: '#0056b3' }}
                    title={fullTitle}
                  >
                    <span className="text-[#0056b3] group-hover:text-blue-900 group-hover:underline">
                      {compactTitle}
                    </span>
                  </a>
                </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
