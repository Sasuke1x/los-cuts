import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import './products.css';

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.loscuts.com/Capbello' },
  openGraph: { title: 'CAPOBELLO™ — Coming Soon', description: 'We’ve been cooking up something new. Coming soon — By Los Cuts.', url: 'https://www.loscuts.com/Capbello', images: [{url:'https://www.loscuts.com/media/capobello-coming-soon.png',width:1122,height:1402}] },
  twitter: { card: 'summary_large_image', images: ['https://www.loscuts.com/media/capobello-coming-soon.png'] },
  title: 'CAPOBELLO · Coming Soon | LOS CUTS',
  description: 'Changes are coming. A first glimpse of CAPOBELLO by Los Cuts. Texture powder, sea salt spray and a comb package — coming soon.',
};

export default function Products() {
  return (
    <main className="product-teaser">
      <h1 className="sr-only">CAPOBELLO™ men’s grooming — Coming Soon</h1>
      <img className="product-launch-art" src="/media/capobello-coming-soon.png" alt="CAPOBELLO men’s grooming by Los Cuts. Coming soon. Changes are coming." width={1122} height={1402} fetchPriority="high" />
      <section className="product-details" aria-labelledby="first-drop">
        <p className="product-eyebrow">ON THE HORIZON</p>
        <h2 id="first-drop">Your next styling essentials.</h2>
        <p>Texture powder. Sea salt spray. A comb to finish the look.</p>
        <p className="product-package">Coming as a package and individually.</p>
        <div className="product-follow">
          <p>Be here for the reveal.</p>
          <a className="gold-button" href="https://www.instagram.com/loscuts90/" target="_blank" rel="noopener noreferrer">Follow Los Cuts <ArrowUpRight size={18} /></a>
          <a className="product-tiktok" href="https://www.tiktok.com/@loscuts90" target="_blank" rel="noopener noreferrer">Follow along on TikTok <ArrowUpRight size={15} /></a>
        </div>
      </section>
    </main>
  );
}
