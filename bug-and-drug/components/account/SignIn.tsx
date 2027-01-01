'use client';
/* Sign in like the ECG course: Google, or email and password (create account, confirm email, reset). The same MedWise account works in both. */
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, MailCheck } from 'lucide-react';
import { Button } from '../ui';
import { readUtm } from '@/lib/utm';
import { withBase } from '@/lib/base';

export const EMAIL_KEY = 'mw-bd-signin-email';

export async function startSession(idToken: string) {
  const post = () => fetch(withBase('/api/session'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken, utm: readUtm() }), signal: AbortSignal.timeout(20_000) });
  // One quiet second try when the connection drops or the server is waking up.
  let r = await post().catch(() => null);
  if (!r || r.status >= 500 && r.status !== 501) r = await post().catch(() => { throw new Error('The connection is slow. Check your internet and try again.'); });
  if (!r.ok) throw new Error(((await r.json().catch(() => ({}))) as { error?: string }).error ?? 'Could not sign in');
}

const loadAuth = () => Promise.all([import('@/lib/firebaseClient'), import('firebase/auth')]).then(([c, A]) => ({ auth: c.clientAuth(), A }));
/** Instagram, Facebook and similar open links in their own browser, where Google refuses to sign anyone in. */
const inAppBrowser = () => /Instagram|FBAN|FBAV|FB_IAB|Line\/|; wv\)/i.test(navigator.userAgent);

type Mode = 'signin' | 'register' | 'reset';

const ERR: Record<string, string> = {
  'auth/invalid-credential': 'That email and password do not match an account.',
  'auth/user-not-found': 'That email and password do not match an account.',
  'auth/wrong-password': 'That email and password do not match an account.',
  'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
  'auth/weak-password': 'Use a password of at least 6 characters.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site and try again.',
  'auth/too-many-requests': 'Too many tries. Wait a minute and try again.',
};

const field = 'mt-1 block min-h-12 w-full rounded-[10px] border border-rule-strong bg-cream px-3 text-[1.0625rem] focus:border-agar';

