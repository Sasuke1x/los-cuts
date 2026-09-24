import { writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import {
  listWork,
  deleteWork,
  saveWork,
  reorder,
  dataDirectory,
} from '../../../../db/gallery';
import { isGalleryEditor, sameOrigin } from '../../../gallery-access';
import { categories, type Work } from '../../../../content/gallery-types';
const MAX_BYTES = 10 * 1024 * 1024;
function details(input: unknown) {
  const p = input as Partial<Work>;
  if (
    !p ||
    typeof p.title !== 'string' ||
    !p.title.trim() ||
    p.title.length > 120 ||
    !Array.isArray(p.categories) ||
    !p.categories.length ||
    p.categories.length > 7 ||
    p.categories.some(
      (c) => typeof c !== 'string' || !categories.slice(1).includes(c as never),
    ) ||
    typeof p.visible !== 'boolean' ||
    typeof p.featured !== 'boolean'
  )
    throw Error('Add a title and choose at least one category.');
  return {
    title: p.title.trim(),
    categories: [...new Set(p.categories)],
    visible: p.visible,
    featured: p.featured,
  };
}
function mime(bytes: Uint8Array) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return 'image/jpeg';
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b))
    return 'image/png';
  if (
    new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' &&
    new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP'
  )
    return 'image/webp';
  return null;
}
export async function GET() {
  if (!(await isGalleryEditor()))
    return Response.json(
      { error: 'Sign in with an authorized account.' },
      { status: 403 },
    );
  return Response.json(
    { items: await listWork(true) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
export async function POST(request: Request) {
  if (!(await isGalleryEditor()))
    return Response.json({ error: 'Not authorized.' }, { status: 403 });
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid request origin.' }, { status: 403 });
  if (Number(request.headers.get('content-length') || 0) > MAX_BYTES + 100000)
    return Response.json(
      { error: 'Choose a photo smaller than 10 MB.' },
      { status: 413 },
    );
  try {
    const form = await request.formData();
    const file = form.get('photo');
    if (!(file instanceof File) || file.size > MAX_BYTES || file.size === 0)
      return Response.json(
        { error: 'Choose a JPG, PNG, or WebP photo smaller than 10 MB.' },
        { status: 400 },
      );
    const p = details(JSON.parse(String(form.get('details'))));
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = mime(bytes);
    if (!type)
      return Response.json(
        { error: 'Only JPG, PNG, and WebP photos are supported.' },
        { status: 415 },
      );
    const id = crypto.randomUUID();
    await listWork(true);
    const filePath = path.join(dataDirectory(), 'uploads', id);
    await writeFile(filePath, bytes, { flag: 'wx' });
    try {
      saveWork(
        { id, src: '/api/gallery/media/' + id, ...p, position: Date.now() },
        type,
      );
    } catch (e) {
      await unlink(filePath);
      throw e;
    }
    return Response.json({ ok: true, id }, { status: 201 });
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof Error && e.message.startsWith('Add a title')
            ? e.message
            : 'Could not save the photo. Please try again.',
      },
      { status: 400 },
    );
  }
}
export async function PATCH(request: Request) {
  if (!(await isGalleryEditor()))
    return Response.json({ error: 'Not authorized.' }, { status: 403 });
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const body = (await request.json()) as Partial<Work>;
    const p = details(body);
    const existing = (await listWork(true)).find((x) => x.id === body.id);
    if (!existing)
      return Response.json({ error: 'Photo not found.' }, { status: 404 });
    saveWork({ ...existing, ...p });
    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { error: 'Could not save changes. Check the title and categories.' },
      { status: 400 },
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isGalleryEditor()) || !sameOrigin(request))
    return Response.json({ error: 'Not authorized.' }, { status: 403 });
  try {
    const { ids } = await request.json();
    const items = await listWork(true);
    if (
      !Array.isArray(ids) ||
      ids.length !== items.length ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !items.some((p) => p.id === id))
    )
      return Response.json(
        { error: 'The gallery changed. Reload and try again.' },
        { status: 409 },
      );
    reorder(ids);
    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { error: 'Could not save photo order.' },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isGalleryEditor()) || !sameOrigin(request))
    return Response.json({ error: 'Not authorized.' }, { status: 403 });
  try {
    const { id } = await request.json();
    if (typeof id !== 'string' || !id)
      return Response.json({ error: 'Choose a photo.' }, { status: 400 });
    const existing = (await listWork(true)).find((photo) => photo.id === id);
    if (!existing)
      return Response.json({ error: 'Photo not found. Reload the gallery.' }, { status: 404 });
    deleteWork(id);
    if (/^[a-f0-9-]{36}$/.test(id) && existing.src === '/api/gallery/media/' + id) {
      await unlink(path.join(dataDirectory(), 'uploads', id)).catch((error) => {
        if (error.code !== 'ENOENT') console.error('Could not clean up deleted gallery upload', error.code);
      });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Could not delete the photo. Please try again.' }, { status: 400 });
  }
}
