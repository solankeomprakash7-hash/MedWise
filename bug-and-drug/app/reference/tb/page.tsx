import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeSearch } from '@/components/HomeSearch';
import { searchItems } from '@/lib/searchItems';

import { FoldList, LookupScreen } from '@/components/reference';
import { loadTb } from '@/lib/content';
import { TB_TONE, tbTone, type TbEntry } from '@/lib/tb';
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
    <LookupScreen active="/reference/tb" title="TB drugs (NTEP)" intro="Every regimen, fixed-dose combination and drug used under India’s TB programme.">
      <DrugMotion>
        <HomeSearch items={searchItems()} placeholder="TB drug or regimen, e.g. BPaLM" />
        <section id="regimen" data-gs-section className="mt-7 scroll-mt-28">
          <h2 className="text-[1.25rem] font-bold">Regimens</h2>
          <p className="mt-2 text-[0.9375rem] text-ink-soft">What the patient actually gets. Tap a code to open that drug.</p>
          <ul data-gs="combos" className="mt-3 grid gap-2.5 md:grid-cols-2">
            {of('regimen').map((e) => (
              <li key={e.id} data-gs-item data-tone={TB_TONE[tbTone(e)].bento} className="bento flex flex-col p-4">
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

        <section id="fdc" data-gs-section className="mt-9 scroll-mt-28">
          <h2 className="text-[1.25rem] font-bold">Fixed-dose combinations</h2>
          <p className="mt-2 text-[0.9375rem] text-ink-soft">The strips and kits you will see on the ward. Dosed by weight band.</p>
          <ul data-gs="combos" className="mt-3 grid gap-2.5 md:grid-cols-2">
            {of('fdc').map((e) => (
              <li key={e.id} data-gs-item className="bento flex flex-col p-4">
                <Link href={`/reference/tb/${e.id}`} className="font-title text-[1.4375rem] font-bold leading-tight hover:text-red">{e.name}</Link>
                <p className="mt-1 font-serif text-[1.0625rem] leading-snug text-ink-soft">{e.use}</p>
                {e.parts && <div className="mt-3"><TbFormula parts={e.parts} all={all} /></div>}
                {e.brands.length > 0 && <p className="mt-3 text-[0.9375rem] text-muted">{e.brands.join(' · ')}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section id="drug" data-gs-section className="mt-9 scroll-mt-28">
          <h2 className="text-[1.25rem] font-bold">Single drugs</h2>
          <div className="mt-3"><FoldList groups={groups.map((g) => ({ id: g.id, name: g.name, items: g.items.map((e) => ({ href: `/reference/tb/${e.id}`, name: `${e.name}${e.abbr && e.abbr !== e.name ? ` (${e.abbr})` : ''}`, sub: `${e.dose} · ${e.use}` })) }))} /></div>
        </section>

        <p className="mt-8 max-w-2xl text-[0.875rem] leading-snug text-muted">
          From the Bug &amp; Drug India antibiotic index, based on NTEP guidance. Doses are usual adult doses for learning; follow the current NTEP guidelines and weight bands. Brands are examples for recognition and change often; check the pack.
        </p>
      </DrugMotion>
    </LookupScreen>
  );
}
