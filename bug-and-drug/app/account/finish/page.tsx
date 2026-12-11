import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FinishSignIn } from '@/components/account/FinishSignIn';
import { Container, Kicker } from '@/components/ui';

export const metadata: Metadata = { title: 'Signing in', robots: { index: false } };

export default function FinishPage() {
  return (
    <Container narrow className="py-10 sm:py-14">
      <Kicker>Account</Kicker>
      <h1 className="mt-3 text-4xl">Signing in</h1>
      <div className="mt-6"><Suspense><FinishSignIn /></Suspense></div>
    </Container>
  );
}
