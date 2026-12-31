import { Cinzel, Noto_Serif_Devanagari, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { CurrencyProvider } from '@/lib/currency';
import { SiteDataProvider } from '@/lib/site-data';
import SiteHeader from '@/components/SiteHeader';
import SideMenu from '@/components/SideMenu';
import SiteFooter from '@/components/SiteFooter';
import GlobalLoader from '@/components/GlobalLoader';
import AnalyticsBeacon from '@/components/AnalyticsBeacon';
import ConciergeWidget from '@/components/ConciergeWidget';
import ProfileCompletionPopup from '@/components/ProfileCompletionPopup';
import { pageMeta } from '@/lib/data';

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  display: 'swap'
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap'
});

const deva = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-deva',
  display: 'swap'
});

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
const siteUrl = configuredSiteUrl.startsWith('https://www.neelabhshivam.com')
  ? configuredSiteUrl
  : 'https://www.neelabhshivam.com';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: pageMeta.home.title,
    template: '%s | Karmic Ascension'
  },
  description: pageMeta.home.description,
  keywords: [
    'Vedic astrology',
    'Jyotish',
    'pending karma',
    'kundli',
    'numerology',
    'muhurat',
    'Vastu',
    'Neelabh Shivam',
    'Prayagraj'
  ],
  openGraph: {
    type: 'website',
    siteName: 'Karmic Ascension – Vedic Astrology™',
    title: pageMeta.home.title,
    description: pageMeta.home.description,
    url: siteUrl,
    images: ['/images/og-cover.svg']
  },
  twitter: {
    card: 'summary_large_image',
    title: pageMeta.home.title,
    description: pageMeta.home.description
  },
  icons: {
    icon: '/images/logo.webp',
    apple: '/images/logo.webp'
  }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FFFDF9'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${jakarta.variable} ${deva.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <CurrencyProvider>
          <AuthProvider>
            <SiteDataProvider>
              <div className="app-shell">
                <SideMenu />
                <div className="app-main">
                  <SiteHeader />
                  <main id="main-content">{children}</main>
                </div>
              </div>
              <SiteFooter />
              <ConciergeWidget />
              <ProfileCompletionPopup />
              <GlobalLoader />
              <AnalyticsBeacon />
            </SiteDataProvider>
          </AuthProvider>
        </CurrencyProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'ProfessionalService',
              name: 'Karmic Ascension – Vedic Astrology™',
              image: `${siteUrl}/images/og-cover.svg`,
              description: pageMeta.home.description,
              telephone: '+91-8736066349',
              email: 'karmicascension@neelabhshivam.com',
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Prayagraj',
                addressRegion: 'Uttar Pradesh',
                addressCountry: 'IN'
              },
              areaServed: ['IN', 'GB', 'US', 'AE', 'SG', 'CA', 'AU'],
              priceRange: '₹501 – ₹5,400 / US$35 – US$297',
              founder: {
                '@type': 'Person',
                name: 'Astro Neelabh Shivam Ji'
              }
            })
          }}
        />
      </body>
    </html>
  );
}