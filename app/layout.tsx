import { cms } from '../db/cms';
import type { Metadata } from 'next';
import { CtaTracking } from './cta-tracking';
import './globals.css';
import './fonts.css';
import './editorial.css';
import './service-pages.css';
import './showcase.css';
import SiteShell from './site-shell';
const sharingImage = new URL(
  '/og.png',
  process.env.SITE_URL ||
    'https://los-cuts-private-grooming.montythehokage.chatgpt.site',
).href;
export const metadata: Metadata = {
  openGraph: {
    type: 'website',
    siteName: 'LOS CUTS',
    title: 'LOS CUTS — Mobile & Shop Barber',
    description:
      'Premium grooming. Wherever you are. Book with Carlos in Winston-Salem and the Triad.',
    images: [
      {
        url: sharingImage,
        width: 1730,
        height: 909,
        alt: 'LOS CUTS crowned LC logo on forest green',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LOS CUTS — Mobile & Shop Barber',
    description: 'Premium grooming. Wherever you are.',
    images: [sharingImage],
  },
  title: 'LOS CUTS — Mobile & Shop Barber',
  description:
    'Premium grooming. Wherever you are. Mobile barbering with Carlos Ontiveros for homes, families, professionals, seniors, and events in Winston-Salem, Lewisville, Clemmons, Kernersville, and Advance.',
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SiteShell settings={cms().get('site', true)?.document}>
          {children}
        </SiteShell>
        <CtaTracking />
      </body>
    </html>
  );
}
