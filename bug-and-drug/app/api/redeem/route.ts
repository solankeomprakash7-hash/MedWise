/* Unlocks the full plan with an access code (see lib/server/codes.ts). */
import { adminConfigured, json } from '@/lib/server/firebaseAdmin';
import { redeem } from '@/lib/server/codes';
import { getViewer } from '@/lib/server/viewer';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!adminConfigured()) return json({ error: 'Access codes work once the site is live. Please try again soon.' }, 501);
  const v = await getViewer();
  if (!v) return json({ error: 'Sign in first, then enter your code.' }, 401);
  const body = await req.json().catch(() => ({}));
  const r = await redeem(v.uid, (body as { code?: unknown }).code);
  return r.ok ? json({ ok: true, until: r.until }) : json({ error: r.error }, r.status);
}
