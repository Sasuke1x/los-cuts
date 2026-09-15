'use client';
import type { SiteMedia } from '../../content/site-media';
import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowLeft,
  Plus,
  MessageCircle,
  Phone,
  Mail,
  Scissors,
  Armchair,
  Users,
  Play,
  MapPin,
  CalendarDays,
} from 'lucide-react';
import { BOOKSY, INSTAGRAM, YOUTUBE, TIKTOK, PHONE } from '../booking';
import './connect.css';
export default function Connect({ media }: { media: SiteMedia }) {
  const [playing, setPlaying] = useState(false);
  return (
    <main className="connect-hub">
      <div className="lc-page-heading">
        <h1>CONNECT</h1>
        <p>LET’S LINK UP.</p>
      </div>
      <section
        className={`hub-film ${playing ? 'is-playing' : ''}`}
        aria-label="Meet Los Cuts"
      >
        {playing ? (
          <video
            controls
            autoPlay
            playsInline
            preload="metadata"
            src={media.welcome.src}
            poster={media.cover.src}
          />
        ) : (
          <button
            onClick={() => setPlaying(true)}
            aria-label="Play Carlos’s introduction"
          >
            <img src={media.cover.src} alt={media.cover.alt} />
            <span className="hub-play">
              <Play size={22} fill="currentColor" />
            </span>
            <span className="hub-film-caption">
              <small>MEET THE MAN BEHIND THE CUT</small>
              <strong>Carlos. Call me Los.</strong>
              <span>Meet Los</span>
            </span>
          </button>
        )}
      </section>
      <nav className="hub-actions" aria-label="Choose your Los Cuts service">
        <a className="hub-action hub-primary" href={BOOKSY} data-cta="booksy">
          <Scissors size={24} />
          <span>
            <strong>BOOK YOUR CUT</strong>
            <small>Book on Booksy</small>
          </span>
          <ArrowUpRight size={19} />
        </a>
        <a className="hub-action" href="/mobile" data-cta="mobile">
          <Armchair size={24} />
          <span>
            <strong>MOBILE BARBER</strong>
            <small>Chair, tools & lighting brought to you</small>
          </span>
          <ArrowUpRight size={19} />
        </a>
        <a className="hub-action" href="/events" data-cta="events">
          <Users size={24} />
          <span>
            <strong>WEDDINGS · GROUPS · EVENTS</strong>
            <small>View Packages</small>
          </span>
          <ArrowUpRight size={19} />
        </a>
      </nav>
      <a
        className="hub-save hub-save-featured"
        href="/carlos-ontiveros.vcf"
        download
        data-cta="save-contact"
      >
        <Plus size={21} /> Save Carlos’s contact
      </a>
      <a className="hub-gallery-link" href="/gallery">
        See Carlos’s work <ArrowUpRight size={16} />
      </a>
      <section className="hub-social">
        <h2>FOLLOW LOS CUTS</h2>
        <div>
          {[
            { name: 'YouTube', href: YOUTUBE, icon: 'youtube' },
            { name: 'Instagram', href: INSTAGRAM, icon: 'instagram' },
            { name: 'TikTok', href: TIKTOK, icon: 'tiktok' },
          ].map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Los Cuts on ${s.name}`}
            >
              <img src={`/icons/${s.icon}.svg`} width={23} height={23} alt="" />
              <span>{s.name}</span>
            </a>
          ))}
        </div>
        <p className="hub-instagram-help">
          Instagram not opening? Find @los_cuts90 in the Instagram app.
        </p>
      </section>
      <figure className="hub-reviews">
        <a
          href="/media/client-reviews-collage.jpg"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Carlos’s client review collage at full size"
        >
          <img
            src="/media/client-reviews-collage.jpg"
            alt="Collage of client reviews praising Carlos’s cuts, professionalism, and service"
            width={1206}
            height={467}
            loading="lazy"
          />
        </a>
        <figcaption>
          Words from the people in the chair.{' '}
          <a
            href="/media/client-reviews-collage.jpg"
            target="_blank"
            rel="noopener noreferrer"
          >
            View full size ↗
          </a>
        </figcaption>
      </figure>
      <section className="hub-contact">
        <h2>CONTACT LOS CUTS</h2>
        <a className="hub-number" href={`tel:+${PHONE}`}>
          336-750-6291
        </a>
        <p>Questions about a cut or an occasion? Reach Carlos directly.</p>
        <div className="hub-contact-actions">
          <a href={`sms:+${PHONE}`}>
            <MessageCircle size={17} /> Text
          </a>
          <a href={`tel:+${PHONE}`}>
            <Phone size={17} /> Call
          </a>
          <a href="mailto:Los90@loscuts.com">
            <Mail size={17} /> Email
          </a>
        </div>
        <div className="hub-location-details">
          <a href="mailto:Los90@loscuts.com">
            <Mail size={20} />
            <span>Los90@loscuts.com</span>
          </a>
          <a href="https://www.google.com/maps/search/?api=1&query=Shave+Cave+Barber+Lounge+4680+Brownsboro+Rd+Winston-Salem+NC">
            <MapPin size={20} />
            <span>
              The Shave Cave Barber Lounge
              <small>
                4680 Brownsboro Rd., Building C<br />
                Winston-Salem, NC 27106
              </small>
            </span>
          </a>
          <a href={BOOKSY}>
            <CalendarDays size={20} />
            <span>
              By appointment<small>Check availability on Booksy</small>
            </span>
          </a>
        </div>
      </section>
      <footer className="hub-footer">
        <span>WINSTON-SALEM & THE TRIAD</span>
        <a href="https://www.ceohostingu.com/">
          More from Carlos · CEO Hosting U <ArrowUpRight size={12} />
        </a>
        <p>Bringing the best out of you.</p>
      </footer>
    </main>
  );
}
