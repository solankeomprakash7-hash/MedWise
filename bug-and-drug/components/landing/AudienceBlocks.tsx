'use client';
/* Clinician-view blocks for the home page: Clinician Pro (coming), clinician pricing, and reviewers. */
import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { CLINICIAN_PLANS, CLINICIAN_PRO, REVIEWERS } from '@/content/landing-audiences';
import { readUtm } from '@/lib/utm';
import { withBase } from '@/lib/base';

function ProSignup({ fallbackUrl, id }: { fallbackUrl?: string; id: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    try {
      const r = await fetch(withBase('/api/waitlist'), { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: f.get('email'), website: f.get('website'), list: 'clinician-pro', role: 'Resident', utm: readUtm() }) });
      if (r.ok) return setState('done');
      const j = await r.json().catch(() => ({}));
      if (j.error === 'not_configured' && fallbackUrl) { window.open(fallbackUrl, '_blank', 'noopener'); setMsg('The sign-up form opened in a new tab.'); }
      else setMsg(j.error || 'Something went wrong. Please try again.');
      setState('error');
    } catch { setMsg('No connection. Please try again.'); setState('error'); }
  }
  if (state === 'done') return <p className="mt-5 rounded-[8px] border border-green/40 bg-green/5 px-4 py-3" role="status">You are on the early-access list. We will write when the new ward tools open.</p>;
  return (
    <form onSubmit={submit} className="mt-5 grid max-w-xl gap-3 sm:grid-cols-[1fr_auto]">
      <label className="sr-only" htmlFor={id}>Email address</label>
      <input id={id} name="email" type="email" required autoComplete="email" placeholder="you@hospital.in" className="min-h-12 rounded-[8px] border border-rule-strong bg-cream-raised px-4 text-[1.0625rem] placeholder:text-muted" />
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button type="submit" disabled={state === 'sending'} className="min-h-12 rounded-[8px] bg-marker px-6 font-semibold text-white transition-colors hover:bg-marker-deep disabled:opacity-60">
        {state === 'sending' ? 'Sending…' : CLINICIAN_PRO.button}
      </button>
      {state === 'error' && <p className="text-red sm:col-span-2" role="alert">{msg}</p>}
    </form>
  );
}

export function ClinicianPro({ fallbackUrl }: { fallbackUrl?: string }) {
  return (
    <section id="clinician-pro" className="reveal scroll-mt-24 border-t border-rule py-16 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <span className="label rounded-full bg-gold-wash px-2.5 py-1 !text-[0.6875rem] text-gold-ink">{CLINICIAN_PRO.badge}</span>
        <h2 className="mt-3 text-[2rem] leading-[1.05] sm:text-4xl">{CLINICIAN_PRO.title}</h2>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">{CLINICIAN_PRO.intro}</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CLINICIAN_PRO.items.map(([t, d]) => (
            <li key={t} className="rounded-[12px] border border-rule-strong bg-cream-raised p-4">
              <p className="flex items-start justify-between gap-3"><span className="text-[1.0625rem] font-semibold leading-snug">{t}</span><span className="label shrink-0 rounded-full bg-paper px-2 py-0.5 !text-[0.625rem] text-muted">Coming</span></p>
              <p className="mt-1 text-ink-soft">{d}</p>
            </li>
          ))}
        </ul>
        <ProSignup fallbackUrl={fallbackUrl} id="pro-email" />
      </div>
    </section>
  );
}

export function ClinicianPricing({ price, billing, fallbackUrl }: { price: string; billing: string; fallbackUrl?: string }) {
  const Points = ({ items }: { items: readonly string[] }) => (
    <ul className="mt-4 space-y-2">{items.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-green" aria-hidden />{x}</li>)}</ul>
  );
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-3">
      <div className="rounded-[12px] border border-rule-strong bg-cream-raised p-6">
        <p className="font-semibold">{CLINICIAN_PLANS.free.name}</p>
        <p className="mt-2 font-mono text-4xl font-medium">₹0</p>
        <Points items={CLINICIAN_PLANS.free.points} />
        <Link href="/ward" className="mt-5 inline-flex min-h-11 items-center font-semibold text-marker underline underline-offset-4">Open Ward mode →</Link>
      </div>
      <div className="rounded-[12px] border border-gold bg-gold-wash/70 p-6">
        <p className="font-semibold">{CLINICIAN_PLANS.full.name}</p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2"><span className="font-mono text-4xl font-medium">{price}</span><span className="text-ink-soft">{billing}</span></p>
        <Points items={CLINICIAN_PLANS.full.points} />
        <Link href="/pricing" className="mt-5 inline-flex min-h-11 items-center rounded-[8px] bg-ink px-5 font-semibold text-cream">See Free and Pro</Link>
      </div>
      <div className="rounded-[12px] border border-dashed border-rule-strong bg-cream-raised p-6">
        <p className="flex items-center gap-2 font-semibold">New ward tools <span className="label rounded-full bg-gold-wash px-2 py-0.5 !text-[0.625rem] text-gold-ink">{CLINICIAN_PRO.badge}</span></p>
        <p className="mt-2 text-ink-soft">{CLINICIAN_PRO.priceText}</p>
        <ProSignup fallbackUrl={fallbackUrl} id="pro-email-pricing" />
      </div>
    </div>
  );
}

/** Hidden until every reviewer entry is a real person (no "[placeholder]" text reaches the site). */
export function Reviewers() {
  if (!REVIEWERS.length || REVIEWERS.some((r) => Object.values(r).some((v) => v.includes('[')))) return null;
  return (
    <div className="mt-6">
      <p className="label !text-[0.75rem] text-muted">Clinical content reviewed by</p>
      <ul className="mt-2 grid gap-3 sm:grid-cols-2">
        {REVIEWERS.map((r) => (
          <li key={r.name} className="rounded-[12px] border border-rule-strong bg-cream-raised p-4">
            <p className="font-semibold">{r.name}, {r.qualification}</p>
            <p className="text-ink-soft">{r.department}, {r.institution}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
