import type { Metadata } from 'next';
import './globals.css';
import { Barlow, Source_Sans_3 } from 'next/font/google';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SetupNotice } from './components/SetupNotice';
import { DemoBar } from './components/DemoBar';
import { isConfigured } from '@/lib/env';
import { DEMO_ENABLED } from '@/lib/demo';
import { SITE_BASE } from '@/lib/site';
import { JsonLd } from './components/JsonLd';

export const dynamic = 'force-dynamic';

const heading = Barlow({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-heading', display: 'swap' });
const body = Source_Sans_3({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_BASE),
  title: 'SchildersConnect – vind de juiste schilder voor jouw schilderwerk',
  description:
    'Plaats gratis je schilderklus en ontvang reacties van gescreende schilders uit jouw regio. Je kiest zelf met wie je in contact komt.',
  applicationName: 'SchildersConnect',
  openGraph: {
    type: 'website',
    locale: 'nl_NL',
    siteName: 'SchildersConnect',
    url: '/',
    title: 'SchildersConnect – vind de juiste schilder voor jouw schilderwerk',
    description: 'Plaats gratis je schilderklus en ontvang reacties van gescreende schilders uit jouw regio.',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } as Metadata['robots'],
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${heading.variable} ${body.variable}`}>
      <body className={DEMO_ENABLED && isConfigured ? 'has-demo' : undefined}>
        <JsonLd data={[
          { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE_BASE}/#organisatie`, name: 'SchildersConnect', url: SITE_BASE, logo: `${SITE_BASE}/icon.svg`, areaServed: 'NL', description: 'Platform dat particulieren, bedrijven en VvE’s in contact brengt met gescreende schilders in heel Nederland.' },
          { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_BASE}/#website`, name: 'SchildersConnect', url: SITE_BASE, inLanguage: 'nl-NL', publisher: { '@id': `${SITE_BASE}/#organisatie` } },
        ]} />
        <Header />
        {!isConfigured && <SetupNotice />}
        <main>{children}</main>
        <Footer />
        {isConfigured && <DemoBar />}
      </body>
    </html>
  );
}
