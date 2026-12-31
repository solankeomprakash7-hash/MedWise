import type { Metadata } from 'next';
import { LookupScreen } from '@/components/reference';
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
  const cells = m.ratings.length;
  const pearls = loadPearls().map(({ id, drugs, verdict, title, note }) => ({ id, drugs, verdict, title, note }));
  const words = Object.fromEntries(loadDrugs().map((d) => [d.id, [d.aka, ...d.brands].filter(Boolean).join(' ')]));
  // Free users see this slice of the grid; the rest is paid.
  const preview = subsetMatrix(m,
    ['amoxicillin', 'amoxicillin-clavulanate', 'cefazolin', 'ceftriaxone', 'piperacillin-tazobactam', 'meropenem', 'ciprofloxacin', 'azithromycin', 'vancomycin', 'metronidazole'],
    ['streptococcus-pneumoniae', 'streptococcus-pyogenes', 'mssa', 'mrsa', 'escherichia-coli', 'klebsiella-pneumoniae', 'pseudomonas-aeruginosa', 'bacteroides-fragilis']);
  return (
    <LookupScreen active="/reference" title="Antibiotic coverage chart" intro={`Search a drug or pick a bug. ${cells.toLocaleString('en-IN')} ratings, each with its source.`}>
        <MatrixLookup m={m} grid={full ? m : preview} locked={!full} showDrafts={showDraftRatings} pearls={pearls} words={words}
          choice={Object.fromEntries(loadOrganisms().map((o) => [o.id, o.drugs_of_choice]))}>
          {!full && <div className="mt-8"><Paywall title="The full grid and compare mode" body={`See all ${m.drugs.length} drugs × ${m.orgs.length} organisms, with tap-to-see reasons and compare mode for two or three drugs. Unlocks with Pro.`} signedIn={!!viewer} next="/reference" /></div>}
        </MatrixLookup>
    </LookupScreen>
  );
}
