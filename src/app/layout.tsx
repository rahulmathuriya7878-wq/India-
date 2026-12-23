import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { JetBrains_Mono, Noto_Sans_Devanagari, Plus_Jakarta_Sans } from 'next/font/google';
import '@/index.css';
import { PortalProvider } from '@/context/PortalContext';
import { PortalLayoutChrome } from '@/components/PortalLayoutChrome';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { DEFAULT_PRODUCTION_ORIGIN as SITE_URL } from '@/utils/seoCanonical';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  display: 'swap',
  variable: '--font-plus-jakarta',
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600', '700'],
  display: 'swap',
  variable: '--font-noto-devanagari',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Sarkari Vacancy News: Govt Jobs, Result & Admit Card 2026',
  description:
    'Latest UP, Rajasthan & Central Govt Jobs 2026, Admit Cards, Sarkari Results, Exam Dates, Admissions & Yojana updates at sarkarivacancynews.com.',
  keywords: [
    'sarkarivacancynews.com',
    'sarkari vacancy news',
    'up govt jobs',
    'up police recruitment',
    'uptet 2026',
    'rajasthan govt jobs',
    'rsmssb recruitment',
    'rpsc vacancy',
    'sarkari result',
    'admit card',
    'sarkari yojana',
    'rojgar samachar',
  ],
  authors: [{ name: 'sarkarivacancynews.com Portal' }],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  alternates: {
    types: {
      'application/rss+xml': [
        { url: '/rss.xml', title: 'sarkarivacancynews.com RSS Feed' },
      ],
    },
  },
  openGraph: {
    siteName: 'sarkarivacancynews.com',
    locale: 'hi_IN',
    type: 'website',
    title: 'sarkarivacancynews.com - Govt Job Notifications, Admit Cards & Sarkari Results',
    description:
      'UP, Rajasthan & Central Govt job alerts 2026: UP Police, UPTET, RSMSSB, RPSC, Admit Card, Sarkari Yojana & Sarkari Results.',
    images: [{ url: `${SITE_URL}/og-preview.png` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'sarkarivacancynews.com - Govt Job Notifications & Sarkari Results',
    description:
      'UP, Rajasthan & Central Govt job alerts: UP Police, UPTET, RSMSSB, RPSC, Admit Card, Sarkari Yojana & Sarkari Result.',
    images: [`${SITE_URL}/og-preview.png`],
  },
  other: {
    'google-site-verification': [
      'AkqUWtVgC1HPENLj_SBrFv7PcJ9i71wEK34SbAbQiT0',
      'lTKi1f0ZNHKY5XMyfOKA0U6GyrqfzVUXkfy_BVvC6I4',
      'bAKCo-Lc77-L8y34N_6hBGgCnBeCRLdCr8Ev1R6Wspc',
    ],
    'google-adsense-account': 'ca-pub-3176571184961509',
    'revisit-after': '1 days',
    'rating': 'general',
    'distribution': 'global',
  },
};

const BASE_GRAPH_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'sarkarivacancynews.com - Sarkari Job Alerts & Recruitment Portal',
      description:
        'Latest Uttar Pradesh, Rajasthan & Central Government Job Notifications, Admit Cards, Results, Exam Dates, and Sarkari Yojana.',
      inLanguage: ['hi-IN', 'en-US'],
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/?search={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'sarkarivacancynews.com',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/og-preview.png`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="hi"
      className={`${plusJakartaSans.variable} ${notoSansDevanagari.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head suppressHydrationWarning>
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap_index.xml" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <script
          async
          suppressHydrationWarning
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3176571184961509"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>
        <script
          id="base-graph-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(BASE_GRAPH_JSON_LD).replace(/</g, '\\u003c') }}
        />
        <ErrorBoundary>
          <PortalProvider>
            <PortalLayoutChrome>{children}</PortalLayoutChrome>
          </PortalProvider>
        </ErrorBoundary>
        <Script
          id="gtm-loader"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-KWS3CD98"
        />
        <Script id="gtm-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());`}
        </Script>
      </body>
    </html>
  );
}
