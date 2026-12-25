'use client';
import SiteMediaManager from './site-media-manager';
import { useEffect, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { categories, type Work } from '../../../content/gallery-types';
const blank = {
  title: '',
  categories: [] as string[],
  visible: true,
  featured: false,
};
export default function Manager() {
  const [items, setItems] = useState<Work[]>([]),
    [editing, setEditing] = useState<Work | null>(null),
    [open, setOpen] = useState(false),
    [draft, setDraft] = useState(blank),
    [file, setFile] = useState<File | null>(null),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(''),
    [formError, setFormError] = useState('');
  async function reload() {
    const r = await fetch('/api/gallery/manage');
    const d = (await r.json()) as { error?: string; items: Work[] };
    if (!r.ok) throw Error(d.error || 'Could not load the gallery.');
    setItems(d.items);
  }
  useEffect(() => {
    reload().catch((e) => setNotice(e.message));
  }, []);
  function edit(item: Work | null) {
    setEditing(item);
    setDraft(
      item
        ? {
            title: item.title,
            categories: item.categories,
            visible: item.visible,
            featured: item.featured,
          }
        : blank,
    );
    setFile(null);
    setFormError('');
    setOpen(true);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      let response: Response;
      if (editing) {
        response = await fetch('/api/gallery/manage', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...draft, id: editing.id }),
        });
      } else {
        if (!file) throw Error('Choose a photo first.');
        const body = new FormData();
        body.set('photo', file);
        body.set('details', JSON.stringify(draft));
        response = await fetch('/api/gallery/manage', { method: 'POST', body });
      }
      const d = (await response.json()) as { error?: string };
      if (!response.ok) throw Error(d.error || 'Could not save.');
      await reload();
      setOpen(false);
      setNotice(
        draft.visible
          ? 'Saved. Your photo is visible in the gallery.'
          : 'Saved as hidden. Visitors cannot see this photo.',
      );
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }
  async function remove(item: Work) {
    if (
      !window.confirm(
        `Delete “${item.title}”? This removes it from the gallery and homepage. This cannot be undone.`,
      )
    )
      return;
    setBusy(true);
    try {
      const response = await fetch('/api/gallery/manage', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id }),
      });
      const result = await response.json();
      if (!response.ok)
        throw Error(result.error || 'Could not delete the photo.');
      setItems((current) => current.filter((photo) => photo.id !== item.id));
      setOpen(false);
      setNotice('Photo deleted from the gallery and homepage.');
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Could not delete the photo.',
      );
    } finally {
      setBusy(false);
    }
  }
  async function move(id: string, delta: number) {
    const next = [...items],
      from = next.findIndex((p) => p.id === id),
      to = from + delta;
    if (to < 0 || to >= next.length) return;
    next.splice(to,0,...next.splice(from,1));
    setBusy(true);
    try {
      const r = await fetch('/api/gallery/manage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: next.map((p) => p.id) }),
      });
      if (!r.ok) throw Error('Could not save order. Reload and try again.');
      setItems(next);
      setNotice('Photo order saved.');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not save order.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="gallery-manager">
      <header>
        <div>
          <p className="kicker">LOS CUTS · YOUR PORTFOLIO</p>
          <h1>Gallery manager</h1>
        </div>
        <a href="/gallery">View public gallery ↗</a>
      </header>
      <a href="/admin" className="text-link">
        Edit pages, photos & SEO
      </a>
      <p><a className="text-link" href="#website-media-heading">Website photos & video ↓</a></p>
      <div className="manager-toolbar" id="portfolio">
        <p>
          Gallery changes go live when you save. Choose a photo to edit its title, categories and slideshow settings.
        </p>
        <button className="gold-button" onClick={() => edit(null)}>
          Upload a photo
        </button>
      </div>
      <p className="manager-status" role="status">
        {notice}
      </p>
      <div className="manager-grid">
        {items.map((item, index) => (
          <article key={item.id}>
            <button onClick={() => edit(item)}>
              <img src={item.src} alt={item.title} loading="lazy" />
              <span>
                <strong>{item.title}</strong>
                <small>{item.categories.join(' · ')}</small>
                <em>
                  {item.visible ? 'Visible' : 'Hidden'}
                  {item.featured ? ' · Homepage slideshow' : ''}
                </em>
              </span>
            </button>
            <button className="manager-first" onClick={()=>move(item.id,-index)} disabled={busy||index===0}>Move to first</button>
            <div className="manager-order">
              <button
                disabled={busy || index === 0}
                onClick={() => move(item.id, -1)}
                aria-label={`Move ${item.title} earlier`}
              >
                ↑ Move up
              </button>
              <button
                disabled={busy || index === items.length - 1}
                onClick={() => move(item.id, 1)}
                aria-label={`Move ${item.title} later`}
              >
                ↓ Move down
              </button>
            </div>
            <button
              className="manager-delete"
              disabled={busy}
              onClick={() => remove(item)}
              aria-label={`Delete ${item.title}`}
            >
              Delete photo
            </button>
          </article>
        ))}
      </div>
      <SiteMediaManager />
      <footer>
        <form action="/auth/signout" method="post">
          <button>Sign out</button>
        </form>
      </footer>
      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (!busy) setOpen(v);
        }}
      >
        <DialogContent className="manager-dialog">
          <DialogTitle>{editing ? 'Edit photo' : 'Upload a photo'}</DialogTitle>
          <DialogDescription>
            Use a clear photo of your work. Select every category that fits.
          </DialogDescription>
          <form onSubmit={save}>
            {!editing && (
              <label>
                Photo · JPG, PNG, or WebP · up to 10 MB
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            )}
            <label>
              Photo title
              <input
                value={draft.title}
                maxLength={120}
                required
                placeholder="For example: Low taper with curls"
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>
            <fieldset>
              <legend>Categories</legend>
              {categories.slice(1).map((c) => (
                <label className="manager-check" key={c}>
                  <Checkbox
                    checked={draft.categories.includes(c)}
                    onCheckedChange={(checked) =>
                      setDraft({
                        ...draft,
                        categories: checked
                          ? [...draft.categories, c]
                          : draft.categories.filter((x) => x !== c),
                      })
                    }
                  />
                  {c}
                </label>
              ))}
            </fieldset>
            <label className="manager-check">
              <Checkbox
                checked={draft.visible}
                onCheckedChange={(visible) => setDraft({ ...draft, visible })}
              />
              Show in public gallery
            </label>
            <label className="manager-check">
              <Checkbox
                checked={draft.featured}
                onCheckedChange={(featured) => setDraft({ ...draft, featured })}
              />
              Homepage slideshow
            </label>
            <p className="manager-error" role="alert">
              {formError}
            </p>
            <button type="submit" className="gold-button" disabled={busy}>
              {busy ? 'Saving…' : 'Save photo'}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
