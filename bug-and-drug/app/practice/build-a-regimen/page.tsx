import type { Metadata } from 'next';
import { BuildRegimen } from '@/components/practice/BuildRegimen';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { Container } from '@/components/ui';
import { loadSettings, loadSyndromes } from '@/lib/content';
import { FREE_SYNDROMES, hasFullAccess } from '@/lib/access';
import { getViewer } from '@/lib/server/viewer';
import { Paywall } from '@/components/account/Paywall';
import { getLiteMatrix, sourceShortNames } from '@/lib/matrixData';

export const metadata: Metadata = { title: 'Build-a-Regimen', description: 'Drag antibiotics onto a syndrome and see the coverage gaps and overlaps live.' };

export default async function BuildPage() {
  const viewer = await getViewer();
  const full = hasFullAccess(loadSettings(), viewer);
  const all = loadSyndromes();
  const syndromes = full ? all : all.slice(0, FREE_SYNDROMES);
  return (
    <Container className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Build-a-Regimen" title="Build a regimen" intro="Choose a syndrome, then drag drugs onto it (or tap +). Must-cover gaps show in red, overlapping drugs pulse, and any drug that adds nothing is flagged." />
      <BuildRegimen matrix={getLiteMatrix()} syndromes={syndromes} sources={sourceShortNames()} />
      {!full && <Paywall title={`${all.length - FREE_SYNDROMES} more syndromes`} body="Three syndromes are free. Meningitis, ICU pneumonia, febrile neutropenia, tropical fever, diabetic foot and more unlock with the Founding Member plan." signedIn={!!viewer} />}
    </Container>
  );
}
