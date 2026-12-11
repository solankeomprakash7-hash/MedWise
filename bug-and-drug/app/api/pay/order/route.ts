/* Creates a Razorpay order. The amount comes from content/settings.json via the server, never from the browser. */
import { admin, json, missingPaymentSettings, rzp } from '@/lib/server/firebaseAdmin';
import { currentPrice, ORDERS } from '@/lib/server/payments';
import { getViewer } from '@/lib/server/viewer';
import { sanitizeUtm } from '@/lib/server/util';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const missing = missingPaymentSettings();
  if (missing.length) { console.error('Payments off; missing', missing); return json({ error: 'Payments are not configured yet', code: 'not_configured' }, 501); }
  const v = await getViewer();
  if (!v) return json({ error: 'Sign in first' }, 401);
  const body = await req.json().catch(() => ({}));
  const price = await currentPrice();
  const plan = price.founding ? 'founding' : 'annual';
  const amount = price.rupees * 100; // paise
  const { keyId, secret } = rzp();
  const basic = Buffer.from(`${keyId}:${secret}`).toString('base64');
  let r: Response;
  try {
    r = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST', headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, currency: 'INR', receipt: `bd_${v.uid.slice(0, 12)}_${Date.now()}`, notes: { uid: v.uid, product: 'bug-drug', plan } }),
    });
  } catch (e) { console.error('Razorpay unreachable', e); return json({ error: 'Could not reach Razorpay', code: 'razorpay_unreachable' }, 502); }
  if (r.status === 401) { console.error('Razorpay rejected the keys: check the key ID and secret are a pair, and both test or both live.'); return json({ error: 'Payment keys are not valid', code: 'razorpay_auth' }, 502); }
  if (!r.ok) { console.error('Razorpay order failed', r.status, await r.text().catch(() => '')); return json({ error: 'Razorpay refused the order', code: 'razorpay_error' }, 502); }
  const o = (await r.json()) as { id: string };
  await admin().db.doc(`${ORDERS}/${o.id}`).set({ uid: v.uid, email: v.email, plan, amount, status: 'created', createdAt: new Date().toISOString(), utm: sanitizeUtm(body.utm) });
  return json({ orderId: o.id, amount, keyId, email: v.email, name: price.name });
}
