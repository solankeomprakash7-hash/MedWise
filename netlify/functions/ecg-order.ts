// Creates a Razorpay order for a plan. The amount is set here, never by the browser.
import { PRICES, admin, configured, json, missingSettings, rzp, uidFrom } from './_ecgShared';

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if (!configured()) { console.error('Payments off; missing', missingSettings()); return json({ error: 'Payments are not configured', missing: missingSettings() }, 501); }
  const uid = await uidFrom(req); if (!uid) return json({ error: 'Sign in first' }, 401);
  const { plan, period } = await req.json().catch(() => ({}));
  const amount = PRICES[plan]?.[period]; if (!amount) return json({ error: 'Unknown plan' }, 400);
  const { keyId, secret } = rzp();
  const basic = Buffer.from(`${keyId}:${secret}`).toString('base64');
  let r: Response;
  try {
    r = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, currency: 'INR', receipt: `ecg_${uid.slice(0, 12)}_${Date.now()}`, notes: { uid, plan, period } }) });
  } catch (e) { console.error('Razorpay unreachable', e); return json({ error: 'Could not reach Razorpay', code: 'razorpay_unreachable' }, 502); }
  // 401 from Razorpay means the key ID or secret in Netlify is wrong (or test and live keys are mixed). Not the learner's
  // sign-in, so it is reported as a server error with its own code, and logged for the Netlify function log.
  if (r.status === 401) { console.error(`Razorpay rejected the keys: key ID ${keyId.slice(0, 9)}… (${keyId.length} characters), secret ${secret.length} characters. Check both come from the same key pair and the same mode (test or live).`); return json({ error: 'Payment keys are not valid', code: 'razorpay_auth' }, 502); }
  if (!r.ok) { console.error('Razorpay order failed', r.status, await r.text().catch(() => '')); return json({ error: 'Razorpay refused the order', code: 'razorpay_error' }, 502); }
  const o = await r.json();
  await admin().db.doc(`payments/${o.id}`).set({ uid, plan, period, amount, status: 'created', createdAt: new Date().toISOString() });
  return json({ orderId: o.id, amount, keyId });
};
