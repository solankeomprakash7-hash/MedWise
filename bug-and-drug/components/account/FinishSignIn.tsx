'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '../ui';
import { EMAIL_KEY, startSession } from './SignIn';

export function FinishSignIn() {
  const router = useRouter();
  const next = useSearchParams().get('next') || '/account';
  const [needEmail, setNeedEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('Signing you in…');

  const finish = async (addr: string) => {
    try {
      const [{ clientAuth }, { isSignInWithEmailLink, signInWithEmailLink }] = await Promise.all([import('@/lib/firebaseClient'), import('firebase/auth')]);
      const auth = clientAuth();
      if (!isSignInWithEmailLink(auth, location.href)) { setMsg('This sign-in link is not valid. Please ask for a new one.'); return; }
      const cred = await signInWithEmailLink(auth, addr, location.href);
      localStorage.removeItem(EMAIL_KEY);
      await startSession(await cred.user.getIdToken());
      router.replace(next.startsWith('/') ? next : '/account'); router.refresh();
    } catch (e) {
      setMsg((e as { code?: string }).code === 'auth/invalid-action-code' ? 'This link has expired or was already used. Please ask for a new one.' : 'Could not sign you in. Please ask for a new link.');
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem(EMAIL_KEY);
    if (saved) finish(saved); else { setNeedEmail(true); setMsg('Opened on a different device? Confirm your email to finish signing in.'); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-md">
      <p role="status" className="text-[1.125rem]">{msg}</p>
      {needEmail && (
        <form className="mt-4" onSubmit={(e) => { e.preventDefault(); setNeedEmail(false); setMsg('Signing you in…'); finish(email.trim()); }}>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Your email" className="block min-h-12 w-full rounded-[8px] border border-rule-strong bg-cream-raised px-3" />
          <Button type="submit" className="mt-3">Finish signing in</Button>
        </form>
      )}
    </div>
  );
}
