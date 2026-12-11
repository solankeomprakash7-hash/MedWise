'use client';
import { useRouter } from 'next/navigation';
import { Button } from '../ui';
import { withBase } from '@/lib/base';

export function SignOut() {
  const router = useRouter();
  return (
    <Button variant="secondary" onClick={async () => {
      await fetch(withBase('/api/session'), { method: 'DELETE' });
      try { const [{ clientAuth }, { signOut }] = await Promise.all([import('@/lib/firebaseClient'), import('firebase/auth')]); await signOut(clientAuth()); } catch { /* ignore */ }
      router.push('/'); router.refresh();
    }}>Sign out</Button>
  );
}
