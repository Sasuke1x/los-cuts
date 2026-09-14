'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  MapPin,
  Armchair,
  Users,
  Crown,
  Diamond,
  Scissors,
  Play,
  Pause,
} from 'lucide-react';
import Gallery from './gallery/gallery-client';
import './gallery/gallery.css';
import { BOOKSY } from './booking';
import { type Work } from '../content/gallery-types';
export default function HomeShowcase({ initialWork }: { initialWork: Work[] }) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const galleryThreshold = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (galleryOpen) return;
    let previousY = window.scrollY;
    function revealOnScroll() {
      const movingDown = window.scrollY > previousY;
      previousY = window.scrollY;
      const edge = galleryThreshold.current?.getBoundingClientRect();
      if (movingDown && edge && edge.top < window.innerHeight - 40) {
        setGalleryOpen(true);
      }
    }
    window.addEventListener('scroll', revealOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', revealOnScroll);
  }, [galleryOpen]);
  const photos = initialWork.filter((p) => p.featured);
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false);
  useEffect(() => {
    if (
      paused ||
      photos.length < 2 ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const t = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % photos.length);
    }, 5500);
    return () => clearInterval(t);
  }, [paused, photos.length]);
  return (
    <main className="lc-home">
      <section className="lc-hero">
        <div className="lc-hero-photo">
          {photos.map((p, i) => (
            <img
              key={p.id}
              src={p.src}
              alt={p.title}
              className={index === i ? 'active' : ''}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          ))}
          {photos.length === 0 && (
            <img
              className="active"
              src="/media/booksy-profile.jpg"
              alt="Haircut by Carlos"
            />
          )}
          <button
            className="lc-pause"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Resume photos' : 'Pause photos'}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div>
        <div className="lc-hero-copy">
          <p className="lc-eyebrow">
            PREMIUM GROOMING.
            <br />
            WHEREVER YOU ARE.
          </p>
          <h1>
            MORE THAN
            <br />A HAIRCUT.
            <br />
            <em>IT’S A LIFESTYLE.</em>
          </h1>
          <p className="lc-location">
            SHOP · MOBILE BARBER
            <br />
            WINSTON-SALEM & BEYOND.
          </p>
          <a className="gold-button" href={BOOKSY}>
            BOOK YOUR CUT <ArrowRight size={18} />
          </a>
          <div className="lc-service-shortcuts">
            {[
              {
                icon: MapPin,
                label: 'SHOP',
                detail: 'Winston-Salem, NC',
                href: '/services',
              },
              {
                icon: Armchair,
                label: 'MOBILE',
                detail: 'I come to you',
                href: '/mobile',
              },
              {
                icon: Users,
                label: 'EVENTS',
                detail: 'Weddings, groups & more',
                href: '/events',
              },
            ].map((x) => (
              <a key={x.label} href={x.href}>
                <x.icon />
                <strong>{x.label}</strong>
                <small>{x.detail}</small>
              </a>
            ))}
          </div>
          <div className="lc-values">
            {[
              { icon: Crown, label: 'PRECISION' },
              { icon: Diamond, label: 'EXCELLENCE' },
              { icon: Scissors, label: 'CONFIDENCE' },
            ].map((x) => (
              <span key={x.label}>
                <x.icon />
                {x.label}
              </span>
            ))}
          </div>
          <p className="lc-signature">
            Bringing the best
            <br />
            out of you.
          </p>
        </div>
      </section>
      <section className="lc-featured">
        <div className="lc-page-heading">
          <h2>FEATURED WORK</h2>
          <p>REAL CLIENTS. REAL RESULTS.</p>
        </div>
        <div>
          {photos.slice(0, 3).map((p) => (
            <a key={p.id} href="/gallery">
              <img src={p.src} alt={p.title} loading="lazy" />
            </a>
          ))}
        </div>
      </section>
      <div ref={galleryThreshold} className="lc-gallery-threshold">
        {!galleryOpen && (
          <button
            onClick={() => setGalleryOpen(true)}
            aria-controls="gallery"
            aria-expanded={false}
          >
            Keep scrolling to explore <span aria-hidden="true">↓</span>
          </button>
        )}
      </div>
      {galleryOpen && (
        <div className="lc-gallery-reveal">
          <Gallery initialWork={initialWork} embedded />
        </div>
      )}
      <noscript>
        <a className="outline-button" href="/gallery">
          Explore the gallery
        </a>
      </noscript>
    </main>
  );
}
