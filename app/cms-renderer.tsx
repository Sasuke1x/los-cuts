'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  MapPin,
  Armchair,
  Users,
  Crown,
  Diamond,
  Scissors,
  House,
  BatteryCharging,
  Play,
  Mail,
  Phone,
  MessageCircle,
  ChevronRight,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import type { PageDocument, Section, ImageValue } from '../content/cms';
import type { Work } from '../content/gallery-types';
import type { SiteMedia } from '../content/site-media';
import { BOOKSY, Booking } from './booking';
import Experience from './experience';
import HomeShowcase from './home-showcase';
import Gallery from './gallery/gallery-client';
import './commerce.css';
import './gallery/gallery.css';
import './connect/connect.css';
import './recommended-tools/tools.css';
import './cms-public.css';
const classes: Record<string, string> = {
  home: 'lc-home',
  about: 'lc-narrow lc-about',
  services: 'lc-narrow lc-services',
  mobile: 'service-destination lc-mobile',
  events: 'service-destination',
  gallery: '',
  connect: 'connect-hub',
  items: 'commerce-page',
  capobello: 'commerce-page',
  'recommended-tools': 'tools-page',
};
function Photo({
  value,
  fallback,
  className,
}: {
  value: ImageValue;
  fallback?: ImageValue;
  className?: string;
}) {
  const p = value?.src ? value : fallback;
  return p?.src ? (
    <img className={className} src={p.src} alt={p.alt} loading="lazy" />
  ) : null;
}
function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <span key={i}>
          {i > 0 && <br />}
          {line}
        </span>
      ))}
    </>
  );
}
function Action({ label, href }: { label: string; href: string }) {
  return label && href ? (
    <a className="gold-button" href={href}>
      {label}
      <ArrowUpRight size={18} />
    </a>
  ) : null;
}
function Links({ items }: { items: any[] }) {
  return (
    <>
      {items.map((x, i) => (
        <a key={i} href={x.href} className="hub-action">
          <span>
            <strong>{x.title}</strong>
            {x.detail && <small>{x.detail}</small>}
          </span>
          <ArrowUpRight size={18} />
        </a>
      ))}
    </>
  );
}
function Tools({ f }: { f: any }) {
  const [category, setCategory] = useState('All tools');
  const categories = [
    'All tools',
    ...new Set<string>(f.products.map((x: any) => x.category)),
  ];
  const featured = f.products[0];
  const showFeatured =
    featured && (category === 'All tools' || category === featured.category);
  const products = f.products
    .slice(1)
    .filter((x: any) => category === 'All tools' || x.category === category);
  return (
    <>
      <header>
        <p className="tools-kicker">{f.eyebrow}</p>
        <h1>{f.heading}</h1>
        <p>{f.subtitle}</p>
      </header>
      <p className="tools-disclosure">{f.disclosure}</p>
      {showFeatured && (
        <article className="tool-featured">
          <div>
            <p className="tools-kicker">{f.featuredLabel}</p>
            <h2>{featured.name}</h2>
            <p>{featured.color}</p>
            <p className="tool-color-note">{f.featuredNote}</p>
            <a
              className="gold-button"
              href={featured.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              {f.featuredButton}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <Photo value={featured.image} />
        </article>
      )}
      <div
        className="tools-filters"
        role="group"
        aria-label="Filter tools by category"
      >
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="tools-count" role="status">
        {products.length + (showFeatured ? 1 : 0)} tools · {category}
      </p>
      <div className="tools-grid">
        {products.map((x: any, i: number) => (
          <article className="tool-card" key={i}>
            <Photo value={x.image} />
            <div>
              <p className="tool-category">{x.category}</p>
              <h2>{x.name}</h2>
              <p>{x.color}</p>
              <a
                href={x.href}
                target="_blank"
                rel="sponsored noopener noreferrer"
              >
                {f.productButton}
                <ArrowUpRight size={15} />
              </a>
            </div>
          </article>
        ))}
      </div>
      <footer className="tools-footer">
        <Links items={f.links} />
      </footer>
    </>
  );
}
function Film({ f, media }: { f: any; media: SiteMedia }) {
  const [playing, setPlaying] = useState(false);
  return (
    <section className={`hub-film ${playing ? 'is-playing' : ''}`}>
      {playing ? (
        <video
          controls
          autoPlay
          playsInline
          src={f.video || media.welcome.src}
          poster={f.image.src || media.cover.src}
        />
      ) : (
        <button
          onClick={() => setPlaying(true)}
          aria-label={f.button || 'Play introduction'}
        >
          <Photo value={f.image} fallback={media.cover} />
          <span className="hub-play">
            <Play />
          </span>
          <span className="hub-film-caption">
            <small>{f.eyebrow}</small>
            <strong>{f.heading}</strong>
            <span>{f.button}</span>
          </span>
        </button>
      )}
    </section>
  );
}
function Quote({ f }: { f: any }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <section className="group-quote">
        <Users size={26} />
        <h2>{f.heading}</h2>
        <p>{f.subtitle}</p>
        <button className="gold-button" onClick={() => setOpen(true)}>
          {f.button}
          <ArrowUpRight size={17} />
        </button>
        <span>
          Or call <a href={f.phone}>{f.phoneLabel}</a>
        </span>
      </section>
      <footer className="destination-footer">
        <a href={f.href}>{f.footer}</a>
        <span>{f.signature}</span>
      </footer>
      <Booking
        open={open}
        service={f.occasion}
        settings={f}
        onOpenChange={setOpen}
      />
    </>
  );
}
function HomeGallery({ work, f }: { work: Work[]; f: any }) {
  const [expanded, setExpanded] = useState(false);
  const edge = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let y = window.scrollY;
    const show = () => {
      const down = window.scrollY > y;
      y = window.scrollY;
      if (
        down &&
        edge.current &&
        edge.current.getBoundingClientRect().top < window.innerHeight - 40
      )
        setExpanded(true);
    };
    window.addEventListener('scroll', show, { passive: true });
    return () => window.removeEventListener('scroll', show);
  }, []);
  return (
    <>
      <Gallery initialWork={work} embedded expanded={expanded} cmsFields={f} />
      <div ref={edge} className="lc-gallery-edge" />
    </>
  );
}
export default function CmsRenderer({
  document: page,
  media,
  work,
  commerce,
}: {
  document: PageDocument;
  media: SiteMedia;
  work: Work[];
  commerce: { kit: string | null; email: string | null };
}) {
  if (page.id === 'explore')
    return (
      <Experience
        initialWork={work}
        sections={page.sections}
        extra={(s) => (
          <Content
            section={s}
            page={page}
            media={media}
            work={work}
            commerce={commerce}
          />
        )}
      />
    );
  return (
    <main className={classes[page.id] || 'lc-narrow cms-custom-page'}>
      {page.sections
        .filter((s) => s.visible)
        .map((s) => (
          <Content
            key={s.id}
            section={s}
            page={page}
            media={media}
            work={work}
            commerce={commerce}
          />
        ))}
    </main>
  );
}
function Content({
  section: s,
  page,
  media,
  work,
  commerce,
}: {
  section: Section;
  page: PageDocument;
  media: SiteMedia;
  work: Work[];
  commerce: { kit: string | null; email: string | null };
}) {
  const f = s.fields as any;
  switch (s.type) {
    case 'home-hero':
      return <HomeShowcase initialWork={work} cmsFields={f} heroOnly />;
    case 'gallery':
      return page.id === 'home' ? (
        <HomeGallery work={work} f={f} />
      ) : (
        <Gallery initialWork={work} cmsFields={f} />
      );
    case 'intro':
      return (
        <>
          <div className="lc-page-heading">
            <h1>{f.heading}</h1>
            <p>{f.subtitle}</p>
          </div>
          <Photo className="lc-about-photo" value={f.image} />
          <p className="cms-lines">{f.body}</p>
          <div className="lc-about-values">
            {f.values.map((x: any, i: number) => (
              <span key={i}>
                <Crown />
                {x.title}
              </span>
            ))}
          </div>
          <Action label={f.button} href={f.href} />
          <p className="lc-signature">
            <Lines text={f.signature} />
          </p>
          <Links items={f.links} />
        </>
      );
    case 'text':
      return (
        <section className="cms-text-section">
          <div className="lc-page-heading">
            <h1>
              <Lines text={f.heading} />
            </h1>
            {f.subtitle && <p className="cms-lines">{f.subtitle}</p>}
          </div>
          {f.body && <p className="cms-lines">{f.body}</p>}
          <Action label={f.button} href={f.href} />
        </section>
      );
    case 'image':
      return (
        <figure className="cms-photo">
          <Photo value={f.image} />
          {f.caption && <figcaption>{f.caption}</figcaption>}
        </figure>
      );
    case 'image-grid':
      return (
        <section className="cms-photo-collection">
          <h2>{f.heading}</h2>
          <div>
            {f.photos.map((x: any, i: number) => (
              <figure key={i}>
                <Photo value={x.image} />
                <figcaption>{x.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      );
    case 'services':
      return (
        <>
          <Tabs defaultValue="shop">
            <TabsList className="lc-service-tabs" aria-label="Service location">
              <TabsTrigger value="shop">{f.shopLabel}</TabsTrigger>
              <TabsTrigger value="mobile">{f.mobileLabel}</TabsTrigger>
            </TabsList>
            {['shop', 'mobile'].map((kind) => (
              <TabsContent key={kind} value={kind}>
                <div className="lc-service-list">
                  {f[kind].map((x: any, i: number) => (
                    <a href={x.href} className="lc-service-row" key={i}>
                      {x.image.src ? (
                        <Photo value={x.image} />
                      ) : (
                        <span className="lc-service-placeholder">LC</span>
                      )}
                      <span>
                        <strong>{x.name}</strong>
                        <small>{x.detail}</small>
                      </span>
                      <ChevronRight size={18} />
                    </a>
                  ))}
                </div>
                {kind === 'mobile' && (
                  <p className="lc-service-note">{f.note}</p>
                )}
              </TabsContent>
            ))}
          </Tabs>
          <Action label={f.button} href={f.href} />
          <div className="lc-service-banner">
            <Photo value={f.banner} />
            <p>
              <Lines text={f.bannerText} />
            </p>
          </div>
        </>
      );
    case 'mobile-hero':
      return (
        <>
          <header className="lc-page-heading">
            <h1>{f.heading}</h1>
            <p>{f.subtitle}</p>
          </header>
          <div className="lc-mobile-photo">
            <Photo value={f.image} />
          </div>
          <div className="lc-mobile-locations">
            {f.locations.map((x: any, i: number) => (
              <span key={i}>
                <House />
                {x.title}
              </span>
            ))}
          </div>
          <Action label={f.button} href={f.href} />
          <p className="lc-mobile-promise">
            <Lines text={f.promise} />
          </p>
        </>
      );
    case 'setup':
      return (
        <section className="mobile-setup">
          <p className="kicker">{f.eyebrow}</p>
          <h2>
            <Lines text={f.heading} />
          </h2>
          <p>{f.subtitle}</p>
          <p>{f.body}</p>
          <div className="setup-features">
            {f.cards.map((x: any, i: number) => (
              <article key={i}>
                <Armchair />
                <h3>{x.title}</h3>
                <p>{x.body}</p>
              </article>
            ))}
          </div>
          <p className="setup-signoff">{f.signature}</p>
        </section>
      );
    case 'prices':
      return (
        <div className="mobile-price-list">
          {f.items.map((x: any, i: number) => (
            <article className="mobile-price-card" key={i}>
              <Photo value={x.image} />
              <div>
                <p className="service-price">{x.price}</p>
                <h2>{x.name}</h2>
                <p>{x.description}</p>
              </div>
            </article>
          ))}
        </div>
      );
    case 'travel':
      return (
        <>
          <section className="travel-policy">
            <MapPin />
            <div>
              <h2>{f.heading}</h2>
              {f.paragraphs.map((x: any, i: number) => (
                <p key={i}>{x.body}</p>
              ))}
            </div>
          </section>
          <div className="destination-book">
            <Action label={f.button} href={f.href} />
            <a className="text-link" href={f.phone}>
              {f.question}
            </a>
          </div>
          <footer className="destination-footer">
            <a href={f.footerHref}>{f.footer}</a>
            <span>{f.signature}</span>
          </footer>
        </>
      );
    case 'event-hero':
      return (
        <>
          <a className="destination-back" href={f.backHref}>
            {f.back}
          </a>
          <header className="destination-heading">
            <p className="kicker">{f.eyebrow}</p>
            <h1>
              <Lines text={f.heading} />
            </h1>
            <p>{f.subtitle}</p>
          </header>
          {(f.image.src || media.events.src) && (
            <div className="event-destination-image">
              <Photo value={f.image} fallback={media.events} />
            </div>
          )}
          <p className="package-location-note">{f.note}</p>
        </>
      );
    case 'groups':
      return (
        <section
          className="group-package-list"
          aria-label="Group grooming packages"
        >
          {f.items.map((x: any, i: number) => (
            <article key={i}>
              <span className="package-index">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h2>{x.name}</h2>
                <p>{x.description}</p>
              </div>
              <span className="package-price">{x.price}</span>
            </article>
          ))}
        </section>
      );
    case 'quote':
      return <Quote f={f} />;
    case 'profile':
      return (
        <>
          <header className="hub-profile">
            <Photo value={f.image} />
            <p className="hub-eyebrow">{f.eyebrow}</p>
            <h1>{f.heading}</h1>
            <p>{f.subtitle}</p>
            <span>{f.location}</span>
          </header>
          <a className="hub-action hub-primary" href={f.href}>
            <Scissors />
            <span>
              <strong>{f.button}</strong>
              <small>{f.detail}</small>
            </span>
            <ArrowUpRight />
          </a>
        </>
      );
    case 'social':
      return (
        <section className="hub-social">
          <h2>{f.heading}</h2>
          <div>
            {f.links.map((x: any, i: number) => (
              <a
                href={x.href}
                target="_blank"
                rel="noopener noreferrer"
                key={i}
              >
                {x.title}
              </a>
            ))}
          </div>
          <p className="hub-instagram-help">{f.note}</p>
        </section>
      );
    case 'reviews':
      return (
        <figure className="hub-reviews">
          <a href={f.image.src}>
            <Photo value={f.image} />
          </a>
          <figcaption>{f.caption}</figcaption>
        </figure>
      );
    case 'link-list':
      return (
        <nav
          className={page.id === 'connect' ? 'hub-actions' : 'commerce-bottom'}
          aria-label={f.heading || 'More links'}
        >
          <h2>{f.heading}</h2>
          <Links items={f.links} />
        </nav>
      );
    case 'film':
      return <Film f={f} media={media} />;
    case 'contact':
      return (
        <>
          <a className="hub-save" href={f.href}>
            {f.button}
          </a>
          <section className="hub-contact">
            <h2>{f.heading}</h2>
            <a className="hub-number" href={f.phone}>
              {f.phoneLabel}
            </a>
            <p>{f.subtitle}</p>
            <div className="hub-contact-actions">
              <a href={f.sms}>
                <MessageCircle /> {f.textButton}
              </a>
              <a href={f.phone}>
                <Phone /> {f.callButton}
              </a>
              <a href={f.email}>
                <Mail /> {f.emailButton}
              </a>
            </div>
            <div className="hub-location-details">
              <a href={f.email}>
                <Mail />
                <span>{f.emailLabel}</span>
              </a>
              <a href={f.map}>
                <MapPin />
                <span>
                  {f.shop}
                  <small>
                    <Lines text={f.address} />
                  </small>
                </span>
              </a>
              <a href={f.bookingHref}>
                <span>
                  {f.hours}
                  <small>{f.hoursNote}</small>
                </span>
              </a>
            </div>
          </section>
          <footer className="hub-footer">
            <span>{f.location}</span>
            <a href={f.footerHref}>{f.footer}</a>
            <p>{f.signature}</p>
          </footer>
        </>
      );
    case 'kit':
      return (
        <section className="commerce-hero">
          <div className="commerce-copy">
            <p className="commerce-kicker">{f.eyebrow}</p>
            <h1>
              <Lines text={f.heading} />
            </h1>
            <p className="commerce-lead">{f.subtitle}</p>
            <div className="commerce-kit">
              <h2>{f.name}</h2>
              <p className="commerce-price">
                {f.price} <span>{f.priceNote}</span>
              </p>
              <p>{f.description}</p>
              <p className="commerce-note">{f.shipping}</p>
              {commerce.kit ? (
                <Action label={f.button} href={commerce.kit} />
              ) : (
                <button className="gold-button" disabled>
                  {f.unavailable}
                </button>
              )}
            </div>
          </div>
          <figure className="commerce-art">
            <Photo value={f.image} />
            <figcaption>{f.caption}</figcaption>
          </figure>
        </section>
      );
    case 'lineup':
      return (
        <section className="commerce-contents">
          <p className="commerce-kicker">{f.eyebrow}</p>
          <h2>{f.heading}</h2>
          <div className="commerce-components">
            {f.items.map((x: any, i: number) => (
              <article key={i}>
                {x.image.src ? (
                  <Photo value={x.image} className="kit-component-image" />
                ) : (
                  <Scissors />
                )}
                <h3>{x.name}</h3>
                <p>{x.detail}</p>
              </article>
            ))}
          </div>
        </section>
      );
    case 'signup':
      return (
        <section className="commerce-hero commerce-signup">
          <div className="commerce-copy">
            <p className="commerce-kicker">{f.eyebrow}</p>
            <h1>
              <Lines text={f.heading} />
            </h1>
            <p className="commerce-lead">{f.subtitle}</p>
            <section className="commerce-email">
              <Mail />
              <h2>{f.emailHeading}</h2>
              {commerce.email ? (
                <>
                  <p>{f.emailText}</p>
                  <Action label={f.emailButton} href={commerce.email} />
                  <p className="commerce-note">{f.emailNote}</p>
                </>
              ) : (
                <>
                  <p>{f.pending}</p>
                  <Action label={f.follow} href={f.followHref} />
                </>
              )}
            </section>
            <nav className="commerce-crosslinks">
              <Links items={f.links} />
            </nav>
          </div>
          <figure className="commerce-art">
            <Photo value={f.image} />
            <figcaption>{f.caption}</figcaption>
          </figure>
        </section>
      );
    case 'tools':
      return <Tools f={f} />;
    default:
      return null;
  }
}
