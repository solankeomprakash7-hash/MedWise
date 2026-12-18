/* Access codes: a code from Dr. Solanke unlocks the full plan for a year, the same as paying.
   The codes live only in the hosting setting BD_ACCESS_CODES, never in the code or the database:
     BD_ACCESS_CODES = "WARDROUND:100, GUIDE2026:5, FRIENDS"
   Each entry is CODE or CODE:limit (how many people may use it; no limit if left out).
   The database keeps only a fingerprint of each code and how many times it has been used. */
import { createHash } from 'node:crypto';
import { extendYear } from '../access';
import { admin } from './firebaseAdmin';

const STORE = 'bdCodes';
const TRIES = 'bdCodeTries';
const MAX_TRIES_PER_HOUR = 8;

export const cleanCode = (raw: unknown) => (typeof raw === 'string' ? raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40) : '');
const fingerprint = (code: string) => createHash('sha256').update(`bd-code:${code}`).digest('hex').slice(0, 40);

/** The codes in the hosting setting, cleaned the same way a typed code is. */
export function parseCodes(setting: string | undefined): Map<string, number | null> {
  const out = new Map<string, number | null>();
  for (const part of (setting ?? '').split(',')) {
    const [c, n] = part.split(':');
    const code = cleanCode(c);
    if (code.length < 4) continue;
    const limit = n && /^\d+$/.test(n.trim()) ? Number(n.trim()) : null;
    out.set(code, limit);
  }
  return out;
}

export type RedeemResult = { ok: true; until: string } | { ok: false; error: string; status: number };

export async function redeem(uid: string, raw: unknown, now = new Date()): Promise<RedeemResult> {
  const code = cleanCode(raw);
  if (code.length < 4) return { ok: false, error: 'Please type the code exactly as you received it.', status: 400 };
  const { db } = admin();

  // A few tries an hour per account, so codes cannot be guessed.
  const tries = db.doc(`${TRIES}/${uid}`);
  const allowed = await db.runTransaction(async (t) => {
    const d = (await t.get(tries)).data() as { n?: number; from?: string } | undefined;
    const fresh = !d?.from || now.getTime() - new Date(d.from).getTime() > 3600_000;
    const n = fresh ? 1 : (d?.n ?? 0) + 1;
    t.set(tries, { n, from: fresh ? now.toISOString() : d!.from });
    return n <= MAX_TRIES_PER_HOUR;
  });
  if (!allowed) return { ok: false, error: 'Too many tries. Please wait an hour and try again.', status: 429 };

  const codes = parseCodes(process.env.BD_ACCESS_CODES);
  if (!codes.has(code)) return { ok: false, error: 'That code is not valid. Check it and try again.', status: 400 };
  const limit = codes.get(code) ?? null;
  const fp = fingerprint(code);

  return db.runTransaction(async (t): Promise<RedeemResult> => {
    const codeRef = db.doc(`${STORE}/${fp}`);
    const userRef = db.doc(`users/${uid}`);
    const [c, u] = [await t.get(codeRef), await t.get(userRef)];
    const bd = (u.get('bugDrug') ?? {}) as { until?: string; since?: string; codes?: string[] };
    if (bd.codes?.includes(fp)) return { ok: false, error: 'You have already used this code.', status: 409 };
    const uses = (c.get('uses') as number | undefined) ?? 0;
    if (limit !== null && uses >= limit) return { ok: false, error: 'This code has been used up.', status: 410 };
    const until = extendYear(bd.until, now);
    t.set(userRef, { bugDrug: { plan: bd.until && bd.until > now.toISOString() ? (u.get('bugDrug.plan') ?? 'code') : 'code', until, since: bd.since ?? now.toISOString(), codes: [...(bd.codes ?? []), fp] } }, { merge: true });
    t.set(codeRef, { uses: uses + 1, last: now.toISOString() }, { merge: true });
    return { ok: true, until };
  });
}
