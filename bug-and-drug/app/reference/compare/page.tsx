import type { Metadata } from 'next';
import { LookupHero } from '@/components/LookupHero';
import { DrugCompare } from '@/components/compare/DrugCompare';

export const metadata: Metadata = {
  title: 'Compare two antibiotics side by side',
  description: 'Put two antibiotics side by side: which to choose when, what only one covers, dose, kidney, pregnancy, side effects and interactions.',
};

export default function ComparePage() {
  return (
    <LookupHero active="/reference/compare" kicker="Side by side" title="Compare two antibiotics" lead="Which to choose when, what only one of them covers, and how the doses and safety differ.">
      <DrugCompare />
    </LookupHero>
  );
}
