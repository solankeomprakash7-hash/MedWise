'use client';
/* "Have an access code?": unlocks the full plan for a year without paying. */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound } from 'lucide-react';
import { withBase } from '@/lib/base';

export function AccessCode({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signedIn) { router.push('/account?next=/pricing%23code'); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await fetch(withBase('/api/redeem'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok) {
        setMsg({ ok: true, text: 'Unlocked. Every lesson and case is now open.' });
        window.dispatchEvent(new Event('bd:plan'));
        setTimeout(() => { router.push('/account?welcome=1'); router.refresh(); }, 900);
      } else setMsg({ ok: false, text: d.error || (r.status === 404 ? 'Access codes work once the site is live.' : 'Could not check the code. Please try again.') });
    } catch {
      setMsg({ ok: false, text: 'Access codes work once the site is live. Please try again soon.' });
    }
    setBusy(false);
  };

  return (
    <form id="code" onSubmit={submit} className="scroll-mt-28 rounded-[14px] border border-bench-rule bg-bench-raised p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-agar/15 text-agar"><KeyRound className="size-5" aria-hidden /></span>
        <div>
          <h2 className="text-[1.25rem] font-semibold leading-tight">Have an access code?</h2>
          <p className="text-[0.9375rem] text-bench-muted">From your college, a workshop or MedWise. It unlocks the full plan for a year.</p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="access-code" className="sr-only">Access code</label>
        <input
          id="access-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="e.g. WARDROUND"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={40}
          required
          className="h-12 flex-1 rounded-[10px] border border-bench-rule bg-bench px-4 font-mono text-[1.0625rem] uppercase tracking-[0.08em] text-bench-ink outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-bench-muted focus:border-agar"
        />
        <button type="submit" disabled={busy || code.trim().length < 4} className="h-12 rounded-[10px] bg-agar px-6 font-semibold text-ink transition-[transform,opacity] active:scale-[0.97] disabled:opacity-50">
          {busy ? 'Checking…' : signedIn ? 'Unlock' : 'Sign in to unlock'}
        </button>
      </div>
      {msg && <p role="status" className={`mt-3 text-[0.9375rem] ${msg.ok ? 'text-agar' : 'text-[#ef8b93]'}`}>{msg.text}</p>}
    </form>
  );
}
