import type { Metadata } from 'next';
import { FirstPrescription } from '@/components/rx/FirstPrescription';
import { Container } from '@/components/ui';
import { loadRxCase } from '@/lib/content';

// Preview: not linked from the site and hidden from Google until the owner has reviewed the case.
export const metadata: Metadata = { title: 'First Prescription: starting BP treatment', description: 'Take a newly diagnosed patient from one high reading to controlled blood pressure.', robots: { index: false, follow: false } };

export default function FirstPrescriptionPage() {
  return (
    <div className="bench-page min-h-dvh overflow-x-clip bg-bench pb-20 text-bench-ink">
      <Container className="max-w-5xl">
        <FirstPrescription data={loadRxCase()} />
        <p className="mt-14 border-t border-bench-rule pt-4 text-[0.9688rem] text-bench-muted">For education only, on an invented patient. Not for choosing treatment for a real one.</p>
      </Container>
    </div>
  );
}
