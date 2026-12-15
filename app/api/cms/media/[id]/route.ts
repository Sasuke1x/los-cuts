import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { database, dataDirectory } from '../../../../../db/gallery';
import { cms } from '../../../../../db/cms';
import { isGalleryEditor } from '../../../../gallery-access';
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const store = cms();
  const row = database()
    .prepare('SELECT mime FROM cms_assets WHERE id=?')
    .get(id);
  if (!row) return new Response(null, { status: 404 });
  const referenced = store.list().some((p) => {
    const live = store.get(p.document.id, true);
    return (
      live && JSON.stringify(live.document).includes('/api/cms/media/' + id)
    );
  });
  if (!referenced && !(await isGalleryEditor()))
    return new Response(null, { status: 404 });
  try {
    return new Response(
      await readFile(path.join(dataDirectory(), 'uploads', id)),
      {
        headers: {
          'Content-Type': String(row.mime),
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'private, no-store',
        },
      },
    );
  } catch {
    return new Response(null, { status: 404 });
  }
}
