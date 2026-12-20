import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeSearch } from '@/components/HomeSearch';
import { searchItems } from '@/lib/searchItems';

import { ArrowRight } from 'lucide-react';
import { ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { loadTb } from '@/lib/content';
import { TB_KIND, TB_TONE, tbTone, type TbEntry } from '@/lib/tb';
import { DrugAnimatedList } from '@/components/DrugAnimatedList';
import { Glow } from '@/components/drugPage';
import { Gradient } from '@/components/Gradient';
import { TbFormula } from '@/components/TbFormula';
import { DrugMotion } from '@/components/DrugMotion';

export const metadata: Metadata = {
  title: 'TB drugs in India (NTEP)',
  description: 'Every TB drug, fixed-dose combination and regimen used under India’s National TB Elimination Programme: dose, strengths, brands and what to watch.',
};

/** Single drugs sorted the way the programme thinks about them. */
const DRUG_GROUPS: { id: string; name: string; test: (e: TbEntry) => boolean }[] = [
  { id: 'first-line', name: 'First-line and rifamycins', test: (e) => /first-line|rifamycin/i.test(e.group) },
  { id: 'group-a', name: 'WHO Group A', test: (e) => /group a/i.test(e.group) },
  { id: 'group-b', name: 'WHO Group B', test: (e) => /group b/i.test(e.group) },
  { id: 'group-c', name: 'WHO Group C', test: (e) => /group c/i.test(e.group) },
  { id: 'other', name: 'Other TB drugs', test: () => true },
];

export default function TbIndex() {
  const tb = loadTb();
  const all = new Map(tb.map((e) => [e.id, e]));
  const of = (k: TbEntry['kind']) => tb.filter((e) => e.kind === k);
  const drugs = of('drug');
  const placed = new Set<string>();
  const groups = DRUG_GROUPS.map((g) => {
    const items = drugs.filter((e) => !placed.has(e.id) && g.test(e));
    items.forEach((e) => placed.add(e.id));
    return { ...g, items };
  }).filter((g) => g.items.length);

  return (
    <DrugMotion>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="label !text-[0.75rem] text-bench-muted">
            <Link href="/reference" className="hover:text-bench-ink">Reference</Link> / <span className="text-bench-ink">TB drugs</span>
          </nav>
          <p data-gs="kicker" className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">India · NTEP</Gradient></p>
          <h1 data-gs="title" className="mt-2 font-title text-[3rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[5rem]">TB drugs</h1>
          <p data-gs="lead" className="mt-5 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85 sm:text-[1.4375rem]">
            Every drug, fixed-dose combination and regimen used under India’s National TB Elimination Programme, with the dose, the strengths on the strip and what to watch.
          </p>
          <div className="mt-6"><HomeSearch items={searchItems()} placeholder="Search a TB drug or regimen, e.g. BPaLM" /></div>
          <div data-gs="badges" className="mt-6 flex flex-wrap gap-2">
            {Object.values(TB_TONE).filter((t) => t.label !== 'Other').map((t) => (
              <span key={t.label} className={`label inline-flex h-7 items-center rounded-[6px] px-2.5 !text-[0.75rem] ${t.chip}`}>{t.label}</span>
            ))}
          </div>
          <ul data-gs="actions" className="mt-8 grid grid-cols-3 gap-2.5 sm:gap-4">
            {(['regimen', 'fdc', 'drug'] as const).map((k) => (
              <li key={k}>
                <a href={`#${k}`} className="block h-full">
                  <Glow className="h-full !p-4 sm:!p-5">
                    <p className="font-display text-[2.25rem] font-black leading-none tabular-nums sm:text-[3.25rem]">{of(k).length}</p>
                    <p className="mt-2 text-[0.9375rem] font-semibold leading-tight text-bench-ink sm:text-[1.0625rem]">{TB_KIND[k].label}</p>
                  </Glow>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="pb-16 pt-6">
        <ReferenceTabs active="/reference/tb" />

        <section id="regimen" data-gs-section className="mt-10 scroll-mt-28">
          <h2 className="border-b-2 border-ink pb-2 font-title text-[2rem] font-extrabold tracking-[-0.01em] sm:text-[2.625rem]">Regimens</h2>
          <p className="mt-2 font-serif text-[1.0625rem] italic text-muted">What the patient actually gets. Tap a code to open that drug.</p>
          <ul data-gs="combos" className="mt-5 grid gap-3 md:grid-cols-2">
            {of('regimen').map((e) => (
              <li key={e.id} data-gs-item data-tone={TB_TONE[tbTone(e)].bento} className="bento flex flex-col p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <Link href={`/reference/tb/${e.id}`} className="font-title text-[1.625rem] font-bold leading-tight hover:text-red">{e.abbr === 'Shorter' || e.abbr === 'Longer' ? e.name : e.abbr}</Link>
                  <span data-gs="tag" className="label !text-[0.6875rem] text-muted">{e.group}</span>
                </div>
                <p className="mt-1 font-serif text-[1.0625rem] leading-snug text-ink-soft">{e.use}</p>
                <div className="mt-3">{e.parts?.length ? <TbFormula parts={e.parts} all={all} /> : <p className="font-display text-[1.0625rem] font-bold">{e.made_of}</p>}</div>
                <p className="mt-4 flex items-center gap-2 border-t border-rule pt-3 font-display text-[1.0625rem] font-bold text-ink"><span aria-hidden className="bento-dot" />{e.dose}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="fdc" data-gs-section className="mt-14 scroll-mt-28">
          <h2 className="border-b-2 border-ink pb-2 font-title text-[2rem] font-extrabold tracking-[-0.01em] sm:text-[2.625rem]">Fixed-dose combinations</h2>
          <p className="mt-2 font-serif text-[1.0625rem] italic text-muted">The strips and kits you will see on the ward. Dosed by weight band.</p>
          <ul data-gs="combos" className="mt-5 grid gap-3 md:grid-cols-2">
            {of('fdc').map((e) => (
              <li key={e.id} data-gs-item className="bento flex flex-col p-5">
                <Link href={`/reference/tb/${e.id}`} className="font-title text-[1.4375rem] font-bold leading-tight hover:text-red">{e.name}</Link>
                <p className="mt-1 font-serif text-[1.0625rem] leading-snug text-ink-soft">{e.use}</p>
                {e.parts && <div className="mt-3"><TbFormula parts={e.parts} all={all} /></div>}
                {e.brands.length > 0 && <p className="mt-3 text-[0.9375rem] text-muted">{e.brands.join(' · ')}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section id="drug" data-gs-section className="mt-14 scroll-mt-28">
          <h2 className="border-b-2 border-ink pb-2 font-title text-[2rem] font-extrabold tracking-[-0.01em] sm:text-[2.625rem]">Single drugs</h2>
          <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-2">
            {groups.map((g) => (
              <div key={g.id} className="min-w-0">
                <h3 className="label !text-[0.8125rem] text-red">{g.name} <span className="text-muted">{g.items.length}</span></h3>
                <div className="mt-3">
                  <DrugAnimatedList
                    label={`${g.name}: TB drugs`}
                    items={g.items.map((e) => ({ id: e.id, name: e.name, aware: '', routes: [], badge: e.abbr, href: `/reference/tb/${e.id}`, sub: `${e.dose} · ${e.use}` }))}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-12 max-w-2xl font-serif text-[0.9375rem] italic leading-snug text-muted">
          From the Bug &amp; Drug India antibiotic index, based on NTEP guidance. Doses are usual adult doses for learning; follow the current NTEP guidelines and weight bands. Brands are examples for recognition and change often; check the pack.
        </p>
        <Link href="/reference/drugs" className="label mt-6 inline-flex min-h-11 items-center gap-1.5 !text-[0.75rem] text-red hover:underline">All antibiotics <ArrowRight className="size-3.5" aria-hidden /></Link>
      </Container>
    </DrugMotion>
  );
}
