import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeSearch } from '@/components/HomeSearch';
import { searchItems } from '@/lib/searchItems';

import { ArrowRight } from 'lucide-react';
import { AwareBadge, ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { getReferenceIndex } from '@/lib/reference';
import { loadDrugs, loadOtherDrugs } from '@/lib/content';
import { DrugAnimatedList } from '@/components/DrugAnimatedList';

export const metadata: Metadata = { title: 'Antibiotic guide: every drug by class, with dose', description: 'Every antibiotic by class, from penicillins to cefiderocol: spectrum, mechanism, dose, renal adjustment and Indian brands.' };

export default function DrugsIndex() {
  const { classes } = getReferenceIndex();
  const full = new Map(loadDrugs().map((d) => [d.id, d]));
  const total = classes.reduce((n, c) => n + c.drugs.length, 0);
  const others = loadOtherDrugs().sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Container className="py-8 sm:py-12">
      <h1 className="mt-3 font-title text-[2.75rem] font-extrabold tracking-[-0.015em] sm:text-[3.75rem]">Drugs</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">{total} antibiotics in {classes.length} classes. Each page shows the spectrum, how the drug works, the usual dose, toxicities and the traps.</p>
      <div className="mt-6"><ReferenceTabs active="/reference/drugs" /></div>
      <div className="mt-5"><HomeSearch items={searchItems()} placeholder="Search a drug, brand or class" /></div>
      <nav aria-label="Jump to class" className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {[...classes, { id: 'other', name: 'Antivirals and antifungals' }].map((c) => <a key={c.id} href={`#${c.id}`} className="label inline-flex min-h-11 shrink-0 items-center rounded-full border border-rule-strong px-3 !text-[0.75rem] text-ink-soft hover:border-red hover:text-red">{c.name}</a>)}
      </nav>
      <Link href="/reference/tb" className="lift mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-bench px-5 py-4 text-bench-ink hover:ring-2 hover:ring-agar">
        <span>
          <span className="label !text-[0.75rem] text-agar">New · India NTEP</span>
          <span className="mt-1 block font-display text-[1.375rem] font-extrabold leading-tight">TB drugs, combinations and regimens</span>
          <span className="mt-0.5 block font-serif text-[1rem] text-bench-muted">HRZE strips, BPaLM, 3HP and every second-line drug, with doses and brands.</span>
        </span>
        <ArrowRight className="size-5 text-agar" aria-hidden />
      </Link>
      <Link href="/paediatrics" className="lift mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-bench px-5 py-4 text-bench-ink hover:ring-2 hover:ring-agar">
        <span>
          <span className="label !text-[0.75rem] text-agar">Paediatrics</span>
          <span className="mt-1 block font-display text-[1.375rem] font-extrabold leading-tight">Children’s antibiotic doses</span>
          <span className="mt-0.5 block font-serif text-[1rem] text-bench-muted">Search by a child’s condition or a drug, with a weight calculator.</span>
        </span>
        <ArrowRight className="size-5 text-agar" aria-hidden />
      </Link>
      <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-2">
        {classes.map((c) => (
          <section key={c.id} id={c.id} className="min-w-0 scroll-mt-24">
            <h2 className="border-b border-ink pb-2 font-title text-[1.75rem] font-bold">{c.name} <span className="label align-middle !text-[0.75rem] text-muted">{c.drugs.length}</span></h2>
            <div className="mt-3"><DrugAnimatedList items={c.drugs.map((d) => ({ id: d.id, name: d.name, aware: d.aware, routes: full.get(d.id)?.routes ?? [], sub: full.get(d.id)?.summary }))} label={`${c.name}: drugs`} /></div>
          </section>
        ))}
        <section id="other" className="min-w-0 scroll-mt-24">
          <h2 className="border-b border-ink pb-2 font-title text-[1.75rem] font-bold">Antivirals, antifungals and eye drops <span className="label align-middle !text-[0.75rem] text-muted">{others.length}</span></h2>
          <p className="mt-2 text-[0.9375rem] text-ink-soft">Named in ICMR AMRTG 2025. Dose pages from the US FDA label; not on the Spectrum Matrix.</p>
          <div className="mt-3"><DrugAnimatedList items={others.map((d) => ({ id: d.id, name: d.name, aware: d.aware, routes: d.routes, sub: d.summary }))} label="Antivirals, antifungals and eye drops: drugs" /></div>
        </section>
      </div>
    </Container>
  );
}
