import { database } from '../../../db/gallery';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    database().prepare('SELECT 1').get();
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
