'use client';
import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowLeft,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
export const BOOKSY =
  'https://booksy.com/en-us/465807_los-the-shave-cave-barber-lounge_barber-shop_108476_winston';
export const BOOKING_ROUTE = BOOKSY;
export const YOUTUBE = 'https://www.youtube.com/@loscuts90';
export const TIKTOK = 'https://www.tiktok.com/@loscuts90';
export const INSTAGRAM = 'https://www.instagram.com/loscuts90/';
export const PHONE = '13367506291';
export const services = [
  {
    name: 'Mobile haircut',
    detail: 'Clean fades, precise tapers, and a cut tailored to you.',
  },
  {
    name: 'Haircut & beard',
    detail: 'A fresh cut with careful beard shaping and finishing detail.',
  },
  {
    name: 'VIP grooming',
    detail: 'A personal grooming experience, with time for the finer details.',
  },
  {
    name: 'Lineup & cleanup',
    detail: 'Sharp edges. A clean hairline. A considered finishing touch.',
  },
  {
    name: 'Children & families',
    detail: 'A comfortable visit in familiar surroundings.',
  },
  {
    name: 'Seniors & private care',
    detail: 'Respectful, personal grooming brought to your space.',
  },
];
type InquirySettings = {
  phone: string;
  phoneLabel: string;
  formTitle: string;
  formIntro: string;
  reviewTitle: string;
  reviewIntro: string;
};
export function Booking({
  service,
  open,
  onOpenChange,
  settings,
}: {
  settings?: InquirySettings;
  service: string;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="event-dialog">
        {open && (
          <EventForm key={service} occasion={service} settings={settings} />
        )}
      </DialogContent>
    </Dialog>
  );
}
function EventForm({
  occasion,
  settings,
}: {
  occasion: string;
  settings?: InquirySettings;
}) {
  const phone = settings ? settings.phone.replace(/^tel:/, '') : '+' + PHONE;
  const label = settings?.phoneLabel ?? '(336) 750-6291';
  const [name, setName] = useState(''),
    [area, setArea] = useState(''),
    [date, setDate] = useState(''),
    [guests, setGuests] = useState(''),
    [notes, setNotes] = useState(''),
    [review, setReview] = useState(false),
    [copied, setCopied] = useState(false);
  const today = new Date(),
    minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const message = `Hi Carlos, I'd like to inquire about ${occasion.toLowerCase()}.\nName: ${name.trim()}\nLocation: ${area.trim()}\nPreferred date: ${date}\nGuests: ${guests}\n${notes.trim() ? `Details: ${notes.trim()}\n` : ''}Please let me know availability and a quote. Thank you!`;
  return (
    <>
      <p className="kicker">LOS CUTS · VIP EVENTS</p>
      <DialogTitle className="event-title">
        {review
          ? (settings?.reviewTitle ?? 'Your occasion, in good hands.')
          : (settings?.formTitle ?? 'Let’s make it personal.')}
      </DialogTitle>
      <DialogDescription>
        {review
          ? (settings?.reviewIntro ??
            'Review your message, then send it to Carlos by text.')
          : (settings?.formIntro ??
            'Tell Carlos a little about your event. He’ll confirm availability and a personal quote.')}
      </DialogDescription>
      {!review ? (
        <form
          className="event-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && area.trim()) setReview(true);
          }}
        >
          <div className="event-selection">{occasion}</div>
          <label>
            Your name
            <input
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
            />
          </label>
          <label>
            Event location
            <input
              required
              placeholder="City, venue, or neighborhood"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              maxLength={180}
            />
          </label>
          <div className="form-pair">
            <label>
              Preferred date
              <input
                required
                type="date"
                min={minDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label>
              Number of guests
              <input
                required
                type="number"
                min="1"
                max="500"
                inputMode="numeric"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              />
            </label>
          </div>
          <label>
            Anything else? <span>(optional)</span>
            <textarea
              rows={3}
              placeholder="Occasion, timing, or individual needs"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={1000}
            />
          </label>
          <button className="gold-button" type="submit">
            Review inquiry <ArrowUpRight size={18} />
          </button>
          <p className="fineprint">
            An inquiry does not reserve a time or take payment.
          </p>
        </form>
      ) : (
        <div className="event-form">
          <textarea
            rows={8}
            value={message}
            readOnly
            aria-label="Prepared event inquiry"
          />
          <a
            className="gold-button"
            href={`sms:${phone}?body=${encodeURIComponent(message)}`}
          >
            <MessageCircle size={18} /> Text Carlos <ArrowUpRight size={18} />
          </a>
          <div className="review-actions">
            <button onClick={() => setReview(false)}>
              <ArrowLeft size={16} /> Edit details
            </button>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(message);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />} Copy inquiry
            </button>
          </div>
          <p className="fineprint" role="status">
            {copied
              ? 'Copied. Text your inquiry to ' + label + '.'
              : 'On a computer? Copy your inquiry and text ' + label + '.'}
          </p>
        </div>
      )}
    </>
  );
}
