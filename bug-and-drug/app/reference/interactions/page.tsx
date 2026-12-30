import type { Metadata } from 'next';
import { LookupScreen } from '@/components/reference';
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
    <LookupScreen active="/reference/interactions" title="Interaction checker" intro="Pick an antibiotic to see what it clashes with, or add the patient’s medicines to check them. Each interaction cites its drug label.">
      <InteractionChecker abx={drugs} rows={rows} />
    </LookupScreen>
  );
}
