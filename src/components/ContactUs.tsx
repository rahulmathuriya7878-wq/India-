'use client';

import React, { useState } from 'react';
import { LanguageMode } from '../types';
import { Mail, ArrowLeft, Send, MapPin, Clock, Globe, ShieldCheck, Copy, Check } from 'lucide-react';
import { copyTextToClipboard } from '../utils/shareUtils';

const CONTACT_EMAIL = 'rahulmath0508@gmail.com';

interface ContactUsProps {
  lang: LanguageMode;
  onBack: () => void;
}

export const ContactUs: React.FC<ContactUsProps> = ({ lang, onBack }) => {
  const isHi = lang === 'hi';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('भर्ती अपडेट या त्रुटि सुधार');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedType, setCopiedType] = useState<'email' | 'message' | null>(null);

  const buildMailBody = () =>
    `नाम / Name: ${name}\nईमेल / Email: ${email}\nविषय / Subject: ${subject}\n\nसंदेश / Message:\n${message}`;

  const buildMailtoHref = () => {
    const mailSubject = `[sarkarivacancynews.com] ${subject} - ${name}`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(buildMailBody())}`;
  };

  const handleCopy = async (type: 'email' | 'message') => {
    const text =
      type === 'email'
        ? CONTACT_EMAIL
        : `To: ${CONTACT_EMAIL}\nSubject: [sarkarivacancynews.com] ${subject} - ${name}\n\n${buildMailBody()}`;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setSubmitted(false);
    setCopiedType(null);
  };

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

      <header className="flex items-center gap-3 mb-4 border-b border-slate-200 pb-4">
        <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center font-bold shrink-0">
          <Mail className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {isHi ? 'संपर्क करें (Contact Us) – sarkarivacancynews.com' : 'Contact Us – sarkarivacancynews.com'}
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {isHi ? 'हमसे संपर्क करें | https://sarkarivacancynews.com' : 'Get in Touch | https://sarkarivacancynews.com'}
          </p>
        </div>
      </header>

      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-6">
        {isHi
          ? 'यदि आपके पास sarkarivacancynews.com (https://sarkarivacancynews.com) पर प्रकाशित किसी भर्ती अधिसूचना, परीक्षा तिथि, एडमिट कार्ड, परिणाम, कॉपीराइट/DMCA अनुरोध या गोपनीयता नीति से जुड़ा कोई प्रश्न या त्रुटि सुधार (Correction) सुझाव है, तो आप नीचे दिए गए ईमेल या फ़ॉर्म द्वारा हमसे सीधे संपर्क कर सकते हैं।'
          : 'If you have any question, correction request, copyright/DMCA notice, or privacy inquiry regarding sarkarivacancynews.com (https://sarkarivacancynews.com), please contact our editorial team using the email or form below.'}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div className="md:col-span-1 space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700">
          <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-200 pb-2">
            {isHi ? 'संपर्क विवरण (Contact Details)' : 'Contact Details'}
          </h2>

          <div className="flex items-start gap-2.5">
            <Mail className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="block text-slate-900 font-bold">{isHi ? 'आधिकारिक ईमेल (Email):' : 'Official Email:'}</strong>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-mono text-emerald-800 hover:underline break-all font-semibold">
                  {CONTACT_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('email')}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold rounded border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                  aria-label={isHi ? 'ईमेल कॉपी करें' : 'Copy email'}
                >
                  {copiedType === 'email' ? (
                    <>
                      <Check className="w-3 h-3" aria-hidden="true" />
                      <span>{isHi ? 'कॉपी' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>{isHi ? 'कॉपी' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Globe className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="block text-slate-900 font-bold">{isHi ? 'वेबसाइट (Website):' : 'Website:'}</strong>
              <a
                href="https://sarkarivacancynews.com/"
                className="text-sky-700 hover:underline break-all font-medium"
              >
                https://sarkarivacancynews.com
              </a>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="block text-slate-900 font-bold">{isHi ? 'स्थान (Location):' : 'Location:'}</strong>
              <span>Jaipur, Rajasthan, India</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="block text-slate-900 font-bold">{isHi ? 'प्रतिक्रिया समय (Response Time):' : 'Response Time:'}</strong>
              <span>{isHi ? 'सामान्यतः 24 से 48 कार्य घंटों के भीतर' : 'Usually within 24 to 48 working hours'}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-start gap-2 text-[11px] text-slate-600">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {isHi
                ? 'कृपया संपर्क करते समय अपना आधार नंबर, SSO पासवर्ड या बैंक ओटीपी कभी साझा न करें।'
                : 'Never share Aadhaar numbers, SSO passwords, or banking OTPs when contacting us.'}
            </span>
          </div>
        </div>

        <div className="md:col-span-2">
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center text-xl font-bold">✓</div>
              <h2 className="text-base font-bold text-emerald-900">
                {isHi ? 'आपका संदेश तैयार है!' : 'Your message is ready!'}
              </h2>
              <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                {isHi
                  ? `त्वरित उत्तर के लिए नीचे दिए गए बटन से अपना संदेश सीधे हमारी संपादकीय ईमेल (${CONTACT_EMAIL}) पर भेजें या संदेश कॉपी करके ईमेल करें।`
                  : `Send your prepared inquiry directly to our editorial email (${CONTACT_EMAIL}) or copy the message below.`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <a
                  href={buildMailtoHref()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition no-underline"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isHi ? 'ईमेल ऐप से भेजें' : 'Send via Email App'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('message')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-emerald-300 text-emerald-900 text-xs font-bold rounded-lg hover:bg-emerald-100 transition cursor-pointer"
                >
                  {copiedType === 'message' ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isHi ? 'संदेश कॉपी हो गया' : 'Message Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isHi ? 'संदेश कॉपी करें' : 'Copy Message'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 bg-white border border-slate-300 text-slate-800 text-xs font-bold rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  {isHi ? 'नया संदेश लिखें' : 'Write Another Message'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? 'आपका नाम (Your Name)' : 'Your Name'}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isHi ? 'पूरा नाम दर्ज करें' : 'Enter full name'}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? 'ईमेल आईडी (Email Address)' : 'Email Address'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-bold text-slate-700 mb-1">
                  {isHi ? 'विषय (Subject / Query Type)' : 'Subject / Query Type'}
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 bg-white"
                >
                  <option value="भर्ती अपडेट या त्रुटि सुधार">{isHi ? 'भर्ती अपडेट या त्रुटि सुधार (Editorial Correction)' : 'Recruitment Update or Correction'}</option>
                  <option value="कॉपीराइट / DMCA अनुरोध">{isHi ? 'कॉपीराइट / सामग्री हटाने का अनुरोध (Copyright / DMCA)' : 'Copyright / DMCA Removal Request'}</option>
                  <option value="तकनीकी सहायता (Website Issue)">{isHi ? 'तकनीकी सहायता (Website Issue)' : 'Technical Support'}</option>
                  <option value="गोपनीयता / सामान्य पूछताछ">{isHi ? 'गोपनीयता या अन्य सामान्य पूछताछ' : 'Privacy / General Inquiry'}</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700 mb-1">
                  {isHi ? 'विस्तृत संदेश (Detailed Message)' : 'Detailed Message'}
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isHi ? 'अपनी समस्या, पोस्ट का नाम या सुधार सुझाव यहां विस्तार से लिखें...' : 'Type your detailed message here...'}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600"
                ></textarea>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-sm cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHi ? 'संदेश तैयार करें' : 'Prepare Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </article>
  );
};
