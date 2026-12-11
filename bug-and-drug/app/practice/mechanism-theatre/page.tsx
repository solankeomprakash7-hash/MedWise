import type { Metadata } from 'next';
import { MechanismTheatre } from '@/components/practice/MechanismTheatre';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { Container } from '@/components/ui';
import { loadDrugs, loadMechanismActs } from '@/lib/content';

export const metadata: Metadata = { title: 'Mechanism Theatre', description: 'Watch each antibiotic class hit its target, then see how bacteria fight back.' };

export default function TheatrePage() {
  const names = Object.fromEntries(loadDrugs().map((d) => [d.id, d.name]));
  return (
    <Container className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Mechanism Theatre" title="Attack and counter-attack" intro="Pick a drug class and watch it reach its target. Then choose one of the bug’s counter-moves and watch it escape." />
      <MechanismTheatre acts={loadMechanismActs()} drugNames={names} />
    </Container>
  );
}
