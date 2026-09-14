import { listWork } from '../../../db/gallery';
export async function GET() {
  try {
    return Response.json(
      { items: await listWork() },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return Response.json(
      { error: 'The gallery is temporarily unavailable.' },
      { status: 503 },
    );
  }
}
