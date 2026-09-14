import { database, dataDirectory } from '../../../../../db/gallery';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { isGalleryEditor } from '../../../../gallery-access';
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const row = database()
    .prepare('SELECT visible,mime FROM gallery_work WHERE id=?')
    .get(id);
  if (!row || (!row.visible && !(await isGalleryEditor())))
    return new Response(null, { status: 404 });
  try {
    const bytes = await readFile(path.join(dataDirectory(), 'uploads', id));
    return new Response(bytes, {
      headers: {
        'Content-Type': String(row.mime || 'image/jpeg'),
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
