'use client';
import { useEffect, useState } from 'react';
import {
  mediaSlots,
  type SiteMedia,
  type MediaSlot,
} from '../../../content/site-media';
export default function SiteMediaManager() {
  const [media, setMedia] = useState<SiteMedia | null>(null),
    [busy, setBusy] = useState<MediaSlot | null>(null),
    [notice, setNotice] = useState('');
  useEffect(() => {
    fetch('/api/site-media/manage')
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setMedia)
      .catch(() =>
        setNotice('Could not load website media. Refresh and sign in again.'),
      );
  }, []);
  async function upload(e: React.FormEvent<HTMLFormElement>, slot: MediaSlot) {
    e.preventDefault();
    const form = e.currentTarget,
      body = new FormData(form);
    body.set('slot', slot);
    setBusy(slot);
    setNotice('');
    try {
      const r = await fetch('/api/site-media/manage', { method: 'POST', body });
      const d = await r.json();
      if (!r.ok) throw Error(d.error || 'Could not save.');
      setMedia(d.media);
      form.reset();
      setNotice(
        mediaSlots[slot].label + ' updated. Refresh that page to see it.',
      );
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setBusy(null);
    }
  }
  async function removeEventsPhoto() {
    setBusy('events');
    setNotice('');
    try {
      const response = await fetch('/api/site-media/manage', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slot: 'events' }),
      });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || 'Could not remove the photo.');
      setMedia(result.media);
      setNotice('Events & packages photo removed. Upload a photo here whenever you want to add one back.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not remove the photo.');
    } finally {
      setBusy(null);
    }
  }
  return (
    <section
      className="manager-site-media"
      aria-labelledby="website-media-heading"
    >
      <h2 id="website-media-heading">Website photos & video</h2>
      <p>
        The large homepage slideshow uses your visible photos marked “Homepage
        slideshow” below. Use Move up / Move down to choose
        their order.
      </p>
      <div className="manager-media-cards">
        {(Object.keys(mediaSlots) as MediaSlot[]).map((slot) => (
          <article key={slot}>
            <h3>{mediaSlots[slot].label}</h3>
            {media && media[slot].src &&
              (mediaSlots[slot].kind === 'video' ? (
                <video
                  key={media[slot].src}
                  controls
                  preload="none"
                  src={media[slot].src}
                  poster={media.cover.src}
                />
              ) : (
                <img src={media[slot].src} alt={media[slot].alt} />
              ))}
            {media && !media[slot].src && <p>No photo is displayed on the events page.</p>}
            {slot === 'events' && media?.events.src && (
              <button type="button" disabled={!!busy} onClick={removeEventsPhoto}>
                Remove events photo
              </button>
            )}
            <form onSubmit={(e) => upload(e, slot)}>
              <label>
                Replace {mediaSlots[slot].kind}
                <input
                  type="file"
                  name="file"
                  required
                  accept={
                    mediaSlots[slot].kind === 'video'
                      ? '.mp4,.webm'
                      : '.jpg,.jpeg,.png,.webp'
                  }
                />
              </label>
              <small>
                {mediaSlots[slot].kind === 'video'
                  ? 'MP4 or WebM · up to 100 MB'
                  : 'JPG, PNG or WebP · up to 10 MB'}
              </small>
              <label>
                Description
                <input
                  name="alt"
                  maxLength={160}
                  placeholder={mediaSlots[slot].alt}
                />
              </label>
              <button className="gold-button" disabled={!!busy}>
                {busy === slot ? 'Uploading…' : 'Save ' + mediaSlots[slot].kind}
              </button>
            </form>
          </article>
        ))}
      </div>
      <p role="status">{notice}</p>
    </section>
  );
}
