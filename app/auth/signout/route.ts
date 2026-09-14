import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { database } from '../../../db/gallery';
import { COOKIE, tokenHash, sameOrigin } from '../../gallery-access';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  const jar = await cookies(),
    token = jar.get(COOKIE)?.value;
  if (token)
    database()
      .prepare('DELETE FROM sessions WHERE token=?')
      .run(tokenHash(token));
  jar.delete(COOKIE);
  return NextResponse.redirect(
    new URL('/', process.env.SITE_URL || request.url),
    303,
  );
}
