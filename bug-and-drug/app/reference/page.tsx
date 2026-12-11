import type { Metadata } from 'next';
import { Legend } from '@/components/Legend';
import { MiniMatrix } from '@/components/MiniMatrix';
import { Container, Kicker } from '@/components/ui';
import { loadSettings } from '@/lib/content';
import { getMatrixData, sourceShortNames } from '@/lib/matrixData';

export const metadata: Metadata = { title: 'Reference: the Spectrum Matrix' };

export default function ReferencePage() {
  const data = getMatrixData();
  const { showDraftRatings } = loadSettings();
  return (
    <Container className="py-10 sm:py-14">
      <Kicker>Reference</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">The Spectrum Matrix</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        Drugs across the top, organisms down the side. Tap a cell for the rating, the reason and its source. This is the
        sample of {data.drugs.length} drugs and {data.orgs.length} organisms; the full matrix arrives in Phase 2.
      </p>
      {showDraftRatings && (
        <p className="mt-4 max-w-2xl border-l-2 border-gold bg-gold-wash/50 px-4 py-2 text-[1rem]">
          <strong>Draft ratings.</strong> Cells marked with a small dot have not yet been checked by our specialist reviewers.
        </p>
      )}
      <div className="mt-8"><Legend compact /></div>
      <div className="mt-6">
        <MiniMatrix data={data} showDrafts={showDraftRatings} sources={sourceShortNames()} />
      </div>
      <p className="label mt-6 !text-[0.62rem] text-muted md:hidden">Tip: turn your phone sideways to see more drugs at once.</p>
    </Container>
  );
}
