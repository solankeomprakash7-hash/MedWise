// Redeems a pilot or institution access code: unlocks a plan until the code's end date, with no payment.
// Codes live only in the Netlify environment variable ECG_ACCESS_CODES, never in the browser:
//   ECG_ACCESS_CODES = CODE:plan:YYYY-MM-DD[,CODE:plan:YYYY-MM-DD...]
//   (CODE is your own unguessable word, e.g. letters and digits; never write a real code in this repository:
//   Netlify's secret scan stops the deploy if an environment variable's value appears in the code)
// Needs FIREBASE_SERVICE_ACCOUNT as well. Each redemption is recorded in Firestore `redemptions/{uid}` (server only).
import { timingSafeEqual } from 'node:crypto';
import { admin, json, uidFrom } from './_ecgShared';

type Code = { code: string; plan: 'student' | 'pro'; until: string };
const RANK = { free: 0, student: 1, pro: 2 } as const;
const MAX_TRIES = 8, WINDOW_MS = 60 * 60 * 1000; // wrong codes per account per hour

/** Reads ECG_ACCESS_CODES, forgiving the usual typing differences: surrounding quotes, spaces, capital letters,
 *  commas / semicolons / new lines between entries, and dates written YYYY-MM-DD, DD-MM-YYYY or DD/MM/YYYY. */
function parseCodes() {
  const raw = (process.env.ECG_ACCESS_CODES || '').trim().replace(/^["']|["']$/g, '');
  const valid: Code[] = []; let invalid = 0;
  for (const entry of raw.split(/[,;\n]/).map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean)) {
    const [code = '', planRaw = '', dateRaw = ''] = entry.split(':').map(x => x.trim());
    const plan = planRaw.toLowerCase();
    let d = dateRaw; const m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(d);
    if (m) d = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    if (!code || (plan !== 'student' && plan !== 'pro') || !/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(Date.parse(d))) { invalid++; continue; }
    valid.push({ code: code.toUpperCase(), plan, until: `${d}T23:59:59.000Z` });
  }
  return { valid, invalid, present: !!raw };
}
const codes = () => parseCodes().valid;
/** Why codes are off, for the person setting them up (never reveals a code). */
function setupProblem(): string | null {
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!sa) return 'FIREBASE_SERVICE_ACCOUNT is not set for Functions in Netlify.';
  try { const j = JSON.parse(sa); if (!j.private_key || !j.client_email) return 'FIREBASE_SERVICE_ACCOUNT is not the full service-account file.'; }
  catch { return 'FIREBASE_SERVICE_ACCOUNT is not valid JSON: paste the whole downloaded file, including the { and }.'; }
  const c = parseCodes();
  if (!c.present) return 'ECG_ACCESS_CODES is not set for Functions in Netlify.';
  if (!c.valid.length) return `ECG_ACCESS_CODES has no entry in the form CODE:pro:2027-01-31 (${c.invalid} could not be read).`;
  return null;
}
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const problem = setupProblem();
  if (problem) { console.error('ecg-redeem setup:', problem); return json({ error: 'Access codes are not switched on.', setup: problem }, 501); }
  const uid = await uidFrom(req); if (!uid) return json({ error: 'Sign in with a verified email first.' }, 401);
  const { code } = await req.json().catch(() => ({})) as { code?: string };
  const entered = String(code || '').trim().toUpperCase().slice(0, 64);
  const { db } = admin(), log = db.doc(`redemptions/${uid}`);

  // Slow down guessing: a limited number of wrong codes per account per hour.
  const prev = (await log.get()).data() || {};
  const now = Date.now(), recent = (prev.fails || []).filter((t: number) => now - t < WINDOW_MS);
  if (recent.length >= MAX_TRIES) return json({ error: 'Too many wrong codes. Try again in an hour.' }, 429);

  const hit = codes().find(c => same(c.code, entered));
  if (!hit) { await log.set({ fails: [...recent, now] }, { merge: true }); return json({ error: 'That code is not valid. Check the spelling and try again.' }, 400); }
  if (hit.until < new Date().toISOString()) return json({ error: 'That code has expired.' }, 400);

  const user = db.doc(`users/${uid}`); const cur = (await user.get()).data() || {};
  const curPlan = (cur.planUntil && cur.planUntil >= new Date().toISOString() ? cur.plan : 'free') as keyof typeof RANK;
  // Never downgrade: keep a better plan, or the same plan with a later end date.
  if ((RANK[curPlan] ?? 0) > RANK[hit.plan] || (curPlan === hit.plan && cur.planUntil >= hit.until))
    return json({ ok: true, plan: curPlan, until: cur.planUntil, unchanged: true });
  await user.set({ plan: hit.plan, planUntil: hit.until }, { merge: true });
  await log.set({ code: hit.code, plan: hit.plan, until: hit.until, at: new Date().toISOString(), fails: [] }, { merge: true });
  return json({ ok: true, plan: hit.plan, until: hit.until });
};
