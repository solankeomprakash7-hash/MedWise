'use client';
import { useState } from 'react';
import { withBase } from '@/lib/base';

/* Lets the owner confirm someone's email by hand when the link in the confirmation email will not open. */
export function VerifyUser() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg('');
    const r = await fetch(withBase('/api/admin/verify'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) });
    const j = await r.json().catch(() => ({}));
    setMsg(r.ok ? (j.already ? 'Already confirmed. They can sign in now.' : 'Done. They can sign in now with their email and password.') : j.error ?? 'Something went wrong.');
    setBusy(false);
  };
  return (
    <section className="mt-8 rounded-[12px] border border-rule-strong bg-cream-raised p-5">
      <h2 className="text-2xl">Confirm a user&apos;s email</h2>
      <p className="mt-1 text-ink-soft">For someone whose confirmation link will not open. Type the email they signed up with.</p>
      <form onSubmit={go} className="mt-3 flex flex-wrap gap-2">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="their@email.com" className="min-h-12 flex-1 rounded-[10px] border border-rule-strong bg-cream px-3" />
        <button disabled={busy} className="min-h-12 rounded-[10px] bg-marker px-5 font-semibold text-cream disabled:opacity-60">{busy ? 'Confirming…' : 'Confirm email'}</button>
      </form>
      {msg && <p className="mt-2 font-semibold">{msg}</p>}
    </section>
  );
}
