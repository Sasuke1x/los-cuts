'use client';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import type { Work } from '../content/gallery-types';
export function Cinematic({
  watch,
  initialWork,
  f,
}: {
  f: Record<string, string>;
  watch: () => void;
  initialWork: Work[];
}) {
  const [work, setWork] = useState<Work[]>(
      initialWork.filter((p) => p.featured),
    ),
    [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false),
    [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    fetch('/api/gallery')
      .then((r) => (r.ok ? (r.json() as Promise<{ items: Work[] }>) : null))
      .then((d) => {
        const featured = d?.items?.filter((p: Work) => p.featured);
        if (featured) {
          setWork(featured);
          setIndex(0);
        }
      })
      .catch(() => {});
    return () => mq.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    if (paused || reduced || work.length < 2) return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % work.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, reduced, work.length]);
  function move(n: number) {
    if (!work.length) return;
    setPaused(true);
    setIndex((i) => (i + n + work.length) % work.length);
  }
  return (
    <section
      className="film-hero real-work-hero"
      aria-label="Real haircut work by Carlos"
    >
      <div className="hero-media">
        {work.map((p, i) => (
          <img
            key={p.id}
            src={p.src}
            alt={p.title}
            className={index === i ? 'current' : ''}
            aria-hidden={index !== i}
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : 'auto'}
          />
        ))}
      </div>
      <div className="hero-gradient" />
      <div className="hero-inner wrap">
        <p className="kicker">{f.eyebrow}</p>
        <h1>
          {f.heading}
          <br />
          <em>{f.secondLine}</em>
        </h1>
        <p className="hero-description">
          {f.intro}
          <br className="desktop-break" /> {f.detail}
        </p>
        <div className="hero-actions">
          <a className="gold-button" href={f.href}>
            {f.button} <ArrowUpRight size={18} />
          </a>
          <a className="outline-button" href={f.galleryHref}>
            {f.galleryLabel}
          </a>
        </div>
        <p className="hero-promise">{f.note}</p>
      </div>
      <div className="film-controls">
        <button onClick={() => move(-1)} aria-label="Previous haircut photo">
          <ChevronLeft size={16} />
        </button>
        <span className="hero-count">
          {work.length ? index + 1 : 0} / {work.length}
        </span>
        <button onClick={() => move(1)} aria-label="Next haircut photo">
          <ChevronRight size={16} />
        </button>
        {!reduced && (
          <button
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play photo rotation' : 'Pause photo rotation'}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}
        <button onClick={watch}>
          <Play size={13} /> {f.play}
        </button>
      </div>
    </section>
  );
}
