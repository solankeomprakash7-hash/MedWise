/* Tells the app whether this person has Pro. 503 means "could not find out": the app then keeps what it knew and asks again,
   so a slow moment never turns a paying member back into a free one. */
import { cookies } from 'next/headers';
import { readViewer, SESSION_COOKIE, SIGNED_IN_FLAG } from '@/lib/server/viewer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const RENEW_AFTER = 3 * 86_400; // seconds

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

export async function GET() {
  let v;
  try { v = await readViewer(); } catch { return reply({ error: 'try again' }, 503); }
  if (!v) {
    const jar = await cookies();
    if (jar.get(SIGNED_IN_FLAG) || jar.get(SESSION_COOKIE)) { jar.delete(SIGNED_IN_FLAG); jar.delete(SESSION_COOKIE); }
    return reply({ signedIn: false, pro: false });
  }
  return reply({ signedIn: true, pro: v.pro || v.admin, until: v.pro ? v.until : undefined, renew: Date.now() / 1000 - v.since > RENEW_AFTER });
}
