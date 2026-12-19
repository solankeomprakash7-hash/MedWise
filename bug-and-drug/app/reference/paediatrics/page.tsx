import type { Metadata } from 'next';
import Link from 'next/link';
import { ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { Gradient } from '@/components/Gradient';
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
  const groups = [['Neonates', conditions.filter((c) => c.neonate)], ['Children', conditions.filter((c) => !c.neonate)]] as const;
  return (
    <>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="label !text-[0.75rem] text-bench-muted">
            <Link href="/reference" className="hover:text-bench-ink">Reference</Link> / <span className="text-bench-ink">Paediatrics</span>
          </nav>
          <p className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">Children · neonates</Gradient></p>
          <h1 className="mt-2 font-title text-[2.5rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[4rem]">Paediatric antibiotics</h1>
          <p className="mt-5 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85">
            What to give by condition, then the dose per kg. <strong className="text-bench-ink">Never exceed the adult dose</strong>, and check kidney function before aminoglycosides and vancomycin.
          </p>
        </Container>
      </section>
      <Container className="pb-16 pt-6">
        <ReferenceTabs active="/reference/paediatrics" />
        {groups.map(([title, list]) => (
          <section key={title} className="mt-8" aria-label={title}>
            <h2 className="font-title text-[1.75rem] font-extrabold">{title}: what to give</h2>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {list.map((c) => (
                <li key={c.condition} className="rounded-[14px] border border-rule bg-cream-raised p-4">
                  <p className="label !text-[0.6875rem] text-red">{c.condition}</p>
                  <p className="mt-1 font-display text-[1.0625rem] font-bold leading-snug">{c.regimen}</p>
                  <p className="mt-1 text-[0.9375rem] text-ink-soft"><strong className="text-ink">Duration:</strong> {c.duration}</p>
                  <p className="mt-1"><Src source={c.source} url={c.url} /></p>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-10" aria-labelledby="doses-h">
          <h2 id="doses-h" className="font-title text-[1.75rem] font-extrabold">Doses by drug</h2>
          <div className="mt-3 overflow-x-auto rounded-[14px] border border-rule">
            <table className="w-full min-w-[640px] text-left text-[0.9375rem]">
              <thead className="bg-paper"><tr>{['Drug', 'Children', 'Neonates', 'Max', 'Source'].map((h) => <th key={h} className="label px-3 py-2 !text-[0.6875rem]">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-rule bg-cream-raised">
                {drugs.map((d) => (
                  <tr key={d.drug} className="align-top">
                    <td className="px-3 py-2.5 font-semibold">{names.has(d.drug) ? <Link href={`/reference/drugs/${d.drug}`} className="underline underline-offset-2 hover:text-red">{names.get(d.drug)}</Link> : d.drug}</td>
                    <td className="px-3 py-2.5">{d.child || '—'}</td>
                    <td className="px-3 py-2.5">{d.neonate || '—'}</td>
                    <td className="px-3 py-2.5">{d.max || '—'}</td>
                    <td className="px-3 py-2.5"><Src source={d.source} url={d.url} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[0.9375rem] text-ink-soft">GA: gestational age. PMA: postmenstrual age. CBA: colistin base activity.</p>
        </section>
      </Container>
    </>
  );
}
