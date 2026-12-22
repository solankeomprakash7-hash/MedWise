'use client';
import { StarButton } from '../StarButton';
/* Razorpay checkout (UPI, cards, netbanking). The server creates the order and checks the signature; the plan unlocks at once. */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { readUtm } from '@/lib/utm';
import { withBase } from '@/lib/base';

type Rzp = { open: () => void; on: (ev: 'payment.failed', f: (r: { error?: { description?: string } }) => void) => void };
declare global { interface Window { Razorpay?: new (o: object) => Rzp } }

function loadCheckout() {
  return new Promise<void>((res, rej) => {
    if (window.Razorpay) return res();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => res(); s.onerror = () => rej(new Error('Could not load Razorpay. Check your connection.'));
    document.body.appendChild(s);
  });
}

export function PayButton({ label, signedIn }: { label: string; signedIn: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  if (!signedIn) return <StarButton tone="agar" className="w-full" onClick={() => router.push('/account?next=/pricing')}>Sign in to continue</StarButton>;

  const pay = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await fetch(withBase('/api/pay/order'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ utm: readUtm() }) });
      const o = await r.json();
      if (!r.ok) throw new Error(o.code === 'not_configured' ? 'Payments open soon. Please check back shortly.' : o.error || 'Could not start the payment.');
      await loadCheckout();
      const rz = new window.Razorpay!({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: 'INR',
        name: 'MedWise Bug & Drug', description: o.name, prefill: { email: o.email }, theme: { color: '#a8221b' },
        handler: async (resp: Record<string, string>) => {
          setMsg('Confirming your payment…');
          const v = await fetch(withBase('/api/pay/verify'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resp) });
          if (v.ok) { window.dispatchEvent(new Event('bd:plan')); router.push('/account?welcome=1'); router.refresh(); }
          else setMsg('Payment received; unlocking can take a minute. Refresh this page shortly, or write to us if it does not unlock.');
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on('payment.failed', (f) => { setMsg(f.error?.description || 'The payment did not go through. No money was taken.'); setBusy(false); });
      rz.open();
    } catch (e) { setMsg((e as Error).message); setBusy(false); }
  };

  return (
    <div>
      <StarButton tone="agar" className="w-full" onClick={pay} disabled={busy}>{busy ? 'Opening…' : label}</StarButton>
      {msg && <p role="status" className="mt-3 text-ink-soft">{msg}</p>}
    </div>
  );
}
