'use client';
import { useState } from 'react';
import { useGalleryWork } from '../use-gallery-work';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  categories,
  categoryNotes,
  type Work,
} from '../../content/gallery-types';
import { BOOKSY } from '../booking';
export default function Gallery({
  initialWork,
  cmsFields: f,
  embedded = false,
  expanded = true,
}: {
  initialWork: Work[];
  cmsFields?: any;
  embedded?: boolean;
  expanded?: boolean;
}) {
  const work = useGalleryWork(initialWork);
  const [category, setCategory] = useState('All Work'),
    [selected, setSelected] = useState<Work | null>(null);
  const defaultClips = [
    { id: 1, title: 'Texture and movement', categories: ['Shear & Texture'] },
    {
      id: 2,
      title: 'A closer look at the finish',
      categories: ['Shear & Texture'],
    },
    {
      id: 3,
      title: 'Fade and textured top',
      categories: ['Fades', 'Shear & Texture'],
    },
  ].filter((p) => category === 'All Work' || p.categories.includes(category));
  const clips = f
    ? f.clips.map((c: any, i: number) => ({ ...c, id: i, custom: true }))
    : defaultClips;
  const filtered = (embedded && !expanded ? work.slice(0, 3) : work).filter(
    (p) => category === 'All Work' || p.categories.includes(category),
  );
  function step(delta: number) {
    if (!selected) return;
    const i = filtered.findIndex((p) => p.id === selected.id);
    setSelected(filtered[(i + delta + filtered.length) % filtered.length]);
  }
  const Container = embedded ? 'section' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  return (
    <Container
      className={embedded ? 'work-page lc-home-portfolio' : 'work-page'}
      id={embedded ? 'gallery' : undefined}
      aria-label="Haircut gallery"
    >
      <div className="lc-page-heading">
        <Heading>
          {f?.heading ?? (embedded ? 'FEATURED WORK' : 'GALLERY')}
        </Heading>
        <p>{f?.subtitle ?? 'REAL CLIENTS. REAL RESULTS.'}</p>
      </div>
      <Tabs
        value={category}
        onValueChange={(v) => {
          setCategory(String(v));
          setSelected(null);
        }}
      >
        {!embedded && (
          <div className="work-tab-scroll">
            <TabsList aria-label="Haircut categories">
              {categories.map((c) => (
                <TabsTrigger value={c} key={c}>
                  {c}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        )}
        {categories.map((c) => (
          <TabsContent value={c} key={c}>
            {!embedded && (
              <div className="work-category-note">
                <p>
                  {f?.['category' + categories.indexOf(c)] ?? categoryNotes[c]}
                </p>
                <span>{filtered.length} photos</span>
              </div>
            )}
            {filtered.length ? (
              <div className="work-grid">
                {filtered.map((p, i) => (
                  <button
                    className={
                      embedded && i >= 3
                        ? 'work-tile lc-unfold-photo'
                        : 'work-tile'
                    }
                    key={p.id}
                    onClick={() => setSelected(p)}
                    aria-label={`View ${p.title}`}
                  >
                    <img
                      src={p.src}
                      alt={p.title}
                      loading={!embedded && i < 4 ? 'eager' : 'lazy'}
                      width={900}
                      height={1200}
                    />
                    <span>
                      <strong>{p.title}</strong>
                      <small>{p.categories.join(' · ')}</small>
                    </span>
                    <ArrowUpRight size={19} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="work-empty">
                <h2>{f?.emptyHeading ?? 'More work is on the way.'}</h2>
                <p>
                  {f?.emptyText ??
                    'Carlos is adding examples in this category. Explore All Work or ask him about the style you have in mind.'}
                </p>
                <button
                  className="outline-button"
                  onClick={() => setCategory('All Work')}
                >
                  {f?.emptyButton ?? 'See all work'}
                </button>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
      {!embedded && clips.length > 0 && (
        <section className="client-clips">
          <p className="kicker">{f?.clipsIntro ?? 'THE DETAILS IN MOTION'}</p>
          <h2>{f?.clipsHeading ?? 'A closer look.'}</h2>
          <div>
            {clips.map((c: any) => (
              <article key={c.id}>
                <video
                  controls
                  playsInline
                  muted
                  preload="none"
                  poster={
                    c.custom
                      ? c.image.src
                      : `/media/gallery/client-clip-${c.id}.jpg`
                  }
                  src={
                    c.custom
                      ? c.video
                      : `/media/gallery/client-clip-${c.id}.mp4`
                  }
                  aria-label={c.title}
                />
                <h3>{c.title}</h3>
              </article>
            ))}
          </div>
        </section>
      )}
      {(!embedded || expanded) && (
        <footer className="work-footer">
          <h2>{f?.footer ?? 'Your next cut starts here.'}</h2>
          <a className="gold-button" href={f?.bookingHref ?? BOOKSY}>
            {f?.button ?? 'Book on Booksy'} <ArrowUpRight size={17} />
          </a>
          <a href={f?.contactHref ?? '/connect'}>
            {f?.contactLabel ?? 'Connect with Carlos'}
          </a>
        </footer>
      )}
      <Dialog
        open={!!selected}
        onOpenChange={(v) => {
          if (!v) setSelected(null);
        }}
      >
        <DialogContent className="work-dialog">
          <DialogTitle>{selected?.title}</DialogTitle>
          <DialogDescription>
            {selected?.categories.join(' · ')}
          </DialogDescription>
          {selected && <img src={selected.src} alt={selected.title} />}
          <div className="work-dialog-nav">
            <button aria-label="Previous photo" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <a href={f?.bookingHref ?? BOOKSY}>
              {f?.bookPhoto ?? 'Book this kind of cut'}{' '}
              <ArrowUpRight size={16} />
            </a>
            <button aria-label="Next photo" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </Container>
  );
}
