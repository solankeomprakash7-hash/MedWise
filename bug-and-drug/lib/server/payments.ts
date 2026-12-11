/* Bug & Drug payments. Orders live in bdPayments (not the ECG course's payments collection),
   so neither product's webhook can unlock the other. */
import { extendYear } from '../access';
import { loadSettings } from '../content';
import { priceNow } from '../pricing';
import { admin } from './firebaseAdmin';

export const ORDERS = 'bdPayments';
const STATS = 'bdStats/founding';

export async function currentPrice() {
  let sold = 0;
  try { sold = ((await admin().db.doc(STATS).get()).get('sold') as number) ?? 0; } catch { /* not configured: show the founding price */ }
  return priceNow(loadSettings().offer, sold);
}

/**
 * Marks order `oid` paid and extends the learner's plan by a year. Safe to call twice (browser and webhook):
 * the status check runs inside the transaction. `uid`, when given, must own the order.
 */
export async function activate(oid: string, pid: string, opts: { uid?: string; amount?: number; via: 'browser' | 'webhook' }) {
  const { db } = admin();
  const pay = db.doc(`${ORDERS}/${oid}`);
  return db.runTransaction(async (t) => {
    const ps = await t.get(pay);
    if (!ps.exists || (opts.uid && ps.get('uid') !== opts.uid)) return false;
    if (opts.amount != null && opts.amount !== ps.get('amount')) return false;
    if (ps.get('status') === 'paid') return true;
    const userRef = db.doc(`users/${ps.get('uid')}`);
    const stats = db.doc(STATS);
    const [user, st] = [await t.get(userRef), await t.get(stats)];
    const bd = (user.get('bugDrug') ?? {}) as { until?: string; since?: string };
    const now = new Date();
    t.set(userRef, { bugDrug: { plan: ps.get('plan'), until: extendYear(bd.until, now), since: bd.since ?? now.toISOString() } }, { merge: true });
    if (ps.get('plan') === 'founding') t.set(stats, { sold: ((st.get('sold') as number) ?? 0) + 1 }, { merge: true });
    t.update(pay, { status: 'paid', paymentId: pid, paidAt: now.toISOString(), activatedVia: opts.via });
    return true;
  });
}
