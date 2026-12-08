import * as React from 'react';
import { useApp } from '../EcgApp';
import { auth } from '../../lib/firebase';
import { Check, Minus, KeyRound } from 'lucide-react';
import { track } from '../lib/track';
import { COMPARE, FEATS, PLAN, inr, priceNow } from '../data/plans';
import { BUSINESS } from '../data/business';

type RzpFailure = { error?: { description?: string; reason?: string } };
declare global { interface Window { Razorpay?: new (o: object) => { open: () => void; on: (ev: 'payment.failed', f: (r: RzpFailure) => void) => void } } }
const loadCheckout = () => new Promise<void>((res, rej) => {
  if (window.Razorpay) return res();
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = () => res(); s.onerror = () => rej(new Error('Could not load the payment window.'));
  document.body.appendChild(s);
});

export default function Upgrade({ code }: { code?: string }) {
  const { plan, user, signIn } = useApp();
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState('');
  const price = priceNow(), paid = plan !== 'free';
  const until = price.ends.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  async function buy() {
    track('select_plan', { plan: 'full', signed_in: !!user });
    // Not signed in: remember the choice, so checkout opens by itself right after sign-in instead of a second tap.
    if (!user) { try { sessionStorage.setItem('mw-buy', '1'); } catch { /* storage blocked */ } signIn(); return; }
    setBusy(true); setMsg('');
    try {
      const token = await auth.currentUser!.getIdToken();
      const r = await fetch('/.netlify/functions/ecg-order', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ plan: 'pro', period: 'year' }) });
      if (r.status === 501) { const d = await r.json().catch(() => ({})) as { missing?: string[] };
        throw new Error(`Payments are not switched on yet. Your account stays on the free plan for now.${d.missing?.length ? ` (Setup: ${d.missing.join(', ')} not found.)` : ''}`); }
      if (!r.ok) { const e = await r.json().catch(() => ({})) as { code?: string };
        throw new Error(e.code === 'razorpay_auth' ? 'Payments are being set up. Please try again later, or write to us.' : 'Could not start the payment. Please try again.'); }
      const o = await r.json();
      const item = { item_id: 'full-year', item_name: 'Full access, 12 months', price: o.amount / 100 };
      track('begin_checkout', { currency: 'INR', value: o.amount / 100, items: [item] });
      await loadCheckout();
      const rzp = new window.Razorpay!({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: 'INR', name: 'MedWise ECG',
        description: 'Full access, 12 months', prefill: { email: user.email || '', name: user.displayName || '' },
        theme: { color: '#1a1c49' },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch('/.netlify/functions/ecg-verify', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await auth.currentUser!.getIdToken()}` }, body: JSON.stringify(resp) });
          if (v.ok) track('purchase', { currency: 'INR', value: o.amount / 100, transaction_id: o.orderId, plan: 'full', period: 'year' });
          setMsg(v.ok ? 'Payment received. Full access is open: every module is unlocked for 12 months.' : 'Payment received but not yet confirmed. It will activate within a few minutes; contact us if it does not.');
        },
        modal: { ondismiss: () => { setBusy(false); setMsg(m => m || 'Payment cancelled. You have not been charged.'); } },
      });
      // a failed attempt (declined card, UPI timeout): Razorpay keeps the window open so they can retry
      rzp.on('payment.failed', f => (track('payment_failed', { plan: 'full', reason: f.error?.reason || '' }), setMsg(`Payment failed: ${f.error?.description || 'please try again or use another method'}. You have not been charged.`)));
      rzp.open();
    } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  }

  React.useEffect(() => {
    if (!user || paid) return;
    let pending = false; try { pending = sessionStorage.getItem('mw-buy') === '1'; sessionStorage.removeItem('mw-buy'); } catch { /* storage blocked */ }
    if (pending) buy();
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="flex flex-col gap-6">
      <div><p className="eyebrow eyebrow-dot">Plans</p><h1 className="text-3xl md:text-4xl font-display mt-1">Learn free. Unlock everything once.</h1>
        <p className="text-muted mt-1">One payment, 12 months, every module. No subscription, nothing renews. Pay by UPI, card or net banking.</p></div>

      <div className="grid md:grid-cols-[1fr_1.25fr] gap-4 items-stretch">
        <div className="card p-5 flex flex-col gap-3">
          <p className="font-display text-xl text-ink">Free</p>
          <div><p className="font-mono text-2xl tabular-nums">₹0</p><p className="text-xs text-muted mt-1">Free for ever. No card needed.</p></div>
          <ul className="flex flex-col gap-1.5 text-sm flex-1">{FEATS.free.map(f => <li key={f} className="flex gap-2"><Check size={16} className="text-ok shrink-0 mt-0.5" />{f}</li>)}</ul>
          {plan === 'free' ? <a href="#/lab" className="btn-secondary">Start learning free</a> : <p className="text-xs text-muted">Included in your plan</p>}
        </div>

        <div className="card p-5 md:p-6 flex flex-col gap-3 border-ink shadow-[inset_0_3px_0_var(--color-gold)]">
          <div className="flex items-start justify-between gap-2"><p className="font-display text-xl text-ink">{PLAN.name}</p>
            {price.launch && <span className="chip-gold">Launch price</span>}</div>
          <div>
            <p className="tabular-nums"><span className="font-mono text-3xl">{inr(price.rupees)}</span>{price.launch && <s className="font-mono text-lg text-muted ml-2">{inr(price.full)}</s>}<span className="text-muted"> for {PLAN.months} months</span></p>
            <p className="text-xs text-muted mt-1">About {inr(Math.round(price.rupees / PLAN.months))} a month, paid once.{price.launch ? ` Launch price until ${until}; ${inr(price.full)} after that.` : ''}</p>
          </div>
          <ul className="flex flex-col gap-1.5 text-sm flex-1">{FEATS.full.map(f => <li key={f} className="flex gap-2"><Check size={16} className="text-ok shrink-0 mt-0.5" />{f}</li>)}</ul>
          {plan === 'pro' ? <p className="text-sm font-bold text-ok">You have {PLAN.name}</p>
            : <button className="btn-primary btn-arrow" disabled={busy} onClick={buy}>{busy ? 'Opening…' : user ? `Unlock everything for ${inr(price.rupees)}` : `Sign in and unlock for ${inr(price.rupees)}`}</button>}
          {!user && plan !== 'pro' && <p className="text-xs text-muted">Sign in with Google takes one tap. Your payment window opens straight after.</p>}
        </div>
      </div>
      {msg && <p className="text-sm text-ink" role="status">{msg}</p>}
      <AccessCode initial={code} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[480px]">
          <caption className="text-left px-5 pt-5 pb-3 text-xl font-medium text-ink">Free and {PLAN.name}, side by side</caption>
          <thead><tr className="border-b border-line text-left">
            <th scope="col" className="px-5 py-2.5 font-medium text-muted">Feature</th>
            <th scope="col" className="px-3 py-2.5 font-medium">Free</th><th scope="col" className="px-3 py-2.5 font-medium">{PLAN.name}</th>
          </tr></thead>
          <tbody>{COMPARE.map(([f, ...cells]) => <tr key={f} className="border-b border-line last:border-b-0">
            <th scope="row" className="px-5 py-2.5 text-left font-normal">{f}</th>
            {cells.map((c, i) => <td key={i} className="px-3 py-2.5">{c === true ? <Check size={16} className="text-ok" aria-label="Included" /> : c === false ? <Minus size={16} className="text-line-strong" aria-label="Not included" /> : c}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <div className="grid md:grid-cols-3 gap-4 text-sm">
        <div><p className="font-medium">Is Free really free?</p><p className="text-muted mt-1">Yes. Every lesson, the Library and the first two modules in full never expire and need no card.</p></div>
        <div><p className="font-medium">Will I be charged again?</p><p className="text-muted mt-1">No. One payment covers 12 months. Nothing renews; when it ends you return to Free and keep your progress.</p></div>
        <div><p className="font-medium">Something went wrong with a payment?</p><p className="text-muted mt-1">Write to us from <a className="underline" href="#/legal/contact">contact</a>. Refunds within {BUSINESS.refundDays} days of the first purchase.</p></div>
      </div>
      <p className="text-xs text-muted">Prices in Indian rupees, including taxes. See <a className="underline" href="#/legal/refunds">refunds</a> and <a className="underline" href="#/legal/terms">terms</a>. Colleges and hospitals: seat licences for whole batches on request through <a className="underline" href="#/legal/contact">contact</a>.</p>
    </section>
  );
}

/** Pilot or institution access code: unlocks a plan until a set date, checked on the server (ecg-redeem). */
function AccessCode({ initial }: { initial?: string }) {
  const { user, plan, signIn } = useApp();
  const [code, setCode] = React.useState(initial ? decodeURIComponent(initial).toUpperCase() : '');
  const [busy, setBusy] = React.useState(false);
  const [res, setRes] = React.useState<{ ok: boolean; text: string } | null>(null);
  const redeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { signIn(); return; }
    if (!code.trim()) { setRes({ ok: false, text: 'Type the code you were given.' }); return; }
    setBusy(true); setRes(null);
    try {
      const r = await fetch('/.netlify/functions/ecg-redeem', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await auth.currentUser!.getIdToken()}` }, body: JSON.stringify({ code }) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 501) setRes({ ok: false, text: `Access codes are not switched on yet.${d.setup ? ` Setup: ${d.setup}` : ''}` });
      else if (!r.ok) setRes({ ok: false, text: d.error || 'The code could not be checked. Please try again.' });
      else {
        const until = d.until ? new Date(d.until).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        const name = d.plan === 'pro' ? 'Full access' : 'Student';
        setRes({ ok: true, text: d.unchanged ? `You already have ${name}${until ? ` until ${until}` : ''}, so nothing changed.` : `Done: ${name} is unlocked until ${until}. Every module on that plan is open now.` });
      }
    } catch { setRes({ ok: false, text: 'No connection. Check your internet and try again.' }); }
    setBusy(false);
  };
  return (
    <form onSubmit={redeem} className="card p-5 flex flex-wrap items-end gap-3" aria-labelledby="code-h">
      <div className="flex-1 min-w-[14rem]">
        <p id="code-h" className="font-medium flex items-center gap-2"><KeyRound size={16} className="text-accent-ink" />Have an access code?</p>
        <p className="text-sm text-muted mt-0.5">From a pilot, your college or your hospital. {user ? '' : 'Sign in first, with a verified email.'}{plan !== 'free' && user ? ` You are on ${plan === 'pro' ? 'Full access' : 'Student'} now.` : ''}</p>
      </div>
      <label className="sr-only" htmlFor="access-code">Access code</label>
      <input id="access-code" className="input !w-56 font-mono uppercase" value={code} onChange={e => setCode(e.target.value)} placeholder="Your code" autoComplete="off" spellCheck={false} />
      <button className="btn-primary" disabled={busy}>{busy ? 'Checking…' : user ? 'Unlock' : 'Sign in to unlock'}</button>
      {res && <p role="status" className={`w-full text-sm ${res.ok ? 'text-ok' : 'text-bad'}`}>{res.text}</p>}
    </form>
  );
}
