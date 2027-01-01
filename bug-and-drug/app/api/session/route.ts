/* Turns a Firebase sign-in into a secure 14-day session cookie, and records the sign-up source (UTM) once. */
import { cookies } from 'next/headers';
import { admin, adminConfigured, json } from '@/lib/server/firebaseAdmin';
import { SESSION_COOKIE, SIGNED_IN_FLAG } from '@/lib/server/viewer';
import { sanitizeUtm } from '@/lib/server/util';

export const runtime = 'nodejs';
const DAYS = 14;

export async function POST(req: Request) {
  if (!adminConfigured()) return json({ error: 'Accounts are not configured yet', code: 'not_configured' }, 501);
  const body = await req.json().catch(() => ({}));
  const idToken = typeof body.idToken === 'string' ? body.idToken : '';
  if (!idToken) return json({ error: 'Missing sign-in token' }, 400);
  const { auth, db } = admin();
  let decoded;
  try { decoded = await auth.verifyIdToken(idToken); } catch { return json({ error: 'Sign-in expired. Please try again.' }, 401); }
  if (!decoded.email_verified) return json({ error: 'Please verify your email first.' }, 403);
  const jar = await cookies();
  // A new session needs a fresh sign-in. Someone already signed in on this device may extend their own session,
  // so a person who uses the app is not signed out every 14 days.
  if (Date.now() / 1000 - decoded.auth_time > 5 * 60) {
    const mine = jar.get(SESSION_COOKIE)?.value;
    const uid = mine ? await auth.verifySessionCookie(mine, true).then((d) => d.uid, () => null) : null;
    if (uid !== decoded.uid) return json({ error: 'Please sign in again.' }, 401);
  }

  const ref = db.doc(`users/${decoded.uid}`);
  const [cookie, snap] = await Promise.all([auth.createSessionCookie(idToken, { expiresIn: DAYS * 86_400_000 }), ref.get()]);
  const utm = sanitizeUtm(body.utm);
  const patch: Record<string, unknown> = { email: decoded.email ?? null };
  if (!snap.get('bugDrugJoined')) patch.bugDrugJoined = new Date().toISOString();
  if (!snap.get('bugDrugUtm') && utm) patch.bugDrugUtm = utm;
  if (snap.get('email') !== patch.email || Object.keys(patch).length > 1) await ref.set(patch, { merge: true });

  const opts = { maxAge: DAYS * 86_400, path: '/', sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };
  jar.set(SESSION_COOKIE, cookie, { ...opts, httpOnly: true });
  jar.set(SIGNED_IN_FLAG, '1', opts);
  return json({ ok: true });
}

export async function DELETE() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(SIGNED_IN_FLAG);
  return json({ ok: true });
}
