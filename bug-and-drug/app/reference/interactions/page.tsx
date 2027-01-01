import type { Metadata } from 'next';
import { LookupHero } from '@/components/LookupHero';
import { InteractionChecker } from '@/components/interactions/InteractionChecker';
import { loadDrugs, loadInteractions, loadSources } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Antibiotic interaction checker',
  description: 'Pick antibiotics and the patient’s other medicines to see the interactions listed in the drug labels and standard references.',
};

export default function InteractionsPage() {
  const src = new Map(loadSources().map((s) => [s.id, s.short]));
  const rows = loadInteractions();
  const drugs = loadDrugs()
    .map((d) => ({ id: d.id, name: d.name, lines: d.interactions ?? [], sources: (d.sources ?? []).map((s) => src.get(s) ?? s) }));
  return (
    <LookupHero active="/reference/interactions" kicker="From the drug labels" title="Interaction checker" lead="Pick an antibiotic to see what it clashes with, or add the patient’s medicines and check them together.">
      <InteractionChecker abx={drugs} rows={rows} />
    </LookupHero>
  );
}
