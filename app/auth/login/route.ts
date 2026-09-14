import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import {
  COOKIE,
  configured,
  passwordVersion,
  tokenHash,
  sameOrigin,
} from '../../gallery-access';
import { database } from '../../../db/gallery';
const derive = promisify(scrypt);
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  if (!configured()) return new Response(null, { status: 503 });
  if (Number(request.headers.get('content-length') || 0) > 4096)
    return new Response(null, { status: 413 });
  const db = database(),
    now = Date.now();
  db.prepare('DELETE FROM login_attempts WHERE at<?').run(now - 900000);
  if (
    Number(db.prepare('SELECT count(*) n FROM login_attempts').get()?.n) >= 30
  )
    return new Response(null, { status: 429 });
  db.prepare('INSERT INTO login_attempts VALUES (?)').run(now);
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!body || typeof body.password !== 'string' || body.password.length > 1024)
    return new Response(null, { status: 400 });
  const salt = randomBytes(16);
  const [a, b] = (await Promise.all([
    derive(body.password, salt, 64),
    derive(process.env.GALLERY_ADMIN_PASSWORD!, salt, 64),
  ])) as Buffer[];
  if (!timingSafeEqual(a, b)) return new Response(null, { status: 401 });
  const token = randomBytes(32).toString('hex'),
    expires = now + 7 * 86400000;
  db.prepare('DELETE FROM sessions WHERE expires<?').run(now);
  db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(
    tokenHash(token),
    expires,
    passwordVersion(),
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 7 * 86400,
  });
  return Response.json(
    { ok: true },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
