import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import './products.css';

export const metadata: Metadata = {
  title: 'CAPOBELLO · Coming Soon | LOS CUTS',
  description: 'Changes are coming. A first glimpse of CAPOBELLO by Los Cuts. Texture powder, sea salt spray and a comb package — coming soon.',
};

export default function Products() {
  return (
    <main className="product-teaser">
      <header className="product-brand">
        <p>A NEW CHAPTER IN GROOMING</p>
        <span>CAPOBELLO</span>
        <p>BY LOS CUTS</p>
      </header>
      <section className="product-reveal" aria-labelledby="product-heading">
        <div className="product-glimpse" role="img" aria-label="A shadowed glimpse of the black and gold spray bottle, with the packaging concealed" />
        <div className="product-announcement">
          <p className="product-eyebrow">THE FIRST LOOK. NOT THE FULL REVEAL.</p>
          <h1 id="product-heading">CHANGES<br />ARE <em>COMING.</em></h1>
          <p className="product-message">We’ve been cooking up something new. <span aria-label="eyes">👀</span></p>
          <p className="product-coming">Coming Soon <span>— By Los Cuts</span></p>
        </div>
      </section>
      <section className="product-details" aria-labelledby="first-drop">
        <p className="product-eyebrow">ON THE HORIZON</p>
        <h2 id="first-drop">Your next styling essentials.</h2>
        <p>Texture powder. Sea salt spray. A comb to finish the look.</p>
        <p className="product-package">Coming as a package and individually.</p>
        <div className="product-follow">
          <p>Be here for the reveal.</p>
          <a className="gold-button" href="https://www.instagram.com/los_cuts90/" target="_blank" rel="noopener noreferrer">Follow Los Cuts <ArrowUpRight size={18} /></a>
          <a className="product-tiktok" href="https://www.tiktok.com/@loscuts90" target="_blank" rel="noopener noreferrer">Follow along on TikTok <ArrowUpRight size={15} /></a>
        </div>
      </section>
    </main>
  );
}
