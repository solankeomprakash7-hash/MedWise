import type { Metadata } from 'next';
import Link from 'next/link';
import { ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { Gradient } from '@/components/Gradient';
import { PaedFinder, type PaedItem } from '@/components/finder/PaedFinder';
import { loadDrugs, loadPaediatric } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Paediatric and neonatal antibiotic doses',
  description: 'Antibiotic choice by condition and weight-based doses for children and neonates, each from a named guideline (ICMR 2025, WHO AWaRe, WHO Pocket Book).',
};

const Src = ({ source, url }: { source: string; url: string }) => (
  <a href={url} target="_blank" rel="noopener noreferrer" className="text-[0.8125rem] text-muted underline underline-offset-2 hover:text-red">{source}</a>
);

export default function PaediatricsPage() {
  const { drugs, conditions } = loadPaediatric();
  const names = new Map(loadDrugs().map((d) => [d.id, d.name]));
  const alias: Record<string, string> = { 'Possible serious bacterial infection': 'PSBI sepsis neonatal', 'Sepsis in children': 'septicaemia', 'Community-acquired pneumonia': 'CAP chest infection', 'Acute otitis media': 'AOM ear', 'Streptococcal pharyngitis': 'sore throat tonsillitis', 'Lower UTI': 'urine cystitis', 'Enteric fever': 'typhoid', 'Bloody diarrhoea': 'shigella', 'Pertussis': 'whooping cough' };
  const items: PaedItem[] = [
    ...conditions.map((c, i): PaedItem => ({ key: `c${i}`, kind: 'condition', group: c.neonate ? 'Neonates' : 'Children', title: c.condition,
      text: `${c.regimen} ${Object.entries(alias).filter(([k]) => c.condition.startsWith(k)).map(([, v]) => v).join(' ')}`, regimen: c.regimen, duration: c.duration, source: c.source, url: c.url })),
    ...drugs.map((d, i): PaedItem => ({ key: `d${i}`, kind: 'drug', group: 'Dose by drug', title: names.get(d.drug) ?? d.drug, text: d.drug,
      child: d.child, neonate: d.neonate, max: d.max, drugId: names.has(d.drug) ? d.drug : undefined, source: d.source, url: d.url })),
  ];
  return (
    <>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-7 sm:py-10">
          <nav aria-label="Breadcrumb" className="label !text-[0.75rem] text-bench-muted">
            <Link href="/reference" className="hover:text-bench-ink">Reference</Link> / <span className="text-bench-ink">Paediatrics</span>
          </nav>
          <p className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">Children · neonates</Gradient></p>
          <h1 className="mt-2 font-title text-[2.5rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[4rem]">Paediatric antibiotics</h1>
          <p className="mt-5 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85">
            Type a condition or a drug to see what to give, the dose per kg and how long. <strong className="text-bench-ink">Never exceed the adult dose</strong>, and check kidney function before aminoglycosides and vancomycin.
          </p>
        </Container>
      </section>
      <Container className="pb-16 pt-5">
        <PaedFinder items={items} />
        <p className="mt-6 text-[0.9375rem] text-ink-soft">GA: gestational age. PMA: postmenstrual age. PNA: postnatal age. CBA: colistin base activity. Never exceed the adult dose.</p>
        <div className="mt-8"><ReferenceTabs active="/reference/paediatrics" /></div>
      </Container>
    </>
  );
}
