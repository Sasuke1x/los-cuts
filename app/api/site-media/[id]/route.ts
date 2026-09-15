import { stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import path from 'node:path';
import { mediaDatabase } from '../../../../db/site-media';
import { dataDirectory } from '../../../../db/gallery';
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const row = mediaDatabase()
    .prepare('SELECT mime FROM site_media WHERE id=?')
    .get(id);
  if (!row) return new Response(null, { status: 404 });
  try {
    const file = path.join(dataDirectory(), 'uploads', id),
      { size } = await stat(file);
    let start = 0,
      end = size - 1;
    const range = request.headers.get('range');
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!m || (!m[1] && !m[2]))
        return new Response(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${size}` },
        });
      if (!m[1]) start = Math.max(0, size - Number(m[2]));
      else {
        start = Number(m[1]);
        if (m[2]) end = Math.min(end, Number(m[2]));
      }
      if (start > end || start >= size)
        return new Response(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${size}` },
        });
    }
    const headers: Record<string, string> = {
      'Content-Type': String(row.mime),
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    };
    if (range) headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    return new Response(
      Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream,
      { status: range ? 206 : 200, headers },
    );
  } catch {
    return new Response(null, { status: 404 });
  }
}
