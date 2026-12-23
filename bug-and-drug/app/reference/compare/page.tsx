import type { Metadata } from 'next';
import { Container } from '@/components/ui';
import { ReferenceTabs } from '@/components/reference';
import { DrugCompare } from '@/components/compare/DrugCompare';

export const metadata: Metadata = {
  title: 'Compare two antibiotics: which to choose and how they differ · MedWise Bug & Drug',
  description: 'Put two antibiotics side by side: which to choose when, what only one covers, dose, kidney, pregnancy, side effects and interactions.',
};

export default function ComparePage() {
  return (
    <Container className="max-w-4xl py-6 sm:py-10">
      <ReferenceTabs active="/reference/compare" />
      <h1 className="mt-6 font-title text-[2rem] font-bold leading-tight sm:text-[2.6rem]">Compare two antibiotics</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">Pick any two. You get which to choose when, what only one of them covers, and the dose, kidney, pregnancy, side effects and interactions side by side.</p>
      <DrugCompare />
    </Container>
  );
}
