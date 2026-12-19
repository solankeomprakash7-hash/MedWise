/* College edition enquiries: saved for Dr. Solanke to follow up (shown on the admin page). */
import { createHash } from 'node:crypto';
import { admin, adminConfigured, json } from '@/lib/server/firebaseAdmin';
import { sanitizeUtm } from '@/lib/server/util';

export const runtime = 'nodejs';
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const text = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export async function POST(req: Request) {
  if (!adminConfigured()) return json({ error: 'not_configured' }, 501);
  const body = await req.json().catch(() => ({}));
  const email = text(body.email, 254).toLowerCase();
  if (!EMAIL.test(email)) return json({ error: 'Please enter a valid email address.' }, 400);
  if (text(body.website, 10)) return json({ ok: true }); // a hidden field only bots fill in
  const id = createHash('sha256').update(email).digest('hex').slice(0, 32);
  await admin().db.doc(`bdLeads/${id}`).set(
    { email, name: text(body.name, 80), college: text(body.college, 160), role: text(body.role, 60), at: new Date().toISOString(), utm: sanitizeUtm(body.utm) },
    { merge: true },
  );
  return json({ ok: true });
}
