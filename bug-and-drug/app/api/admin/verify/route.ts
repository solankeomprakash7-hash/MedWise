/* Admin only: marks a user's email as confirmed, for people whose confirmation link will not open on their phone. */
import { admin, adminConfigured, json } from '@/lib/server/firebaseAdmin';
import { getViewer } from '@/lib/server/viewer';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!adminConfigured()) return json({ error: 'No database connected.' }, 501);
  const v = await getViewer();
  if (!v?.admin) return json({ error: 'Not allowed.' }, 403);
  const email = String(((await req.json().catch(() => ({}))) as { email?: unknown }).email ?? '').trim().toLowerCase();
  if (!email.includes('@')) return json({ error: 'Type the email they signed up with.' }, 400);
  const { auth } = admin();
  try {
    const u = await auth.getUserByEmail(email);
    if (!u.emailVerified) await auth.updateUser(u.uid, { emailVerified: true });
    return json({ ok: true, already: u.emailVerified });
  } catch {
    return json({ error: 'No account with that email. Ask them to create one first.' }, 404);
  }
}
