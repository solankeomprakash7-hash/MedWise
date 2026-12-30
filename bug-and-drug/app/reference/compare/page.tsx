import type { Metadata } from 'next';
import { LookupScreen } from '@/components/reference';
import { DrugCompare } from '@/components/compare/DrugCompare';

export const metadata: Metadata = {
  title: 'Compare two antibiotics side by side',
  description: 'Put two antibiotics side by side: which to choose when, what only one covers, dose, kidney, pregnancy, side effects and interactions.',
};

export default function ComparePage() {
  return (
    <LookupScreen active="/reference/compare" title="Compare two antibiotics" intro="Which to choose when, what only one covers, and dose, renal dose, pregnancy and side effects side by side.">
      <DrugCompare />
    </LookupScreen>
  );
}
