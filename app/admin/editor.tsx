'use client';
import { useEffect, useState, useRef } from 'react';
import {
  sectionTypes,
  addableTypes,
  newSection,
  defaultPages,
  validatePage,
  type PageDocument,
  type ImageValue,
  type Section,
} from '../../content/cms';
import type { SiteMedia } from '../../content/site-media';
import { create, savePage, upload } from './actions';
import { FieldsEditor, PhotoField, Order, Library, moved } from './fields';

type RecordState = {
  document: PageDocument;
  published: boolean;
  changed: boolean;
  version: number;
};
type Revision = { id: number; at: number };
type Props = {
  initial: RecordState;
  initialAssets: ImageValue[];
  media: SiteMedia;
  pages: {
    id: string;
    name: string;
    changed: boolean;
    sections: { id: string; label: string; words: string }[];
  }[];
  initialHistory: Revision[];
  message?: string;
  signupEnabled: boolean;
  shopEnabled: boolean;
};
const notices = {
  save: 'Draft saved.',
  publish: 'Published. The website now uses these changes.',
  restore:
    'Previous version restored as a draft. Check the preview before publishing.',
  revert: 'Draft reset to the published page.',
};

export default function Editor({
  initial,
  pages,
  initialAssets,
  initialHistory,
  message,
  media,
  signupEnabled,
  shopEnabled,
}: Props) {
  const [search, setSearch] = useState('');
  const query = search.toLowerCase().trim();
  const results = query
    ? pages.flatMap((p) =>
        p.sections
          .filter((s) => (p.name.toLowerCase() + ' ' + s.words).includes(query))
          .map((s) => ({ ...s, id: s.id, pageId: p.id, name: p.name })),
      )
    : [];
  const [saved, setSaved] = useState(initial);
  const [page, setPage] = useState(initial.document);
  const [history, setHistory] = useState(initialHistory);
  const [assets, setAssets] = useState(initialAssets);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(message || '');
  const add = useRef<HTMLSelectElement>(null);
  const revision = useRef<HTMLSelectElement>(null);
  const dirty = JSON.stringify(saved.document) !== JSON.stringify(page);
  const site = page.id === 'site';
  const template = defaultPages.find((p) => p.id === page.id);
  const missing =
    template?.sections.filter(
      (s) => !page.sections.some((x) => x.id === s.id),
    ) || [];
  const preview = '/admin/preview/' + page.id;
  const currentUrl = site ? '/' : saved.document.slug;
  const state = dirty
    ? 'Unsaved changes'
    : saved.changed
      ? saved.published
        ? 'Draft • changes are private'
        : 'Draft • new page'
      : 'Published version';
  useEffect(() => {
    if (!dirty && !busy) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, busy]);
  function update(patch: Partial<PageDocument>) {
    setPage({ ...page, ...patch });
    setNotice('');
    setError('');
  }
  function editSection(index: number, patch: Partial<Section>) {
    update({
      sections: page.sections.map((s, i) =>
        i === index ? { ...s, ...patch } : s,
      ),
    });
  }
  function show(id: string) {
    requestAnimationFrame(() => {
      const panel = document.getElementById(
        'section-' + id,
      ) as HTMLDetailsElement | null;
      if (panel) {
        panel.open = true;
        panel.scrollIntoView({ block: 'start' });
      }
    });
  }
  useEffect(() => {
    const anchor = location.hash.slice(1);
    if (anchor.startsWith('section-')) show(anchor.slice(8));
  }, []);
  function insert(s: Section) {
    const sections = page.sections.slice();
    const last = sections.findIndex((v) => v.type === 'explore-end');
    sections.splice(
      s.type === 'explore-menu' ? 0 : last < 0 ? sections.length : last,
      0,
      s,
    );
    update({ sections });
    show(s.id);
  }
  async function save(command: keyof typeof notices, openPreview = false) {
    if (busy) return;
    if (
      command === 'revert' &&
      !confirm(
        'Discard all unpublished changes on this page and reset it to the live version?',
      )
    )
      return;
    if (
      command === 'restore' &&
      (saved.changed || dirty) &&
      !confirm('Replace the current draft with the selected version?')
    )
      return;
    setNotice('');
    setError('');
    if (command === 'publish' || command === 'save') {
      try {
        validatePage(page);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : 'Check the highlighted fields.',
        );
        const invalid = document.querySelector<HTMLElement>(
          '.cms-editor-content [aria-invalid=true]',
        );
        if (invalid) {
          let owner = invalid.closest('details');
          while (owner) {
            owner.open = true;
            owner = owner.parentElement?.closest('details') ?? null;
          }
          invalid.focus();
        }
        return;
      }
    }
    setBusy(command === 'publish' ? 'Publishing…' : 'Saving…');
    try {
      const result = await savePage(
        page,
        saved.version,
        command,
        Number(revision.current?.value),
      );
      if (!result.record) {
        setError(result.error);
        return;
      }
      setPage(result.record.document);
      setSaved(result.record);
      setHistory(result.history);
      setNotice(notices[command]);
      if (openPreview) setTimeout(() => location.assign(preview), 100);
    } catch {
      setError(
        'Save could not be confirmed. Your edits are still here. Check your connection and retry.',
      );
    } finally {
      setBusy('');
    }
  }
  async function uploadFile(
    data: FormData,
    choose?: (image: ImageValue) => void,
  ) {
    if (busy) return;
    setNotice('');
    setError('');
    const file = data.get('photo');
    if (!(file instanceof File) || file.size > 10 * 1024 * 1024) {
      setError('Choose a JPG, PNG or WebP up to 10 MB.');
      return;
    }
    setBusy('Uploading photo…');
    try {
      const result = await upload(data);
      if (!result.asset) {
        setError(result.error);
        return;
      }
      setAssets((items) => [result.asset, ...items]);
      choose?.(result.asset);
      setNotice(
        choose
          ? 'Photo uploaded. Add a description, then save.'
          : 'Photo uploaded. Choose it in a page section.',
      );
    } catch {
      setError(
        'Could not upload the photo. Your edits are still here. Try again.',
      );
    } finally {
      setBusy('');
    }
  }
  const links = pages.map((p) =>
    p.id === page.id
      ? { ...p, name: saved.document.name, changed: saved.changed }
      : p,
  );
  return (
    <Library.Provider value={{ assets, media, uploadFile }}>
      <main className="cms-editor">
        <header className="cms-editor-header">
          <a href="/admin">
            Los Cuts <span>Website editor</span>
          </a>
          <nav>
            <a href="/admin/gallery">Gallery & slideshow</a>
            <a href={currentUrl} target="_blank" rel="noopener">
              View website ↗
            </a>
            <form action="/auth/signout" method="post">
              <button>Sign out</button>
            </form>
          </nav>
        </header>
        <div className="cms-editor-layout">
          <aside>
            <div className="cms-find">
              <input
                type="search"
                aria-label="Find text or a section"
                placeholder="Find text or a section"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {query && (
                <div>
                  {results.map((r) => (
                    <a
                      key={r.pageId + '/' + r.id}
                      href={'/admin?id=' + r.pageId + '#section-' + r.id}
                      onClick={(e) => {
                        if (r.pageId === page.id) {
                          e.preventDefault();
                          setSearch('');
                          show(r.id);
                        }
                      }}
                    >
                      {r.name} · {r.label}
                    </a>
                  ))}
                  {!results.length && (
                    <p>No matching sections. Try a word from the page.</p>
                  )}
                </div>
              )}
            </div>
            <h2>Pages</h2>
            <select
              aria-label="Choose a page"
              value={page.id}
              onChange={(e) => location.assign('/admin?id=' + e.target.value)}
            >
              {links.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.changed ? ' (draft)' : ''}
                </option>
              ))}
            </select>
            <nav>
              {links.map((p) => (
                <a
                  key={p.id}
                  aria-current={p.id === page.id ? 'page' : undefined}
                  href={'/admin?id=' + p.id}
                >
                  {p.name}
                  {p.changed && <small>Draft</small>}
                </a>
              ))}
            </nav>
            <details>
              <summary>Create a page</summary>
              <form action={create}>
                <label>
                  Page name
                  <input name="name" required maxLength={100} />
                </label>
                <label>
                  Page address
                  <input
                    name="slug"
                    placeholder="new-page"
                    pattern="[a-z][a-z0-9-]*"
                    autoCapitalize="none"
                    required
                    maxLength={64}
                  />
                </label>
                <p>
                  Use lowercase letters, numbers and hyphens. Start with a
                  letter.
                </p>
                <button disabled={dirty || !!busy}>Create draft</button>
                {dirty && <p>Save your current page first.</p>}
              </form>
            </details>
            <details>
              <summary>Upload a website photo</summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void uploadFile(new FormData(e.currentTarget));
                }}
              >
                <label>
                  Photo
                  <input
                    type="file"
                    name="photo"
                    accept="image/jpeg,image/png,image/webp"
                    required
                  />
                </label>
                <label>
                  Description
                  <input name="alt" maxLength={250} />
                </label>
                <button disabled={!!busy}>Upload photo</button>
              </form>
            </details>
          </aside>
          <div className="cms-editor-content" aria-busy={!!busy}>
            <h1>{saved.document.name}</h1>
            <div className="cms-savebar">
              <div className="cms-row-actions">
                <button disabled={!!busy} onClick={() => save('save')}>
                  Save draft
                </button>
                {dirty ? (
                  <button disabled={!!busy} onClick={() => save('save', true)}>
                    Save & preview
                  </button>
                ) : (
                  <a href={preview} target="_blank" rel="noopener">
                    Preview saved draft
                  </a>
                )}
                <button
                  disabled={!!busy}
                  className="cms-publish"
                  onClick={() => save('publish')}
                >
                  Publish changes
                </button>
              </div>
              <p role="status" className={error ? 'cms-error' : ''}>
                {busy || error || notice || state}
                {(error.includes('session expired') ||
                  error.includes('Sign in again')) && (
                  <>
                    {' '}
                    <a target="_blank" rel="noopener" href="/admin/login">
                      Sign in
                    </a>
                  </>
                )}
                {error.includes('another window') && (
                  <>
                    {' '}
                    <a
                      target="_blank"
                      rel="noopener"
                      href={'/admin?id=' + page.id}
                    >
                      Open the latest version in a new tab
                    </a>
                  </>
                )}
              </p>
            </div>
            <div inert={!!busy}>
              {!site && (
                <p className="cms-path">
                  {saved.published ? (
                    <a href={currentUrl} target="_blank" rel="noopener">
                      View live page ↗
                    </a>
                  ) : (
                    'New page'
                  )}{' '}
                  · {page.slug}
                </p>
              )}
              {!template && (
                <p>
                  After publishing, add <strong>{page.slug}</strong> to
                  Navigation & footer so visitors can find it.
                </p>
              )}
              {['home', 'gallery', 'explore'].includes(page.id) && (
                <p className="cms-tip">
                  For haircut photos and the home slideshow, open{' '}
                  <a
                    href="/admin/gallery#portfolio"
                    target="_blank"
                    rel="noopener"
                  >
                    Gallery & slideshow ↗
                  </a>
                  . Gallery saves go live immediately.
                </p>
              )}
              {page.id === 'items' && (
                <p className="cms-tip">
                  Shopify controls checkout, stock and the selling price. Update
                  the displayed price here too.{' '}
                  {shopEnabled
                    ? 'The shop link is on.'
                    : 'The shop link is off.'}
                </p>
              )}
              {page.id === 'capobello' && (
                <p className="cms-tip">
                  {signupEnabled
                    ? 'Email signup is on. Visitors see the email button.'
                    : 'Email signup is off. Visitors see the follow button and the message before signup opens.'}
                </p>
              )}
              {site && (
                <p>
                  Preview the menu and footer on the live home page layout.
                  Publishing updates the main site. Explore has its own menu and
                  footer.
                </p>
              )}
              <h2>Page sections</h2>
              {page.sections.map((s, i) => (
                <details
                  className="cms-section"
                  key={s.id}
                  id={'section-' + s.id}
                >
                  <summary>
                    {s.label || sectionTypes[s.type].label}
                    {!s.visible ? ' (hidden)' : ''}
                  </summary>
                  <label className="cms-check">
                    <input
                      type="checkbox"
                      checked={s.visible}
                      onChange={(e) =>
                        editSection(i, { visible: e.target.checked })
                      }
                    />
                    Show this section
                  </label>
                  {s.type === 'film' && (
                    <p>
                      <a
                        target="_blank"
                        rel="noopener"
                        href="/admin/gallery#website-media-heading"
                      >
                        Upload a welcome video ↗
                      </a>
                      . Clear the video URL below to use it.
                    </p>
                  )}
                  <FieldsEditor
                    spec={sectionTypes[s.type].fields}
                    values={s.fields}
                    prefix={'fields.' + s.id}
                    mode={
                      page.id === 'home' && s.type === 'gallery'
                        ? 'home-gallery'
                        : s.type
                    }
                    change={(fields) => editSection(i, { fields })}
                  />
                  <label>
                    Section name in this editor
                    <input
                      value={s.label}
                      maxLength={100}
                      onChange={(e) =>
                        editSection(i, { label: e.target.value })
                      }
                    />
                  </label>
                  {!site &&
                    !['explore-menu', 'explore-end'].includes(s.type) && (
                      <Order
                        section
                        index={
                          i - Number(page.sections[0]?.type === 'explore-menu')
                        }
                        length={
                          page.sections.filter(
                            (x) =>
                              !['explore-menu', 'explore-end'].includes(x.type),
                          ).length
                        }
                        move={(to) => {
                          update({
                            sections: moved(
                              page.sections,
                              i,
                              to +
                                Number(
                                  page.sections[0]?.type === 'explore-menu',
                                ),
                            ),
                          });
                          show(s.id);
                        }}
                        remove={() =>
                          update({
                            sections: page.sections.filter(
                              (x) => x.id !== s.id,
                            ),
                          })
                        }
                      />
                    )}
                </details>
              ))}
              {missing.map((s) => (
                <button key={s.id} onClick={() => insert(structuredClone(s))}>
                  Add back {s.label} with original content
                </button>
              ))}
              {!site && (
                <div className="cms-add">
                  <label>
                    Add a section
                    <select ref={add}>
                      {addableTypes.map((t) => (
                        <option key={t} value={t}>
                          {sectionTypes[t].label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    onClick={() =>
                      insert(
                        newSection(add.current!.value, crypto.randomUUID()),
                      )
                    }
                  >
                    Add section
                  </button>
                </div>
              )}
              {!site && (
                <details className="cms-section">
                  <summary>Search & social sharing</summary>
                  <label>
                    Page name in this editor
                    <input
                      aria-invalid={!page.name.trim()}
                      value={page.name}
                      maxLength={100}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </label>
                  <label>
                    Search title
                    <input
                      aria-invalid={!page.seo.title.trim()}
                      value={page.seo.title}
                      maxLength={120}
                      onChange={(e) =>
                        update({ seo: { ...page.seo, title: e.target.value } })
                      }
                    />
                  </label>
                  <label>
                    Search description
                    <textarea
                      rows={3}
                      maxLength={320}
                      value={page.seo.description}
                      onChange={(e) =>
                        update({
                          seo: { ...page.seo, description: e.target.value },
                        })
                      }
                    />
                  </label>
                  <PhotoField
                    name="seo-image"
                    label="Social share photo"
                    value={page.seo.image}
                    change={(image) => update({ seo: { ...page.seo, image } })}
                  />
                  <label className="cms-check">
                    <input
                      type="checkbox"
                      checked={page.seo.noindex}
                      onChange={(e) =>
                        update({
                          seo: { ...page.seo, noindex: e.target.checked },
                        })
                      }
                    />
                    Keep this page out of search results
                  </label>
                </details>
              )}
              {history.length > 0 && (
                <details className="cms-section">
                  <summary>Restore an earlier published version</summary>
                  <label>
                    Published version
                    <select key={history[0].id} ref={revision}>
                      {history.map((x) => (
                        <option key={x.id} value={x.id}>
                          {new Date(x.at).toLocaleString('en-US', {
                            timeZone: 'America/New_York',
                          })}{' '}
                          ET
                        </option>
                      ))}
                    </select>
                  </label>
                  <button onClick={() => save('restore')}>
                    Restore as draft
                  </button>
                </details>
              )}
              <div className="cms-row-actions">
                {dirty && (
                  <button
                    onClick={() => {
                      if (confirm('Discard edits since your last save?')) {
                        setPage(saved.document);
                        setError('');
                        setNotice('Unsaved changes discarded.');
                      }
                    }}
                  >
                    Discard unsaved edits
                  </button>
                )}
                {saved.published && (
                  <button
                    disabled={!dirty && !saved.changed}
                    onClick={() => save('revert')}
                  >
                    Reset draft to live
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </Library.Provider>
  );
}
