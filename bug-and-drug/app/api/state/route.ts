/* Progress sync: the learner's saved progress, flashcard boxes, streak, missed questions and case scores. */
import { admin, json } from '@/lib/server/firebaseAdmin';
import { getViewer } from '@/lib/server/viewer';

export const runtime = 'nodejs';
const MAX_BYTES = 400_000;

export async function GET() {
  const v = await getViewer();
  if (!v) return json({ error: 'Sign in first' }, 401);
  const snap = await admin().db.doc(`users/${v.uid}/bugdrug/state`).get();
  return json({ state: snap.exists ? snap.get('data') ?? null : null });
}

export async function PUT(req: Request) {
  const v = await getViewer();
  if (!v) return json({ error: 'Sign in first' }, 401);
  const text = await req.text();
  if (text.length > MAX_BYTES) return json({ error: 'Too large' }, 413);
  let data: unknown;
  try { data = JSON.parse(text); } catch { return json({ error: 'Bad body' }, 400); }
  if (!data || typeof data !== 'object') return json({ error: 'Bad body' }, 400);
  await admin().db.doc(`users/${v.uid}/bugdrug/state`).set({ data, updatedAt: new Date().toISOString() });
  return json({ ok: true });
}
