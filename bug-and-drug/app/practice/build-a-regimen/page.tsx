import type { Metadata } from 'next';
import { BuildRegimen } from '@/components/practice/BuildRegimen';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { Container } from '@/components/ui';
import { loadSyndromes } from '@/lib/content';
import { getLiteMatrix, sourceShortNames } from '@/lib/matrixData';

export const metadata: Metadata = { title: 'Build-a-Regimen', description: 'Drag antibiotics onto a syndrome and see the coverage gaps and overlaps live.' };

export default function BuildPage() {
  return (
    <Container className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Build-a-Regimen" title="Build a regimen" intro="Choose a syndrome, then drag drugs onto it (or tap +). Must-cover gaps show in red, overlapping drugs pulse, and any drug that adds nothing is flagged." />
      <BuildRegimen matrix={getLiteMatrix()} syndromes={loadSyndromes()} sources={sourceShortNames()} />
    </Container>
  );
}
