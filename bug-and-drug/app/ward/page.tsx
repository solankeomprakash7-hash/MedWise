import type { Metadata } from 'next';
import { Container } from '@/components/ui';
import { WardMode } from '@/components/ward/WardMode';
import { loadSources, loadWardDoses, loadWardPathways } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Ward: start an antibiotic',
  description: 'Pick a first antibiotic at the bedside: syndrome, severity, kidney function and allergy, with the dose and the reason.',
};

export default function WardPage() {
  const pathways = loadWardPathways();
  const doses = loadWardDoses();
  const sources = Object.fromEntries(loadSources().map((s) => [s.id, s.short]));
  return (
    <Container className="py-8 sm:py-12">
      <WardMode pathways={pathways} doses={doses} sources={sources} />
    </Container>
  );
}
