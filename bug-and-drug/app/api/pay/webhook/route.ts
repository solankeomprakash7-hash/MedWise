/* Razorpay webhook: unlocks the plan even if the learner closed the window before the browser confirmed.
   Razorpay → Account & Settings → Webhooks: URL https://medwise-bug-and-drug.netlify.app/bug-and-drug/api/pay/webhook, event order.paid,
   and a secret that is also saved as RAZORPAY_WEBHOOK_SECRET. Orders from the ECG course are acknowledged and ignored. */
import { adminConfigured, json, rzp } from '@/lib/server/firebaseAdmin';
import { activate } from '@/lib/server/payments';
import { validSignature } from '@/lib/server/util';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const secret = rzp().webhookSecret;
  if (!secret || !adminConfigured()) return json({ error: 'Webhook not configured' }, 501);
  const raw = await req.text(); // the signature covers the exact bytes Razorpay sent
  if (!validSignature(raw, req.headers.get('x-razorpay-signature') || '', secret)) return json({ error: 'Bad signature' }, 400);
  let ev: { event?: string; payload?: { order?: { entity?: { id?: string } }; payment?: { entity?: { id?: string; amount?: number; status?: string } } } };
  try { ev = JSON.parse(raw); } catch { return json({ error: 'Bad body' }, 400); }
  if (ev.event !== 'order.paid') return json({ ignored: ev.event ?? 'unknown' });
  const oid = ev.payload?.order?.entity?.id, pay = ev.payload?.payment?.entity;
  if (!oid || !pay?.id || pay.status !== 'captured') return json({ ignored: 'not captured' });
  return json({ ok: await activate(oid, pay.id, { amount: pay.amount, via: 'webhook' }) });
}
