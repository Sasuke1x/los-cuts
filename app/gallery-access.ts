import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';
import { database } from '../db/gallery';
export const COOKIE = 'los_gallery_session';
export function passwordVersion() {
  return createHash('sha256')
    .update(process.env.GALLERY_ADMIN_PASSWORD || '')
    .digest('hex');
}
export function tokenHash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
export function configured() {
  return (process.env.GALLERY_ADMIN_PASSWORD || '').length >= 16;
}
export async function isGalleryEditor() {
  if (!configured()) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !/^\w{64}$/.test(token)) return false;
  const row = database()
    .prepare('SELECT expires,version FROM sessions WHERE token=?')
    .get(tokenHash(token));
  return (
    !!row &&
    Number(row.expires) > Date.now() &&
    row.version === passwordVersion()
  );
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const allowed = process.env.SITE_URL
    ? new URL(process.env.SITE_URL).origin
    : new URL(request.url).origin;
  return !!origin && origin === allowed;
}
