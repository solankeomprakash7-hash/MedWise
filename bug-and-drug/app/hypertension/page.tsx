import type { Metadata } from 'next';
import { HtnApp } from '@/components/htn/HtnApp';
import { Container } from '@/components/ui';
import { loadBpRules, loadBpRx, loadHtn } from '@/lib/content';

// Preview: not linked from the site and hidden from Google until the owner has checked the content.
export const metadata: Metadata = { title: 'Hypertension: learn it, then treat it', description: 'Short interactive lessons, a drug library, cases and a prescribing aid for high blood pressure.', robots: { index: false, follow: false } };

export default function HypertensionPage() {
  return (
    <div className="bench-page min-h-dvh overflow-x-clip bg-bench pb-20 text-bench-ink">
      <Container className="max-w-5xl"><HtnApp data={loadHtn()} rx={loadBpRx()} rules={loadBpRules()} /></Container>
    </div>
  );
}
