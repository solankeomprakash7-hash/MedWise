import type { Metadata } from 'next';
import { ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { loadDrugs, loadOrganisms, loadPearls, loadSettings } from '@/lib/content';
import { MatrixLookup } from '@/components/MatrixLookup';
import { Paywall } from '@/components/account/Paywall';
import { hasFullAccess } from '@/lib/access';
import { getViewer } from '@/lib/server/viewer';
import { getCompactMatrix } from '@/lib/matrixData';
import { subsetMatrix } from '@/lib/compact';

export const metadata: Metadata = {
  title: `Antibiotic coverage chart: ${loadDrugs().length} drugs vs ${loadOrganisms().length} organisms`,
  description: 'Antibiotic spectrum of activity in one chart: search a drug or pick a bacterium to see what covers it, with the reason, India notes and source.',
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
  const words = Object.fromEntries(loadDrugs().map((d) => [d.id, [d.aka, ...d.brands].filter(Boolean).join(' ')]));
  // Free users see this slice of the grid; the rest is paid.
  const preview = subsetMatrix(m,
    ['amoxicillin', 'amoxicillin-clavulanate', 'cefazolin', 'ceftriaxone', 'piperacillin-tazobactam', 'meropenem', 'ciprofloxacin', 'azithromycin', 'vancomycin', 'metronidazole'],
    ['streptococcus-pneumoniae', 'streptococcus-pyogenes', 'mssa', 'mrsa', 'escherichia-coli', 'klebsiella-pneumoniae', 'pseudomonas-aeruginosa', 'bacteroides-fragilis']);
  return (
    <Container className="py-5 sm:py-12">
      <h1 className="text-[2rem] leading-tight sm:text-5xl">The Spectrum Matrix</h1>
      <p className="mt-1.5 max-w-2xl text-ink-soft sm:mt-3">
        The antibiotic coverage chart: search a drug or pick a bug. {cells.toLocaleString('en-IN')} ratings, each with its source.
      </p>
      <div className="mt-2 sm:mt-5"><ReferenceTabs active="/reference" /></div>
      {false && showDraftRatings && reviewed < cells && (
        <p className="mt-4 max-w-2xl border-l-2 border-gold bg-gold-wash/50 px-4 py-2 text-[1rem]">
          <strong>Draft ratings.</strong> These ratings come from standard references and are now with our consultant
          microbiologist and infectious disease specialist for review.
        </p>
      )}
      <div className="mt-4 sm:mt-6">
        <MatrixLookup m={m} grid={full ? m : preview} locked={!full} showDrafts={showDraftRatings} pearls={pearls} words={words}
          choice={Object.fromEntries(loadOrganisms().map((o) => [o.id, o.drugs_of_choice]))}>
          {!full && <div className="mt-8"><Paywall title="The full grid and compare mode" body={`See all ${m.drugs.length} drugs × ${m.orgs.length} organisms, with tap-to-see reasons and compare mode for two or three drugs. Unlocks with the Founding Member plan.`} signedIn={!!viewer} next="/reference" /></div>}
        </MatrixLookup>
      </div>
    </Container>
  );
}
