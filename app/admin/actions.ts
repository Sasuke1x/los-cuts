'use server';
import { redirect } from 'next/navigation';
import { writeFile, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { isGalleryEditor } from '../gallery-access';
import { cms } from '../../db/cms';
import { database, dataDirectory } from '../../db/gallery';
import { newSection, validatePage, type PageDocument } from '../../content/cms';

export async function savePage(
  page: PageDocument,
  version: number,
  command: 'save' | 'publish' | 'restore' | 'revert',
  revision?: number,
) {
  if (!(await isGalleryEditor()))
    return {
      error:
        'Your session expired. Sign in again in a new tab, then retry here.',
    };
  const store = cms();
  try {
    if (!store.get(page.id)) throw Error('Choose an existing page.');
    if (command === 'restore') {
      store.restore(page.id, Number(revision), version);
    } else if (command === 'revert') {
      const live = store.get(page.id, true);
      if (!live) throw Error('This page has no published version.');
      store.save(live.document, version);
    } else {
      const doc = validatePage(page);
      if (command === 'publish' && !doc.sections.some((s) => s.visible))
        throw Error('Show at least one section before publishing.');
      store.save(doc, version, command === 'publish');
    }
    return {
      record: store.get(page.id)!,
      history: store
        .history(page.id)
        .map((r) => ({ id: Number(r.id), at: Number(r.at) })),
    };
  } catch (e) {
    return {
      error:
        e instanceof Error ? e.message : 'Could not save the page. Try again.',
    };
  }
}

export async function create(form: FormData) {
  if (!(await isGalleryEditor())) redirect('/admin/login');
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
export async function upload(form: FormData) {
  if (!(await isGalleryEditor()))
    return { error: 'Sign in again in a new tab, then retry the upload.' };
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
    return {
      asset: {
        src: '/api/cms/media/' + asset,
        alt: String(form.get('alt') || file.name).slice(0, 250),
      },
    };
  } catch (e) {
    return {
      error:
        e instanceof Error && /^(Choose|Use) a /.test(e.message)
          ? e.message
          : 'Could not upload the photo. Try again.',
    };
  }
}
