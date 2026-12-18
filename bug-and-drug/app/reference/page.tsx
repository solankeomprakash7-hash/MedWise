import type { Metadata } from 'next';
import { SpectrumMatrix } from '@/components/SpectrumMatrix';
import { ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { loadAmrsn, loadOrganisms, loadPearls, loadSettings, loadSources } from '@/lib/content';
import { BugFinder } from '@/components/BugFinder';
import { MatrixModes } from '@/components/MatrixModes';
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
  const amr = loadAmrsn();
  return (
    <Container className="py-8 sm:py-12">
      <h1 className="mt-3 text-4xl sm:text-5xl">The Spectrum Matrix</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        <strong>Start with the bug.</strong> Pick what you are treating and get the first-choice drug, what else works, and how
        it does in Indian labs. Open the full grid ({m.drugs.length} drugs × {m.orgs.length} organisms) to browse or compare two drugs.
      </p>
      <div className="mt-5"><ReferenceTabs active="/reference" /></div>
      <p className="label mt-4 !text-[0.75rem] text-muted">
        {cells.toLocaleString('en-IN')} coverage ratings, each with its source
      </p>
      {false && showDraftRatings && reviewed < cells && (
        <p className="mt-4 max-w-2xl border-l-2 border-gold bg-gold-wash/50 px-4 py-2 text-[1rem]">
          <strong>Draft ratings.</strong> These ratings come from standard references and are now with our consultant
          microbiologist and infectious disease specialist for review.
        </p>
      )}
      <div className="mt-6">
        <MatrixModes
          finder={<BugFinder m={m} showDrafts={showDraftRatings} amr={amr.entries} choice={Object.fromEntries(loadOrganisms().map((o) => [o.id, o.drugs_of_choice]))} source={loadSources().find((x) => x.id === amr.source)?.short ?? 'ICMR AMRSN 2025'} />}
          grid={<SpectrumMatrix m={m} showDrafts={showDraftRatings} pearls={loadPearls().map(({ id, drugs, verdict, title, note }) => ({ id, drugs, verdict, title, note }))} />}
        />
      </div>
    </Container>
  );
}
