/* Waitlist sign-ups: saved for Dr. Solanke (listed on the admin page with the link that brought each one). */
import { createHash } from 'node:crypto';
import { admin, adminConfigured, json } from '@/lib/server/firebaseAdmin';
import { sanitizeUtm } from '@/lib/server/util';

export const runtime = 'nodejs';
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const ROLES = ['MBBS student', 'Intern', 'Resident', 'Consultant', 'Other'];
const LISTS = ['clinician-pro'];
const text = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/** Tells the page whether it can save sign-ups here, or should send people to the backup form. */
export async function GET() {
  return json({ open: adminConfigured() });
}

export async function POST(req: Request) {
  if (!adminConfigured()) return json({ error: 'not_configured' }, 501);
  const body = await req.json().catch(() => ({}));
  const email = text(body.email, 254).toLowerCase();
  if (!EMAIL.test(email)) return json({ error: 'Please enter a valid email address.' }, 400);
  if (text(body.website, 10)) return json({ ok: true }); // a hidden field only bots fill in
  const role = ROLES.includes(text(body.role, 40)) ? text(body.role, 40) : '';
  const id = createHash('sha256').update(email).digest('hex').slice(0, 32);
  const ref = admin().db.doc(`bdWaitlist/${id}`);
  const already = (await ref.get()).exists;
  const list = LISTS.includes(text(body.list, 30)) ? { lists: { [text(body.list, 30)]: new Date().toISOString() } } : {};
  await ref.set({ email, name: text(body.name, 80), role, utm: sanitizeUtm(body.utm), ...list, ...(already ? {} : { at: new Date().toISOString() }) }, { merge: true });
  return json({ ok: true, already });
}
