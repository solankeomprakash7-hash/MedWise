'use client';
/* Sign in with Google, or with a one-tap link sent by email (no password). The same MedWise account works in the ECG course. */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail } from 'lucide-react';
import { Button } from '../ui';
import { readUtm } from '@/lib/utm';
import { withBase } from '@/lib/base';

export const EMAIL_KEY = 'mw-bd-signin-email';

export async function startSession(idToken: string) {
  const r = await fetch(withBase('/api/session'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken, utm: readUtm() }) });
  if (!r.ok) throw new Error(((await r.json().catch(() => ({}))) as { error?: string }).error ?? 'Could not sign in');
}

export function SignIn({ next = '/account' }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const google = async () => {
    setBusy(true); setMsg(null);
    try {
      const [{ clientAuth }, { GoogleAuthProvider, signInWithPopup }] = await Promise.all([import('@/lib/firebaseClient'), import('firebase/auth')]);
      const cred = await signInWithPopup(clientAuth(), new GoogleAuthProvider());
      await startSession(await cred.user.getIdToken());
      router.push(next); router.refresh();
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== 'auth/popup-closed-by-user') setMsg({ tone: 'err', text: (e as Error).message || 'Sign-in failed. Please try again.' });
    } finally { setBusy(false); }
  };

  const link = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setBusy(true); setMsg(null);
    try {
      const [{ clientAuth }, { sendSignInLinkToEmail }] = await Promise.all([import('@/lib/firebaseClient'), import('firebase/auth')]);
      await sendSignInLinkToEmail(clientAuth(), email.trim(), { url: `${location.origin}${withBase('/account/finish')}?next=${encodeURIComponent(next)}`, handleCodeInApp: true });
      localStorage.setItem(EMAIL_KEY, email.trim());
      setMsg({ tone: 'ok', text: `We sent a sign-in link to ${email.trim()}. Open it on this device. Check your spam folder if it has not arrived in a minute.` });
    } catch (e) {
      setMsg({ tone: 'err', text: (e as { code?: string }).code === 'auth/invalid-email' ? 'That email address does not look right.' : 'Could not send the link. Please try again.' });
    } finally { setBusy(false); }
  };

  return (
    <div className="max-w-md">
      <Button onClick={google} disabled={busy} size="lg" className="w-full">
        <svg viewBox="0 0 48 48" className="size-5" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        Continue with Google
      </Button>
      <div className="my-6 flex items-center gap-3 text-muted"><span className="h-px flex-1 bg-rule" /><span className="label !text-[0.75rem]">or</span><span className="h-px flex-1 bg-rule" /></div>
      <form onSubmit={link}>
        <label className="label !text-[0.75rem] text-muted" htmlFor="signin-email">Email me a sign-in link</label>
        <input id="signin-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
          className="mt-1 block min-h-12 w-full rounded-[8px] border border-rule-strong bg-cream-raised px-3 text-[1.0625rem]" />
        <Button type="submit" variant="secondary" disabled={busy} className="mt-3 w-full"><Mail className="size-4" aria-hidden /> Send link</Button>
      </form>
      {msg && <p role="status" className={msg.tone === 'ok' ? 'mt-4 border-l-[3px] border-green bg-green/5 px-3 py-2' : 'mt-4 border-l-[3px] border-red bg-red-wash/50 px-3 py-2'}>{msg.text}</p>}
      <p className="mt-6 text-[1rem] text-muted">Already have a MedWise ECG account? Use the same Google account or email.</p>
    </div>
  );
}
