import type { Metadata } from 'next';
import { BpRx } from '@/components/rx/BpRx';
import { Container } from '@/components/ui';
import { loadBpRx } from '@/lib/content';

// Preview: not linked from the site and hidden from Google until the owner has checked every answer.
export const metadata: Metadata = { title: 'BP Rx: what to write', description: 'Blood pressure, age and conditions in. Drug, dose, target and review date out.', robots: { index: false, follow: false } };

export default function BpRxPage() {
  return (
    <div className="bench-page min-h-dvh overflow-x-clip bg-bench pb-20 text-bench-ink">
      <Container className="max-w-5xl"><BpRx data={loadBpRx()} /></Container>
    </div>
  );
}
