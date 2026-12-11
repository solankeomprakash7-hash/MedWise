import type { Metadata } from 'next';
import Link from 'next/link';
import { AwareBadge, ReferenceTabs } from '@/components/reference';
import { Container, Kicker } from '@/components/ui';
import { getReferenceIndex } from '@/lib/reference';

export const metadata: Metadata = { title: 'Drugs', description: 'Every antibiotic in the Spectrum Matrix, by class: spectrum, mechanism, dose and traps.' };

export default function DrugsIndex() {
  const { classes } = getReferenceIndex();
  const total = classes.reduce((n, c) => n + c.drugs.length, 0);
  return (
    <Container className="py-8 sm:py-12">
      <Kicker>Reference</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">Drugs</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">{total} antibiotics in {classes.length} classes. Each page shows the spectrum, how the drug works, the usual dose, toxicities and the traps.</p>
      <div className="mt-6"><ReferenceTabs active="/reference/drugs" /></div>
      <nav aria-label="Jump to class" className="mt-5 flex flex-wrap gap-2">
        {classes.map((c) => <a key={c.id} href={`#${c.id}`} className="label min-h-9 rounded-full border border-rule-strong px-3 py-2 !text-[0.58rem] text-ink-soft hover:border-red hover:text-red">{c.name}</a>)}
      </nav>
      <div className="mt-8 space-y-10">
        {classes.map((c) => (
          <section key={c.id} id={c.id} className="scroll-mt-24">
            <h2 className="border-b border-ink pb-2 text-2xl">{c.name} <span className="label align-middle !text-[0.6rem] text-muted">{c.drugs.length}</span></h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
              {c.drugs.map((d) => (
                <li key={d.id} className="border-b border-rule">
                  <Link href={`/reference/drugs/${d.id}`} className="flex min-h-12 items-center justify-between gap-3 py-2 pr-3 hover:text-red">
                    <span className="text-[1.08rem]">{d.name}</span>
                    <AwareBadge group={d.aware} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Container>
  );
}
