/* Verifies the Razorpay checkout signature and unlocks the plan at once. */
import { json, missingPaymentSettings, rzp } from '@/lib/server/firebaseAdmin';
import { activate } from '@/lib/server/payments';
import { getViewer } from '@/lib/server/viewer';
import { validSignature } from '@/lib/server/util';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (missingPaymentSettings().length) return json({ error: 'Payments are not configured yet' }, 501);
  const v = await getViewer();
  if (!v) return json({ error: 'Sign in first' }, 401);
  const b = await req.json().catch(() => ({}));
  const { razorpay_order_id: oid, razorpay_payment_id: pid, razorpay_signature: sig } = b as Record<string, string>;
  if (!oid || !pid || !sig) return json({ error: 'Missing payment fields' }, 400);
  if (!validSignature(`${oid}|${pid}`, sig, rzp().secret)) return json({ error: 'Bad signature' }, 400);
  if (!(await activate(oid, pid, { uid: v.uid, via: 'browser' }))) return json({ error: 'Unknown order' }, 400);
  return json({ ok: true });
}
