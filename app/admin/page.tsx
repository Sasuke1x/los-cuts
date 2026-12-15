import { redirect } from 'next/navigation';
import { writeFile, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { isGalleryEditor } from '../gallery-access';
import { cms } from '../../db/cms';
import { database, dataDirectory, listWork } from '../../db/gallery';
import {
  sectionTypes,
  defaultPages,
  addableTypes,
  newSection,
  blankFields,
  validatePage,
  type Fields,
  type Field,
  type Section,
  type PageDocument,
} from '../../content/cms';
import './editor.css';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Website editor | LOS CUTS',
  robots: { index: false, follow: false },
};
async function authorized() {
  if (!(await isGalleryEditor())) redirect('/admin/login');
}
function getFields(
  form: FormData,
  spec: Record<string, Field>,
  values: Fields,
  prefix: string,
): Fields {
  return Object.fromEntries(
    Object.entries(spec).map(([k, f]) => {
      const name = prefix + '.' + k;
      return [
        k,
        f.type === 'list'
          ? (values[k] as Fields[]).map((v, i) =>
              getFields(form, f.fields!, v, name + '.' + i),
            )
          : f.type === 'image'
            ? {
                src: String(form.get(name + '.src') || ''),
                alt: String(form.get(name + '.alt') || ''),
              }
            : String(form.get(name) || ''),
      ];
    }),
  );
}
async function edit(form: FormData) {
  'use server';
  await authorized();
  const id = String(form.get('id'));
  let message = 'Draft saved.';
  try {
    const store = cms();
    const doc = validatePage(JSON.parse(String(form.get('document'))));
    if (doc.id !== id) throw Error('Choose a page.');
    doc.name = String(form.get('page-name'));
    doc.seo = {
      title: String(form.get('seo-title')),
      description: String(form.get('seo-description')),
      image: {
        src: String(form.get('seo-image.src') || ''),
        alt: String(form.get('seo-image.alt') || ''),
      },
      noindex: form.get('noindex') === 'on',
    };
    for (const s of doc.sections) {
      s.label = String(form.get('label.' + s.id));
      s.visible = form.get('visible.' + s.id) === 'on';
      s.fields = getFields(
        form,
        sectionTypes[s.type].fields,
        s.fields,
        'fields.' + s.id,
      );
    }
    const [command, sectionId, key, indexString] = String(
      form.get('command') || 'save',
    ).split('|');
    const section = doc.sections.find((s) => s.id === sectionId);
    const index = doc.sections.findIndex((s) => s.id === sectionId);
    if (command === 'up' && index > 0)
      [doc.sections[index - 1], doc.sections[index]] = [
        doc.sections[index],
        doc.sections[index - 1],
      ];
    if (command === 'down' && index >= 0 && index < doc.sections.length - 1)
      [doc.sections[index + 1], doc.sections[index]] = [
        doc.sections[index],
        doc.sections[index + 1],
      ];
    if (command === 'remove')
      doc.sections = doc.sections.filter((s) => s.id !== sectionId);
    if (command === 'add-section') {
      const type = String(form.get('new-type'));
      if (!addableTypes.includes(type)) throw Error('Choose a section type.');
      doc.sections.push(newSection(type, randomUUID()));
    }
    if (command.startsWith('list') && section) {
      const spec = sectionTypes[section.type].fields[key];
      if (spec?.type !== 'list') throw Error('Choose a list.');
      const rows = section.fields[key] as Fields[];
      const i = Number(indexString);
      if (command === 'listadd') rows.push(blankFields(spec.fields!));
      if (command === 'listremove') rows.splice(i, 1);
      if (command === 'listup' && i > 0 && i < rows.length)
        [rows[i - 1], rows[i]] = [rows[i], rows[i - 1]];
      if (command === 'listdown' && i >= 0 && i < rows.length - 1)
        [rows[i + 1], rows[i]] = [rows[i], rows[i + 1]];
    }
    const version = Number(form.get('version'));
    if (command === 'revert') {
      const live = store.get(id, true);
      if (!live) throw Error('This page has no published version.');
      store.save(live.document, version);
      message = 'Draft reset to the published page.';
    } else if (command === 'restore') {
      store.restore(id, Number(form.get('revision')), version);
      message =
        'Previous version restored as a draft. Preview it before publishing.';
    } else {
      store.save(doc, version, command === 'publish');
      if (command === 'publish')
        message = 'Published. The website now uses these changes.';
    }
  } catch (e) {
    message = e instanceof Error ? e.message : 'Could not save. Try again.';
  }
  redirect(
    '/admin?id=' +
      encodeURIComponent(id) +
      '&message=' +
      encodeURIComponent(message),
  );
}
async function create(form: FormData) {
  'use server';
  await authorized();
  const slug = String(form.get('slug')).trim();
  try {
    const doc: PageDocument = {
      id: slug,
      slug: '/' + slug,
      name: String(form.get('name')).trim(),
      seo: {
        title: String(form.get('name')).trim() + ' | LOS CUTS',
        description: '',
        image: { src: '/og.png', alt: 'Los Cuts' },
        noindex: false,
      },
      sections: [newSection('text', randomUUID())],
    };
    doc.sections[0].fields.heading = doc.name;
    if (
      cms()
        .list()
        .some((x) => x.document.id === slug || x.document.slug === doc.slug)
    )
      throw Error('That address is already in use.');
    cms().save(doc, 0);
  } catch (e) {
    redirect(
      '/admin?message=' +
        encodeURIComponent(
          e instanceof Error ? e.message : 'Could not create page.',
        ),
    );
  }
  redirect('/admin?id=' + encodeURIComponent(slug));
}
async function upload(form: FormData) {
  'use server';
  await authorized();
  const id = String(form.get('page'));
  let message =
    'Photo uploaded. Choose it from a photo selector, save the draft, then publish.';
  try {
    const file = form.get('photo');
    if (!(file instanceof File) || !file.size || file.size > 10 * 1024 * 1024)
      throw Error('Choose a JPG, PNG, or WebP under 10 MB.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    const head = new TextDecoder().decode(bytes.slice(0, 12));
    const mime =
      bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
        ? 'image/jpeg'
        : [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b)
          ? 'image/png'
          : head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP'
            ? 'image/webp'
            : '';
    if (!mime) throw Error('Use a JPG, PNG, or WebP photo.');
    cms();
    const asset = randomUUID();
    const dest = path.join(dataDirectory(), 'uploads', asset);
    await writeFile(dest, bytes, { flag: 'wx' });
    try {
      database()
        .prepare('INSERT INTO cms_assets VALUES (?,?,?)')
        .run(asset, mime, String(form.get('alt') || file.name).slice(0, 250));
    } catch (e) {
      await unlink(dest);
      throw e;
    }
  } catch (e) {
    message = e instanceof Error ? e.message : 'Could not upload.';
  }
  redirect(
    '/admin?id=' +
      encodeURIComponent(id) +
      '&message=' +
      encodeURIComponent(message),
  );
}
type Asset = { src: string; alt: string };
function PhotoField({
  name,
  value,
  assets,
  label,
}: {
  name: string;
  value: any;
  assets: Asset[];
  label: string;
}) {
  return (
    <fieldset className="cms-photo-field">
      <legend>{label}</legend>
      {value.src && <img src={value.src} alt={value.alt} />}
      <label>
        Choose photo
        <select name={name + '.src'} defaultValue={value.src}>
          <option value="">Use website default / no photo</option>
          {value.src && <option value={value.src}>Current photo</option>}
          {assets
            .filter((x) => x.src !== value.src)
            .map((x) => (
              <option key={x.src} value={x.src}>
                {x.alt || 'Uploaded photo'}
              </option>
            ))}
        </select>
      </label>
      <label>
        Photo description (alt text)
        <input name={name + '.alt'} defaultValue={value.alt} maxLength={250} />
      </label>
    </fieldset>
  );
}
function FieldsEditor({
  spec,
  values,
  prefix,
  assets,
  sectionId,
}: {
  spec: Record<string, Field>;
  values: Fields;
  prefix: string;
  assets: Asset[];
  sectionId: string;
}) {
  return (
    <>
      {Object.entries(spec).map(([key, f]) => {
        const name = prefix + '.' + key;
        const value = values[key];
        if (f.type === 'image')
          return (
            <PhotoField
              key={name}
              name={name}
              value={value}
              assets={assets}
              label={f.label}
            />
          );
        if (f.type === 'list')
          return (
            <fieldset key={name} className="cms-list">
              <legend>{f.label}</legend>
              {(value as Fields[]).map((row, i) => (
                <details key={i}>
                  <summary>
                    {String(
                      row.title || row.name || row.caption || 'Item ' + (i + 1),
                    )}
                  </summary>
                  <FieldsEditor
                    spec={f.fields!}
                    values={row}
                    prefix={name + '.' + i}
                    assets={assets}
                    sectionId={sectionId}
                  />
                  <div className="cms-row-actions">
                    <button
                      name="command"
                      value={`listup|${sectionId}|${key}|${i}`}
                      disabled={!i}
                    >
                      Move up
                    </button>
                    <button
                      name="command"
                      value={`listdown|${sectionId}|${key}|${i}`}
                      disabled={i === (value as Fields[]).length - 1}
                    >
                      Move down
                    </button>
                    <button
                      name="command"
                      value={`listremove|${sectionId}|${key}|${i}`}
                    >
                      Remove item
                    </button>
                  </div>
                </details>
              ))}
              <button name="command" value={`listadd|${sectionId}|${key}`}>
                Add item
              </button>
            </fieldset>
          );
        return (
          <label key={name}>
            {f.label}
            {f.type === 'long' ? (
              <textarea
                name={name}
                defaultValue={String(value)}
                rows={4}
                maxLength={6000}
              />
            ) : (
              <input
                name={name}
                defaultValue={String(value)}
                maxLength={f.type === 'url' || f.type === 'video' ? 2000 : 500}
              />
            )}
          </label>
        );
      })}
    </>
  );
}
export default async function Editor({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; message?: string }>;
}) {
  await authorized();
  const query = await searchParams;
  const store = cms();
  const pages = store.list();
  const current = store.get(query.id || 'home') || pages[0];
  const page = current.document;
  const assets: Asset[] = [
    ...(await listWork()).map((x) => ({ src: x.src, alt: x.title })),
    ...database()
      .prepare('SELECT * FROM cms_assets ORDER BY rowid DESC')
      .all()
      .map((x) => ({ src: '/api/cms/media/' + x.id, alt: String(x.alt) })),
  ];
  const history = store.history(page.id);
  return (
    <main className="cms-editor">
      <header className="cms-editor-header">
        <a href="/admin">
          Los Cuts <span>Website editor</span>
        </a>
        <nav>
          <a href="/admin/gallery">Gallery & slideshow</a>
          <a href="/" target="_blank">
            View website ↗
          </a>
          <form action="/auth/signout" method="post">
            <button>Sign out</button>
          </form>
        </nav>
      </header>
      <div className="cms-editor-layout">
        <aside>
          <h2>Pages</h2>
          <nav>
            {pages.map((x) => (
              <a
                aria-current={x.document.id === page.id ? 'page' : undefined}
                href={'/admin?id=' + x.document.id}
                key={x.document.id}
              >
                {x.document.name}
                {!x.published && <small>Draft</small>}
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
                  required
                  maxLength={64}
                />
              </label>
              <button>Create draft</button>
            </form>
          </details>
          <details>
            <summary>Upload a website photo</summary>
            <p>
              Save page edits before uploading. Uploaded photos appear in every
              photo selector.
            </p>
            <form action={upload}>
              <input type="hidden" name="page" value={page.id} />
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
              <button>Upload photo</button>
            </form>
          </details>
        </aside>
        <div className="cms-editor-content">
          <h1>{page.name}</h1>
          <p>
            Save a draft to keep changes private. Publish when you’re ready.
            Section and photo order follow the saved list.
          </p>
          {query.message && (
            <p className="cms-notice" role="status">
              {query.message}
            </p>
          )}
          <form action={edit}>
            <input type="hidden" name="id" value={page.id} />
            <input type="hidden" name="version" value={current.version} />
            <input type="hidden" name="document" value={JSON.stringify(page)} />
            <div className="cms-savebar">
              <button name="command" value="save">
                Save draft
              </button>
              {page.id !== 'site' && (
                <a href={'/admin/preview/' + page.id} target="_blank">
                  Preview saved draft ↗
                </a>
              )}
              <button name="command" value="revert">
                Reset draft to live
              </button>
              <button className="cms-publish" name="command" value="publish">
                Publish changes
              </button>
            </div>
            <label>
              Page name
              <input
                name="page-name"
                defaultValue={page.name}
                required
                maxLength={100}
              />
            </label>
            <details className="cms-section">
              <summary>Search & social sharing</summary>
              <label>
                Search title
                <input
                  name="seo-title"
                  defaultValue={page.seo.title}
                  required
                  maxLength={120}
                />
              </label>
              <label>
                Search description
                <textarea
                  name="seo-description"
                  defaultValue={page.seo.description}
                  maxLength={320}
                  rows={3}
                />
              </label>
              <PhotoField
                name="seo-image"
                value={page.seo.image}
                assets={assets}
                label="Social share photo"
              />
              <label className="cms-check">
                <input
                  type="checkbox"
                  name="noindex"
                  defaultChecked={page.seo.noindex}
                />
                Keep this page out of search results
              </label>
              <p>
                Page address: {page.slug}. Search engines choose when to refresh
                their listings.
              </p>
            </details>
            <h2>Page sections</h2>
            {page.sections.map((s, i) => (
              <details className="cms-section" key={s.id}>
                <summary>
                  {s.label}
                  {!s.visible ? ' (hidden)' : ''}
                </summary>
                <label>
                  Section name
                  <input
                    name={'label.' + s.id}
                    defaultValue={s.label}
                    maxLength={100}
                  />
                </label>
                <label className="cms-check">
                  <input
                    type="checkbox"
                    name={'visible.' + s.id}
                    defaultChecked={s.visible}
                  />
                  Show this section
                </label>
                <div className="cms-row-actions">
                  <button name="command" value={'up|' + s.id} disabled={!i}>
                    Move section up
                  </button>
                  <button
                    name="command"
                    value={'down|' + s.id}
                    disabled={i === page.sections.length - 1}
                  >
                    Move section down
                  </button>
                  <button name="command" value={'remove|' + s.id}>
                    Remove section
                  </button>
                </div>
                <FieldsEditor
                  spec={sectionTypes[s.type].fields}
                  values={s.fields}
                  prefix={'fields.' + s.id}
                  assets={assets}
                  sectionId={s.id}
                />
              </details>
            ))}
            {page.id !== 'site' && (
              <div className="cms-add">
                <label>
                  Add a section
                  <select name="new-type">
                    {addableTypes.map((t) => (
                      <option key={t} value={t}>
                        {sectionTypes[t].label}
                      </option>
                    ))}
                  </select>
                </label>
                <button name="command" value="add-section">
                  Add section
                </button>
              </div>
            )}
            {history.length > 0 && (
              <details>
                <summary>Restore an earlier published version</summary>
                <p>
                  Restoring creates a draft. Publish it to update the website.
                </p>
                <select name="revision">
                  {history.map((x) => (
                    <option value={Number(x.id)} key={Number(x.id)}>
                      {new Date(Number(x.at)).toLocaleString('en-US', {
                        timeZone: 'America/New_York',
                      })}{' '}
                      ET
                    </option>
                  ))}
                </select>
                <button name="command" value="restore">
                  Restore as draft
                </button>
              </details>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}
