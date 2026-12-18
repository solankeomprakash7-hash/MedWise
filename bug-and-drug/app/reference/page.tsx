import type { Metadata } from 'next';
import { SpectrumMatrix } from '@/components/SpectrumMatrix';
import { ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { loadOrganisms, loadPearls, loadSettings } from '@/lib/content';
import { BugFinder } from '@/components/BugFinder';
import { MatrixModes } from '@/components/MatrixModes';
import { Paywall } from '@/components/account/Paywall';
import { hasFullAccess } from '@/lib/access';
import { getViewer } from '@/lib/server/viewer';
import { getCompactMatrix } from '@/lib/matrixData';
import { subsetMatrix } from '@/lib/compact';

export const metadata: Metadata = {
  title: 'Reference: the Spectrum Matrix',
  description: 'Which antibiotic covers which organism, with reasons, India notes and sources.',
};

export default async function ReferencePage() {
  const viewer = await getViewer();
  const m = getCompactMatrix();
  const settings = loadSettings();
  const { showDraftRatings } = settings;
  const full = hasFullAccess(settings, viewer);
  const reviewed = [...m.reviewed].filter((c) => c === '1').length;
  const cells = m.ratings.length;
  const pearls = loadPearls().map(({ id, drugs, verdict, title, note }) => ({ id, drugs, verdict, title, note }));
  // Free users see this slice of the grid; the rest is paid.
  const preview = subsetMatrix(m,
    ['amoxicillin', 'amoxicillin-clavulanate', 'cefazolin', 'ceftriaxone', 'piperacillin-tazobactam', 'meropenem', 'ciprofloxacin', 'azithromycin', 'vancomycin', 'metronidazole'],
    ['streptococcus-pneumoniae', 'streptococcus-pyogenes', 'mssa', 'mrsa', 'escherichia-coli', 'klebsiella-pneumoniae', 'pseudomonas-aeruginosa', 'bacteroides-fragilis']);
  return (
    <Container className="py-8 sm:py-12">
      <h1 className="mt-3 text-4xl sm:text-5xl">The Spectrum Matrix</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        <strong>Start with the bug.</strong> Pick what you are treating and get the first-choice drug and what else works. Open the full grid ({m.drugs.length} drugs × {m.orgs.length} organisms) to browse or compare two drugs.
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
          locked={!full}
          finder={<BugFinder m={m} showDrafts={showDraftRatings} choice={Object.fromEntries(loadOrganisms().map((o) => [o.id, o.drugs_of_choice]))} />}
          grid={!full ? (
            <div>
              <p className="max-w-2xl text-ink-soft"><strong className="text-ink">A free taste of the grid:</strong> {preview.drugs.length} common drugs × {preview.orgs.length} common bugs. Tap any cell for its reason and source.</p>
              <div className="mt-4"><SpectrumMatrix m={preview} showDrafts={showDraftRatings} pearls={pearls} /></div>
              <div className="mt-8"><Paywall title="The full grid and compare mode" body={`See all ${m.drugs.length} drugs × ${m.orgs.length} organisms, with tap-to-see reasons and compare mode for two or three drugs. Unlocks with the Founding Member plan.`} signedIn={!!viewer} next="/reference" /></div>
            </div>
          ) : <SpectrumMatrix m={m} showDrafts={showDraftRatings} pearls={pearls} />}
        />
      </div>
    </Container>
  );
}