export function SignIn({ next = '/account' }: { next?: string }) {
  const [mode, setMode] = useState<Mode>('signin');
  const [sent, setSent] = useState<null | 'verify' | 'reset'>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState('');
  const [inApp, setInApp] = useState(false);
  const ready = useRef<Awaited<ReturnType<typeof loadAuth>> | null>(null);
  // Get ready while the person is still reading: load the sign-in code and wake the server.
  useEffect(() => {
    setInApp(inAppBrowser());
    loadAuth().then((x) => { ready.current = x; }).catch(() => {});
    fetch(withBase('/api/me'), { cache: 'no-store' }).catch(() => {});
  }, []);
  const [error, setError] = useState<string | null>(null);
  const go = (m: Mode) => { setMode(m); setError(null); };
  const fail = (e: unknown) => {
    const code = (e as { code?: string }).code ?? '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
    setError(ERR[code] ?? ((e as Error).message && !code ? (e as Error).message : 'Something went wrong. Please try again.'));
  };
  /** Opens the next page fresh, so the header, the locks and saved progress all see the new sign-in. */
  const done = async (idToken: string) => { setStep('Signing you in…'); await startSession(idToken); setStep('Opening your account…'); location.assign(withBase(next)); };

  const google = async () => {
    setBusy(true); setError(null); setStep('Waiting for Google…');
    // The Google window can hang without telling us: after a while, let the person try again or use email.
    const stuck = setTimeout(() => { setBusy(false); setStep('Still waiting for Google. If its window is stuck, close it and tap again, or use your email below.'); }, 15_000);
    try {
      // Opened straight from the tap when the code is already loaded; browsers block a window that comes later.
      const { auth, A } = ready.current ?? await loadAuth();
      const cred = await A.signInWithPopup(auth, new A.GoogleAuthProvider());
      clearTimeout(stuck); setBusy(true);
      await done(await cred.user.getIdToken());
    } catch (e) { clearTimeout(stuck); fail(e); setStep(''); setBusy(false); }
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setBusy(true); setError(null); setStep('');
    let leaving = false;
    try {
      const { auth, A } = ready.current ?? await loadAuth();
      const addr = email.trim();
      if (mode === 'reset') { await A.sendPasswordResetEmail(auth, addr); setSent('reset'); return; }
      if (mode === 'signin') {
        const cred = await A.signInWithEmailAndPassword(auth, addr, password);
        if (!cred.user.emailVerified) {
          await A.sendEmailVerification(cred.user).catch(() => {});
          await A.signOut(auth);
          setSent('verify');
          return;
        }
        await done(await cred.user.getIdToken());
        leaving = true;
        return;
      }
      if (password !== confirm) throw new Error('The two passwords do not match.');
      const cred = await A.createUserWithEmailAndPassword(auth, addr, password);
      if (name.trim()) await A.updateProfile(cred.user, { displayName: name.trim() });
      await A.sendEmailVerification(cred.user).catch(() => setError('Your account was created, but the confirmation email did not send. Sign in later to send it again.'));
      await A.signOut(auth);
      setSent('verify');
    } catch (e) { fail(e); } finally { if (!leaving) { setBusy(false); setStep(''); } }
  };

  const Brand = (
    <div className="mb-6 flex flex-col items-center gap-2 text-center">
      <span className="flex items-center gap-2.5">
        <img src={withBase('/brand/logo-mark.webp')} alt="" width={111} height={120} className="h-10 w-auto" />
        <img src={withBase('/brand/logo-word.webp')} alt="MedWise" width={285} height={72} className="h-6 w-auto" />
      </span>
      <p className="label !text-[0.75rem] text-agar-deep">Bug &amp; Drug</p>
    </div>
  );

  if (sent) {
    return (
      <div className="mx-auto w-full max-w-md">
        {Brand}
        <div role="status" className="flex flex-col items-center gap-4 rounded-[16px] border border-rule-strong bg-cream-raised p-6 text-center sm:p-8">
          <span className="grid size-12 place-items-center rounded-full bg-agar/20 text-agar-deep"><MailCheck className="size-6" aria-hidden /></span>
          <h2 className="text-2xl">{sent === 'reset' ? 'Check your email' : 'Confirm your email'}</h2>
          <p className="text-ink-soft">
            {sent === 'reset'
              ? <>We sent a link to reset your password to <b className="break-all text-ink">{email.trim()}</b>.</>
              : <>We sent a confirmation link to <b className="break-all text-ink">{email.trim()}</b>. Open it, then sign in. Check your spam folder if it has not arrived in a minute.</>}
          </p>
          {error && <p className="text-red">{error}</p>}
          <Button className="w-full" onClick={() => { setSent(null); go('signin'); setPassword(''); setConfirm(''); }}>Back to sign in</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md">
      {Brand}
      <div className="rounded-[16px] border border-rule-strong bg-cream-raised p-6 sm:p-8">
        {mode !== 'reset' && (
          <div role="tablist" className="mb-6 grid grid-cols-2 gap-1 rounded-[12px] bg-paper p-1">
            {(['signin', 'register'] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => go(m)} className={mode === m ? 'min-h-11 rounded-[9px] bg-ink font-semibold text-cream' : 'min-h-11 rounded-[9px] font-semibold text-ink-soft hover:text-ink'}>
                {m === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>
        )}
        {mode === 'reset' && <><h2 className="text-2xl">Reset your password</h2><p className="mt-1 text-ink-soft">We will email you a link to set a new one.</p></>}

        {mode !== 'reset' && (
          <>
            {inApp && <p className="mb-4 rounded-[10px] bg-gold-wash/70 px-3 py-2.5 text-[1rem] leading-snug">Google sign-in does not work inside Instagram or Facebook. Open the menu (⋯) and choose <b>Open in browser</b>, or sign in with your email below.</p>}
            <Button onClick={google} disabled={busy} size="lg" variant="secondary" className="w-full">
              <svg viewBox="0 0 48 48" className="size-5" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
              Continue with Google
            </Button>
            <div className="my-5 flex items-center gap-3 text-muted"><span className="h-px flex-1 bg-rule" /><span className="label !text-[0.75rem]">or with email</span><span className="h-px flex-1 bg-rule" /></div>
          </>
        )}

        <form onSubmit={submit} className="grid gap-4">
          {mode === 'register' && (
            <label className="block"><span className="label !text-[0.75rem] text-muted">Your name</span>
              <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
          )}
          <label className="block"><span className="label !text-[0.75rem] text-muted">Email</span>
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} /></label>
          {mode !== 'reset' && (
            <label className="block"><span className="flex items-baseline justify-between"><span className="label !text-[0.75rem] text-muted">Password</span>
              {mode === 'signin' && <button type="button" onClick={() => go('reset')} className="text-[0.9375rem] font-semibold text-marker hover:underline">Forgot password?</button>}</span>
              <input type="password" required minLength={6} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} className={field} /></label>
          )}
          {mode === 'register' && (
            <label className="block"><span className="label !text-[0.75rem] text-muted">Confirm password</span>
              <input type="password" required minLength={6} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} /></label>
          )}
          {error && <p role="alert" className="flex items-start gap-2 rounded-[10px] bg-red-wash/60 px-3 py-2 text-red-deep"><AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />{error}</p>}
          {step && <p role="status" className="text-ink-soft">{step}</p>}
          <Button type="submit" size="lg" disabled={busy} className="w-full">
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {mode === 'signin' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Send reset link'}
          </Button>
          {mode === 'reset' && <button type="button" onClick={() => go('signin')} className="font-semibold text-marker hover:underline">Back to sign in</button>}
        </form>
      </div>
      <p className="mt-5 text-center text-[1rem] text-muted">One MedWise account for Bug &amp; Drug and the ECG course.</p>
    </div>
  );
}
