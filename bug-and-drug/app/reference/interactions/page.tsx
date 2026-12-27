import type { Metadata } from 'next';
import { ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { Gradient } from '@/components/Gradient';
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
    <>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-8 sm:py-12">
          <p className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">Drug interaction checker</Gradient></p>
          <h1 className="mt-2 font-title text-[2.5rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[4rem]">Antibiotic interaction checker</h1>
          <p className="mt-5 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85">
            Pick an antibiotic to see what it clashes with, or add the patient’s medicines to check them. Each interaction cites its drug label.
          </p>
        </Container>
      </section>
      <Container className="pb-16 pt-6">
        <ReferenceTabs active="/reference/interactions" />
        <InteractionChecker abx={drugs} rows={rows} />
      </Container>
    </>
  );
}
