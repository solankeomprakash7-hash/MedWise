'use client';
import { Button } from '../ui';
import { withBase } from '@/lib/base';
import { forgetPlan } from '@/lib/plan';

export function SignOut() {
  return (
    <Button variant="secondary" onClick={async () => {
      await fetch(withBase('/api/session'), { method: 'DELETE' });
      try { const [{ clientAuth }, { signOut }] = await Promise.all([import('@/lib/firebaseClient'), import('firebase/auth')]); await signOut(clientAuth()); } catch { /* ignore */ }
      forgetPlan();
      location.assign(withBase('/'));
    }}>Sign out</Button>
  );
}
