'use client';
/* Waitlist form. Saves through /api/waitlist; where the site cannot save (the static preview, or before
   Firebase is set up) it sends people to the backup form named in content/settings.json. */
import { useEffect, useState } from 'react';
import StarBorder from './reactbits/StarBorder';
import { ArrowRight, Check } from 'lucide-react';
import { readUtm } from '@/lib/utm';
import { withBase } from '@/lib/base';

const ROLES = ['MBBS student', 'Intern', 'Resident', 'Consultant', 'Other'];
const field = 'min-h-12 w-full rounded-[8px] border border-rule-strong bg-cream-raised px-4 text-[1.0625rem] placeholder:text-muted';

export function WaitlistForm({ formUrl }: { formUrl: string }) {
  const [mode, setMode] = useState<'checking' | 'here' | 'away'>('checking');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [already, setAlready] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let live = true;
    const t = setTimeout(() => live && setMode((m) => (m === 'checking' ? 'away' : m)), 4000);
    fetch(withBase('/api/waitlist'))
      .then((r) => (r.ok ? r.json() : { open: false }))
      .then((j) => live && setMode(j.open ? 'here' : 'away'))
      .catch(() => live && setMode('away'));
    return () => { live = false; clearTimeout(t); };
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    try {
      const r = await fetch(withBase('/api/waitlist'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: f.get('email'), name: f.get('name'), role: f.get('role'), website: f.get('website'), utm: readUtm() }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setAlready(!!j.already); return setState('done'); }
      if (j.error === 'not_configured') { setMode('away'); return setState('idle'); }
      setMsg(j.error || 'Something went wrong. Please try again.');
      setState('error');
    } catch {
      setMsg('No connection. Please try again.');
      setState('error');
    }
  }

  if (state === 'done')
    return (
      <div className="rounded-[10px] border-2 border-ink bg-cream-raised p-6" role="status">
        <p className="flex items-center gap-3 font-display text-2xl font-bold"><Check className="size-7 text-green" aria-hidden />{already ? 'You’re already on the list.' : 'You’re on the list.'}</p>
        <p className="mt-2 text-[1.0625rem] text-ink-soft">We’ll email you the day MedWise Bug &amp; Drug opens. Nothing else.</p>
      </div>
    );

  if (mode === 'away')
    return formUrl ? (
      <div>
        <StarBorder as="a" href={formUrl} target="_blank" rel="noopener" backgroundColor="#b0202e" textColor="#fbfaf7" borderColor="rgba(22,24,27,0.2)" color="#ffd9a0" radius={10} thickness={1.5} stars={2} sparkle glow={0.8} className="!inline-flex min-h-14 items-center gap-3 !px-7 text-[1.1875rem] font-semibold">
          Join the waitlist <ArrowRight className="size-5" aria-hidden />
        </StarBorder>
        <p className="mt-3 text-[0.9375rem] text-muted">Opens a short Google Form: your email and your stage. Takes 20 seconds.</p>
      </div>
    ) : (
      <p className="rounded-[8px] border border-rule-strong bg-cream-raised px-4 py-3 text-[1.0625rem]">The waitlist opens in a day or two. Follow MedWise on Instagram and we’ll post the link.</p>
    );

  return (
    <form onSubmit={submit} className="grid gap-3" aria-busy={mode === 'checking'}>
      <label className="sr-only" htmlFor="wl-email">Email address</label>
      <input id="wl-email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="Your email" className={field} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="sr-only" htmlFor="wl-name">First name (optional)</label>
        <input id="wl-name" name="name" type="text" autoComplete="given-name" placeholder="First name (optional)" className={field} />
        <label className="sr-only" htmlFor="wl-role">Your stage</label>
        <select id="wl-role" name="role" defaultValue="" className={field}>
          <option value="">Your stage (optional)</option>
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <StarBorder as="button" type="submit" disabled={state === 'sending' || mode === 'checking'} backgroundColor="#b0202e" textColor="#fbfaf7" borderColor="rgba(22,24,27,0.2)" color="#ffd9a0" radius={10} thickness={1.5} stars={2} sparkle glow={0.8} className="!inline-flex min-h-14 w-full items-center justify-center gap-3 !px-7 text-[1.1875rem] font-semibold disabled:opacity-60">
        {state === 'sending' ? 'Joining…' : <>Join the waitlist <ArrowRight className="size-5" aria-hidden /></>}
      </StarBorder>
      {state === 'error' && <p className="text-red" role="alert">{msg}</p>}
      <p className="text-[0.9375rem] text-muted">One email when it opens. No spam, and we never share your address.</p>
    </form>
  );
}
