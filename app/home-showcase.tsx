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
import { useGalleryWork } from './use-gallery-work';
import { BOOKSY } from './booking';
import { type Work } from '../content/gallery-types';
export default function HomeShowcase({
  initialWork,
  cmsFields: f,
  heroOnly = false,
}: {
  initialWork: Work[];
  cmsFields?: any;
  heroOnly?: boolean;
}) {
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
  const work = useGalleryWork(initialWork);
  const photos = work.filter((p) => p.featured);
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false);
  const slideshowOrder = photos.map((photo) => photo.id).join(',');
  useEffect(() => {
    setIndex(0);
  }, [slideshowOrder]);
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
    <div className={heroOnly?undefined:"lc-home"}>
      <section className="lc-hero">
        <div className="lc-hero-photo">
          {photos.map((p, i) => (
            <img
              key={p.id}
              src={p.src}
              alt={p.title}
              className={index % photos.length === i ? 'active' : ''}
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
          <p className="lc-eyebrow" style={{whiteSpace:"pre-line"}}>
            {f?.eyebrow ?? 'PREMIUM GROOMING. WHEREVER YOU ARE.'}
          </p>
          <h1>
            {f ? (
              <>{f.heading.split('\n').map((line:string,i:number,lines:string[]) => <span key={i}>{i>0&&<br/>}{i===lines.length-1?<em>{line}</em>:line}</span>)}</>
            ) : (
              <>
                BRINGING
                <br />
                THE BEST
                <br />
                <em>OUT OF YOU.</em>
              </>
            )}
          </h1>
          <p className="lc-location" style={{whiteSpace:"pre-line"}}>
            {f?.location ?? 'SHOP · MOBILE BARBER · WINSTON-SALEM & BEYOND.'}
          </p>
          {(!f || (f.href && f.button)) && <a className="gold-button" href={f?.href ?? BOOKSY}>
            {f?.button || 'BOOK YOUR CUT'} <ArrowRight size={18} />
          </a>}
          <div className="lc-service-shortcuts">
            {(f?f.shortcuts.map((x:any,i:number)=>({...x,label:x.title,icon:[MapPin,Armchair,Users][i%3]})):[{icon:MapPin,label:'SHOP',detail:'Winston-Salem, NC',href:'/services'},{icon:Armchair,label:'MOBILE',detail:'I come to you',href:'/mobile'},{icon:Users,label:'EVENTS',detail:'Weddings, groups & more',href:'/events'}]).map((x:any,i:number)=><a key={i} href={x.href}><x.icon/><strong>{x.label}</strong><small>{x.detail}</small></a>)}
          </div>
          <div className="lc-values">
            {(f?f.values.map((x:any,i:number)=>({label:x.title,icon:[Crown,Diamond,Scissors][i%3]})):[{icon:Crown,label:'PRECISION'},{icon:Diamond,label:'EXCELLENCE'},{icon:Scissors,label:'CONFIDENCE'}]).map((x:any,i:number)=><span key={i}><x.icon/>{x.label}</span>)}
          </div>
          <p className="lc-signature">
            {f ? (
              <span style={{ whiteSpace: 'pre-line' }}>{f.signature}</span>
            ) : (
              <>
                More than a haircut.
                <br />
                It’s a lifestyle.
              </>
            )}
          </p>
        </div>
      </section>
      {!heroOnly && (
        <Gallery initialWork={initialWork} embedded expanded={galleryOpen} />
      )}
      <div
        ref={galleryThreshold}
        className="lc-gallery-edge"
        aria-hidden="true"
      />
      <noscript>
        <a className="outline-button" href="/gallery">
          Explore the gallery
        </a>
      </noscript>
    </div>
  );
}
