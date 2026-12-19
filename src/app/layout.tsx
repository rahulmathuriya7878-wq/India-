import type { Metadata, Viewport } from 'next';
import '@/index.css';
import { AuthProvider } from '@/context/AuthContext';
import { PortalProvider } from '@/context/PortalContext';
import { PortalLayoutChrome } from '@/components/PortalLayoutChrome';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { DEFAULT_PRODUCTION_ORIGIN as SITE_URL } from '@/utils/seoCanonical';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'sarkarivacancynews.com - Latest Govt Jobs, UP, Rajasthan & Sarkari Result Portal',
  description:
    'sarkarivacancynews.com: Latest UP Govt, Rajasthan & Central Govt job alerts, UP Police, UPTET, RSMSSB, RPSC, Admit Cards, Sarkari Yojana and Sarkari Results.',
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
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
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
    'bingbot': 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
  },
};

const BASE_GRAPH_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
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
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#application`,
      name: 'sarkarivacancynews.com Portal',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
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
    <html lang="hi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Noto+Sans+Devanagari:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap"
        />
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-KWS3CD98"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());`,
          }}
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3176571184961509"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(BASE_GRAPH_JSON_LD).replace(/</g, '\\u003c') }}
        />
      </head>
      <body>
        <ErrorBoundary>
          <AuthProvider>
            <PortalProvider>
              <PortalLayoutChrome>{children}</PortalLayoutChrome>
            </PortalProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
