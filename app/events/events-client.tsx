'use client';
import type { SiteMedia } from '../../content/site-media';
import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Users } from 'lucide-react';
import { Booking } from '../booking';
import data from '../../content/grooming.json';
export default function Events({ media }: { media: SiteMedia }) {
  const [open, setOpen] = useState(false);
  return (
    <main className="service-destination">
      <a href="/connect" className="destination-back">
        <ArrowLeft size={16} /> Back to Connect
      </a>
      <header className="destination-heading">
        <p className="kicker">WEDDINGS · GROUPS · EVENTS</p>
        <h1>
          Good company.
          <br />
          <em>Great grooming.</em>
        </h1>
        <p>
          From a father-and-son visit to the wedding morning. Personal grooming
          for your people, all in one place.
        </p>
      </header>
      {media.events.src && <div className="event-destination-image">
        <img src={media.events.src} alt={media.events.alt} />
      </div>}
      <p className="package-location-note">
        Packages are quoted personally. Final pricing is negotiable with Carlos
        depending on location, group size, and services.
      </p>
      <section
        className="group-package-list"
        aria-label="Group grooming packages"
      >
        {data.groups.map((p, i) => (
          <article key={p.name}>
            <span className="package-index">0{i + 1}</span>
            <div>
              <h2>{p.name}</h2>
              <p>{p.description}</p>
            </div>
            <span className="package-price">{p.price}</span>
          </article>
        ))}
      </section>
      <section className="group-quote">
        <Users size={26} />
        <h2>Tell Carlos who’s coming.</h2>
        <p>
          Share your group size, services, location, and preferred date. Carlos
          will confirm the arrangements and a personal quote.
        </p>
        <button
          className="gold-button"
          onClick={() => setOpen(true)}
          data-cta="event-quote"
        >
          Request a Group / Event Quote <ArrowUpRight size={17} />
        </button>
        <span>
          Or call <a href="tel:+13367506291">336-750-6291</a>
        </span>
      </section>
      <footer className="destination-footer">
        <a href="/mobile">
          Just you? Explore mobile appointments <ArrowUpRight size={14} />
        </a>
        <span>LOS CUTS · MOBILE & SHOP BARBER</span>
      </footer>
      <Booking
        open={open}
        service="group or event grooming"
        onOpenChange={setOpen}
      />
    </main>
  );
}
