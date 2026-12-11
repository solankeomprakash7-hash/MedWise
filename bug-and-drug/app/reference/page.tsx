import type { Metadata } from 'next';
import { SpectrumMatrix } from '@/components/SpectrumMatrix';
import { ReferenceTabs } from '@/components/reference';
import { Container, Kicker } from '@/components/ui';
import { loadPearls, loadSettings } from '@/lib/content';
import { getCompactMatrix } from '@/lib/matrixData';

export const metadata: Metadata = {
  title: 'Reference: the Spectrum Matrix',
  description: 'Which antibiotic covers which organism, with reasons, India notes and sources.',
};

export default function ReferencePage() {
  const m = getCompactMatrix();
  const { showDraftRatings } = loadSettings();
  const reviewed = [...m.reviewed].filter((c) => c === '1').length;
  const cells = m.ratings.length;
  return (
    <Container className="py-8 sm:py-12">
      <Kicker>Reference</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">The Spectrum Matrix</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        {m.drugs.length} antibiotics across the top, {m.orgs.length} organisms down the side. Tap any cell for the rating, the
        reason, the India note and its source. Tap a drug or an organism name to see everything it covers, or switch on Compare to see where two drugs overlap.
      </p>
      <div className="mt-5"><ReferenceTabs active="/reference" /></div>
      <p className="label mt-4 !text-[0.62rem] text-muted">
        {cells.toLocaleString('en-IN')} cells · {reviewed.toLocaleString('en-IN')} reviewed by specialists
      </p>
      {showDraftRatings && reviewed < cells && (
        <p className="mt-4 max-w-2xl border-l-2 border-gold bg-gold-wash/50 px-4 py-2 text-[1rem]">
          <strong>Draft ratings.</strong> These ratings come from standard references and are now with our consultant
          microbiologist and infectious disease specialist for review.
        </p>
      )}
      <div className="mt-6">
        <SpectrumMatrix m={m} showDrafts={showDraftRatings} pearls={loadPearls().map(({ id, drugs, verdict, title, note }) => ({ id, drugs, verdict, title, note }))} />
      </div>
    </Container>
  );
}
