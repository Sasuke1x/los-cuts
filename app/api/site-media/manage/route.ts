import { writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { mediaDatabase, siteMedia } from '../../../../db/site-media';
import { dataDirectory } from '../../../../db/gallery';
import { isGalleryEditor, sameOrigin } from '../../../gallery-access';
import { mediaSlots, type MediaSlot } from '../../../../content/site-media';
const LIMIT = 100 * 1024 * 1024;
export async function GET() {
  if (!(await isGalleryEditor())) return new Response(null, { status: 403 });
  return Response.json(siteMedia(), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
export async function POST(request: Request) {
  if (!(await isGalleryEditor()) || !sameOrigin(request))
    return new Response(null, { status: 403 });
  if (Number(request.headers.get('content-length') || 0) > LIMIT + 100000)
    return Response.json(
      { error: 'Video must be under 100 MB.' },
      { status: 413 },
    );
  try {
    const form = await request.formData();
    const slot = String(form.get('slot')) as MediaSlot;
    if (!Object.hasOwn(mediaSlots, slot))
      return new Response(null, { status: 400 });
    const file = form.get('file');
    if (
      !(file instanceof File) ||
      !file.size ||
      file.size > (mediaSlots[slot].kind === 'video' ? LIMIT : 10 * 1024 * 1024)
    )
      return Response.json(
        { error: 'Choose a photo under 10 MB or video under 100 MB.' },
        { status: 400 },
      );
    const bytes = new Uint8Array(await file.arrayBuffer()),
      head = new TextDecoder().decode(bytes.slice(0, 16));
    let mime = '';
    if (mediaSlots[slot].kind === 'image') {
      if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
        mime = 'image/jpeg';
      else if (
        [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)
      )
        mime = 'image/png';
      else if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP')
        mime = 'image/webp';
    } else {
      if (
        head.slice(4, 8) === 'ftyp' &&
        file.name.toLowerCase().endsWith('.mp4')
      )
        mime = 'video/mp4';
      else if (
        [26, 69, 223, 163].every((v, i) => bytes[i] === v) &&
        file.name.toLowerCase().endsWith('.webm')
      )
        mime = 'video/webm';
    }
    if (!mime)
      return Response.json(
        { error: 'Use JPG, PNG, WebP photos or MP4/WebM video.' },
        { status: 415 },
      );
    const db = mediaDatabase(),
      id = randomUUID(),
      dest = path.join(dataDirectory(), 'uploads', id);
    const alt =
      String(form.get('alt') || mediaSlots[slot].alt)
        .trim()
        .slice(0, 160) || mediaSlots[slot].alt;
    await writeFile(dest, bytes, { flag: 'wx' });
    try {
      db.prepare(
        'INSERT INTO site_media VALUES (?,?,?,?) ON CONFLICT(slot) DO UPDATE SET id=excluded.id,mime=excluded.mime,alt=excluded.alt',
      ).run(slot, id, mime, alt);
    } catch (e) {
      await unlink(dest);
      throw e;
    }
    return Response.json({ ok: true, media: siteMedia() });
  } catch {
    return Response.json(
      { error: 'Could not save. Please try again.' },
      { status: 400 },
    );
  }
}

// Persist an empty override so removing the photo does not restore the default.
export async function DELETE(request: Request) {
  if (!(await isGalleryEditor()) || !sameOrigin(request))
    return new Response(null, { status: 403 });
  try {
    const { slot } = await request.json();
    if (slot !== 'events')
      return Response.json({ error: 'Choose the events photo.' }, { status: 400 });
    mediaDatabase().prepare(
      "INSERT INTO site_media(slot,id,mime,alt) VALUES (?, '', '', ?) ON CONFLICT(slot) DO UPDATE SET id='',mime='',alt=excluded.alt",
    ).run(slot, mediaSlots.events.alt);
    return Response.json({ ok: true, media: siteMedia() });
  } catch {
    return Response.json({ error: 'Could not remove the photo. Please try again.' }, { status: 400 });
  }
}
