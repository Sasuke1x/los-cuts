'use client';
import { useEffect, useState, Fragment } from 'react';
import { Cinematic } from './cinematic';
import type { Work } from '../content/gallery-types';
import grooming from '../content/grooming.json';
import {
  ArrowUpRight,
  Play,
  MapPin,
  House,
  BriefcaseBusiness,
  HeartHandshake,
  Users,
  Crown,
  Check,
  MessageCircle,
  Contact,
  CalendarDays,
  Images,
  Phone,
  Scissors,
  Heart,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { Booking, BOOKSY } from './booking';
import type { Section } from '../content/cms';
const audienceIcons = [House, BriefcaseBusiness, HeartHandshake, Users, Crown];
const eventIcons = [Heart, BriefcaseBusiness, Users];
const shortcutIcons = [CalendarDays, Images, MessageCircle, Contact];
export default function Experience({
  initialWork,
  sections,
  extra,
}: {
  initialWork: Work[];
  sections: Section[];
  extra: (s: Section) => React.ReactNode;
}) {
  const active = sections.filter((s) => s.visible);
  const events = active.find((s) => s.type === 'explore-events')?.fields;
  const occasions = [
    ...((events?.cards ?? []) as { name: string }[]).map((x) => x.name),
    ...((events?.other ?? []) as { title: string }[]).map((x) => x.title),
  ];
  const [booking, setBooking] = useState(false),
    [occasion, setOccasion] = useState('VIP event'),
    [media, setMedia] = useState<{
      image: string;
      video?: string;
      title: string;
      caption?: string;
    } | null>(null);
  function inquire(name = 'VIP event') {
    setOccasion(name);
    setBooking(true);
  }
  useEffect(() => {
    const ctx = (
      document as Document & {
        modelContext?: { registerTool: (t: unknown, o: unknown) => void };
      }
    ).modelContext;
    if (!ctx) return;
    const lifecycle = new AbortController();
    try {
      ctx.registerTool(
        {
          name: 'get_mobile_services',
          description:
            'Read mobile grooming categories and the public Booksy booking link. Live prices and availability are on Booksy.',
          inputSchema: {
            type: 'object',
            properties: {},
            additionalProperties: false,
          },
          annotations: { readOnlyHint: true },
          execute: () => ({
            services: grooming.mobile,
            bookingUrl: BOOKSY,
            mobilePage: '/mobile',
            eventsPage: '/events',
            travel: grooming.travel,
            deposit: grooming.deposit,
            pricing:
              'Mobile package prices supplied by Carlos. Booksy handles current available services and appointment confirmation.',
          }),
        },
        { signal: lifecycle.signal },
      );
      ctx.registerTool(
        {
          name: 'start_event_inquiry',
          description:
            'Open an event inquiry form. Does not send a message or reserve a time.',
          inputSchema: {
            type: 'object',
            properties: { occasion: { type: 'string', enum: occasions } },
            required: ['occasion'],
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false },
          execute: (input: unknown) => {
            const name = (input as { occasion?: string })?.occasion;
            if (!name || !occasions.includes(name))
              throw new Error('Choose a listed occasion.');
            inquire(name);
            return { status: 'inquiry_form_open', occasion: name };
          },
        },
        { signal: lifecycle.signal },
      );
    } catch {}
    return () => lifecycle.abort();
  }, []);
  function block(s: Section) {
    const f = s.fields as any;
    switch (s.type) {
      case 'explore-menu':
        return (
          <header className="site-header">
            <div className="wrap header-inner">
              <a href="/" className="brand">
                {f.logo.src && (
                  <img
                    src={f.logo.src}
                    width={1075}
                    height={855}
                    alt={f.logo.alt}
                  />
                )}
              </a>
              <nav aria-label="Main navigation">
                {f.links.map((l: any, i: number) => (
                  <a key={i} href={l.href}>
                    {l.title}
                  </a>
                ))}
              </nav>
              <a href={f.href} className="header-book">
                {f.button} <ArrowUpRight size={16} />
              </a>
            </div>
          </header>
        );
      case 'explore-hero':
        return (
          <Cinematic
            f={f}
            initialWork={initialWork}
            watch={() =>
              setMedia({
                image: f.image.src,
                video: f.video,
                title: f.title,
                caption: f.caption,
              })
            }
          />
        );
      case 'explore-areas':
        return (
          <div className="area-ribbon">
            <div className="wrap">
              <MapPin size={16} />
              {f.areas.map((x: any, i: number) => (
                <Fragment key={i}>
                  {i > 0 && <i />}
                  <span>{x.title}</span>
                </Fragment>
              ))}
            </div>
          </div>
        );
      case 'explore-services':
        return (
          <section id="services" className="services-panel">
            <div className="wrap services-composition">
              <div className="service-introduction">
                <p className="kicker">{f.eyebrow}</p>
                <h2 className="cms-lines">{f.heading}</h2>
                <p>{f.intro}</p>
                <a className="gold-button" href={f.href}>
                  {f.button} <ArrowUpRight size={16} />
                </a>
                <span className="service-signoff">{f.signature}</span>
              </div>
              <div className="service-catalog">
                <div className="portfolio-label">
                  <span>{f.title}</span>
                  <span>{f.subtitle}</span>
                </div>
                <div className="service-photo-grid">
                  {f.cards.map((p: any, i: number) => (
                    <article key={i}>
                      {p.image.src && (
                        <button
                          className="service-photo"
                          onClick={() =>
                            setMedia({
                              image: p.image.src,
                              title: p.image.alt || p.name,
                              caption: p.detail,
                            })
                          }
                          aria-label={'View ' + p.name}
                        >
                          <img
                            src={p.image.src}
                            alt={p.image.alt}
                            loading="lazy"
                          />
                          <span>
                            <ArrowUpRight size={17} />
                          </span>
                        </button>
                      )}
                      <div className="service-card-copy">
                        <h3>{p.name}</h3>
                        <p>{p.detail}</p>
                        <a href={p.href}>
                          {p.button} <ArrowUpRight size={14} />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="portfolio-link">
                  <a className="outline-button" href={f.galleryHref}>
                    {f.galleryLabel} <ArrowUpRight size={16} />
                  </a>
                </div>
                <div className="catalog-note">
                  <Scissors size={17} />
                  <p>
                    {f.note}{' '}
                    <a href={f.href}>
                      {f.bookingLabel} <ArrowUpRight size={13} />
                    </a>
                    .
                  </p>
                </div>
              </div>
              <div className="booking-note">
                <MapPin size={18} />
                <p>
                  <strong>{f.travelTitle}</strong> {f.travel}
                </p>
                <a href={f.smsHref} className="text-link">
                  {f.smsLabel} <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          </section>
        );
      case 'explore-clients':
        return (
          <section id="mobile" className="serve-section wrap">
            <div className="center-heading">
              <p className="kicker">{f.eyebrow}</p>
              <h2>{f.heading}</h2>
              <p>{f.intro}</p>
            </div>
            <div className="audience-grid">
              {f.cards.map((x: any, i: number) => {
                const Icon = audienceIcons[i % audienceIcons.length];
                return (
                  <a key={i} href={x.href} className="audience-item">
                    <div className="audience-photo">
                      {x.image.src && (
                        <img
                          src={x.image.src}
                          alt={x.image.alt}
                          loading="lazy"
                        />
                      )}
                      <span className="audience-icon">
                        <Icon size={23} strokeWidth={1.3} />
                      </span>
                    </div>
                    <div className="audience-copy">
                      <h3>{x.title}</h3>
                      <p>{x.body}</p>
                    </div>
                  </a>
                );
              })}
            </div>
            <div className="comfort-note">
              <HeartHandshake size={23} strokeWidth={1.2} />
              <p>{f.note}</p>
            </div>
            <div className="experience-benefits">
              {f.benefits.map((x: any, i: number) => (
                <span key={i}>
                  <Check size={16} />
                  {x.title}
                </span>
              ))}
            </div>
          </section>
        );
      case 'explore-events':
        return (
          <section id="events" className="events-section">
            <div className="events-image">
              {f.image.src && (
                <img src={f.image.src} alt={f.image.alt} loading="lazy" />
              )}
            </div>
            <div className="wrap events-layout">
              <div className="event-introduction">
                <p className="kicker">{f.eyebrow}</p>
                <h2 className="cms-lines">{f.heading}</h2>
                <p>{f.intro}</p>
                <button className="gold-button" onClick={() => inquire()}>
                  {f.button} <ArrowUpRight size={17} />
                </button>
              </div>
              <div className="event-categories">
                {f.cards.map((x: any, i: number) => {
                  const Icon = eventIcons[i % eventIcons.length];
                  return (
                    <button key={i} onClick={() => inquire(x.name)}>
                      <span>
                        <Icon size={29} strokeWidth={1.2} />
                      </span>
                      <h3>{x.name}</h3>
                      <p>{x.detail}</p>
                    </button>
                  );
                })}
                <div className="more-occasions">
                  {f.other.map((x: any, i: number) => (
                    <button key={i} onClick={() => inquire(x.title)}>
                      {x.title} <ArrowUpRight size={12} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      case 'explore-reviews':
        return (
          <section className="reviews-section wrap" id="reviews">
            <div className="reviews-heading">
              <div>
                <p className="kicker">{f.eyebrow}</p>
                <h2>{f.heading}</h2>
              </div>
              <a className="text-link" href={f.href}>
                {f.button} <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="reviews-grid">
              {f.reviews.map((x: any, i: number) => (
                <article key={i} className="review-card">
                  <p className="kicker">{x.title}</p>
                  <blockquote>{x.quote}</blockquote>
                  <p>{x.credit}</p>
                  <a href={x.href}>
                    {x.button} <ArrowUpRight size={14} />
                  </a>
                </article>
              ))}
              <article className="review-card">
                <p className="kicker">{f.shopLabel}</p>
                <h3 className="cms-lines">{f.shop}</h3>
                <p>{f.body}</p>
                <a href={f.shopHref}>
                  {f.shopButton} <ArrowUpRight size={14} />
                </a>
              </article>
            </div>
          </section>
        );
      case 'explore-about':
        return (
          <section id="about" className="about-section">
            <div className="wrap about-layout">
              <button
                className="carlos-portrait"
                onClick={() =>
                  setMedia({
                    image: f.poster.src,
                    title: f.title,
                    video: f.video,
                    caption: f.caption,
                  })
                }
              >
                {f.image.src && (
                  <img src={f.image.src} alt={f.image.alt} loading="lazy" />
                )}
                <span>
                  <Play size={13} /> {f.play}
                </span>
              </button>
              <div className="about-copy">
                <p className="kicker">{f.eyebrow}</p>
                <h2>{f.heading}</h2>
                <p>{f.intro}</p>
                <p>{f.body}</p>
                <div className="local-signature">
                  <span>
                    <Scissors /> {f.skill}
                  </span>
                  <span>
                    <MapPin /> {f.location}
                  </span>
                </div>
                <span className="personal-signoff">{f.signature}</span>
                <a href={f.href} className="text-link">
                  {f.button} <ArrowUpRight size={16} />
                </a>
              </div>
              <div className="home-base">
                <MapPin size={25} strokeWidth={1.2} />
                <p className="kicker">{f.shopLabel}</p>
                <h3 className="cms-lines">{f.shop}</h3>
                <address className="cms-lines">{f.address}</address>
                <a className="text-link" href={f.mapHref}>
                  {f.mapLabel} <ArrowUpRight size={14} />
                </a>
                <p className="base-mobile">
                  {f.note}
                  <br />
                  <a href={f.mobileHref}>
                    {f.mobileLabel} <ArrowUpRight size={14} />
                  </a>
                </p>
              </div>
            </div>
          </section>
        );
      case 'explore-faq':
        return (
          <section className="visit-section wrap">
            <div className="visit-details">
              <p className="kicker">{f.heading}</p>
              <Accordion className="visit-faq">
                {f.questions.map((q: any, i: number) => (
                  <AccordionItem key={i}>
                    <AccordionTrigger>{q.title}</AccordionTrigger>
                    <AccordionContent>{q.body}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>
        );
      case 'explore-end':
        return (
          <>
            <footer className="site-footer">
              <div className="wrap footer-main">
                <a className="brand" href="/">
                  {f.logo.src && (
                    <img
                      src={f.logo.src}
                      width={1075}
                      height={855}
                      alt={f.logo.alt}
                    />
                  )}
                </a>
                <div className="footer-links">
                  {f.links.map((l: any, i: number) => (
                    <a
                      key={i}
                      href={l.href}
                      target={
                        l.href.startsWith('https:') ? '_blank' : undefined
                      }
                      rel="noopener noreferrer"
                    >
                      {l.title}{' '}
                      {l.href.startsWith('tel:') ? (
                        <Phone size={14} />
                      ) : (
                        <ArrowUpRight size={15} />
                      )}
                    </a>
                  ))}
                </div>
                <a className="gold-button" href={f.href}>
                  {f.button} <ArrowUpRight size={17} />
                </a>
              </div>
              <div className="wrap footer-bottom">
                <span>
                  © {new Date().getFullYear()} {f.brand}
                </span>
                <p>{f.signature}</p>
                <span>{f.location}</span>
              </div>
            </footer>
            <nav className="mobile-bar" aria-label="Mobile navigation">
              {f.shortcuts.map((l: any, i: number) => {
                const Icon = shortcutIcons[i % shortcutIcons.length];
                return (
                  <a href={l.href} key={i}>
                    <Icon size={19} /> {l.title}
                  </a>
                );
              })}
            </nav>
          </>
        );
      default:
        return extra(s);
    }
  }
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      {active
        .filter((s) => s.type === 'explore-menu')
        .map((s) => (
          <Fragment key={s.id}>{block(s)}</Fragment>
        ))}
      <main id="main">
        {active
          .filter((s) => !['explore-menu', 'explore-end'].includes(s.type))
          .map((s) => (
            <Fragment key={s.id}>{block(s)}</Fragment>
          ))}
      </main>
      {active
        .filter((s) => s.type === 'explore-end')
        .map((s) => (
          <Fragment key={s.id}>{block(s)}</Fragment>
        ))}
      <Booking open={booking} service={occasion} onOpenChange={setBooking} />
      <Dialog
        open={media !== null}
        onOpenChange={(v) => {
          if (!v) setMedia(null);
        }}
      >
        <DialogContent
          className={`media-dialog ${media?.video ? 'has-video' : ''}`}
        >
          <DialogTitle>{media?.title}</DialogTitle>
          <DialogDescription>{media?.caption}</DialogDescription>
          {media &&
            (media.video ? (
              <video
                controls
                autoPlay
                playsInline
                src={media.video}
                poster={media.image}
              />
            ) : (
              <img src={media.image} alt={media.title} />
            ))}
        </DialogContent>
      </Dialog>
    </>
  );
}
