'use client';
/* "College edition" interest form on the home page. */
import { useState } from 'react';
import { readUtm } from '@/lib/utm';
import { withBase } from '@/lib/base';

export function CollegeSignup({ fallbackEmail, roles }: { fallbackEmail?: string; roles: readonly string[] }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    try {
      const r = await fetch(withBase('/api/college'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: f.get('name'), email: f.get('email'), college: f.get('college'), role: f.get('role'), website: f.get('website'), utm: readUtm() }),
      });
      if (r.ok) return setState('done');
      const j = await r.json().catch(() => ({}));
      setMsg(j.error === 'not_configured' ? (fallbackEmail ? `Sign-up opens soon. Meanwhile, write to ${fallbackEmail}.` : 'Sign-up opens soon.') : j.error || 'Something went wrong. Please try again.');
      setState('error');
    } catch {
      setMsg('No connection. Please try again.');
      setState('error');
    }
  }
  if (state === 'done') return <p className="mt-6 rounded-[8px] border border-green/40 bg-green/5 px-4 py-3 text-[1.0625rem]" role="status">Thank you. We will write to you when the College edition opens.</p>;
  return (
    <form onSubmit={submit} className="mt-6 grid max-w-2xl gap-3 sm:grid-cols-2">
      <label className="sr-only" htmlFor="college-person">Your name</label>
      <input id="college-person" name="name" type="text" required autoComplete="name" placeholder="Your name" className="min-h-12 rounded-[8px] border border-rule-strong bg-cream-raised px-4 text-[1.0625rem] placeholder:text-muted" />
      <label className="sr-only" htmlFor="college-email">Email address</label>
      <input id="college-email" name="email" type="email" required autoComplete="email" placeholder="you@college.edu.in" className="min-h-12 rounded-[8px] border border-rule-strong bg-cream-raised px-4 text-[1.0625rem] placeholder:text-muted" />
      <label className="sr-only" htmlFor="college-name">Institution</label>
      <input id="college-name" name="college" type="text" autoComplete="organization" required placeholder="Institution" className="min-h-12 rounded-[8px] border border-rule-strong bg-cream-raised px-4 text-[1.0625rem] placeholder:text-muted" />
      <label className="sr-only" htmlFor="college-role">Role</label>
      <select id="college-role" name="role" required defaultValue="" className="min-h-12 rounded-[8px] border border-rule-strong bg-cream-raised px-4 text-[1.0625rem]">
        <option value="" disabled>Your role</option>
        {roles.map((r) => <option key={r}>{r}</option>)}
      </select>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button type="submit" disabled={state === 'sending'} className="min-h-12 whitespace-nowrap rounded-[8px] bg-marker px-6 font-semibold text-white transition-colors hover:bg-marker-deep disabled:opacity-60">
        {state === 'sending' ? 'Sending…' : 'Notify me'}
      </button>
      {state === 'error' && <p className="text-red sm:col-span-2" role="alert">{msg}</p>}
    </form>
  );
}
