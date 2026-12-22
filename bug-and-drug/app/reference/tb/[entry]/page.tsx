import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui';
import { loadDrugs, loadTb } from '@/lib/content';
import { TB_KIND, TB_TONE, tbTone } from '@/lib/tb';
import { BentoGrid, DSec, GlanceRow, Glow, Lines, tileSpans } from '@/components/drugPage';
import { Gradient } from '@/components/Gradient';
import { StarButton } from '@/components/StarButton';
import { TbFormula } from '@/components/TbFormula';
import { DoseText, DrugMotion } from '@/components/DrugMotion';
import { DrugSectionNav } from '@/components/DrugSectionNav';
import { SectionRail } from '@/components/SectionRail';

type Props = { params: Promise<{ entry: string }> };

export const generateStaticParams = () => loadTb().map((e) => ({ entry: e.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = (await params).entry;
  const e = loadTb().find((x) => x.id === id);
  return e ? { title: `${e.name} in TB: dose, strengths and monitoring`, description: `${e.name} (${e.group}) under India’s NTEP: ${e.use}. Dose: ${e.dose}.` } : {};
}

export default async function TbEntryPage({ params }: Props) {
  const tb = loadTb();
  const all = new Map(tb.map((x) => [x.id, x]));
  const e = all.get((await params).entry);
  if (!e) notFound();
  const tone = TB_TONE[tbTone(e)];
  const usedIn = tb.filter((x) => x.parts?.includes(e.id));
  const fullDrug = e.drug ? loadDrugs().find((d) => d.id === e.drug) : undefined;

  const navItems = ([
    ['dose', 'Dose', true],
    ['made', e.kind === 'regimen' ? 'What it is made of' : 'Components', !!(e.parts?.length || e.made_of)],
    ['watch', 'Watch for', e.monitoring.length > 0],
    ['brands', 'Brands', e.brands.length > 0],
    ['used', 'Used in', usedIn.length > 0],
    ['more', 'Full drug page', !!fullDrug],
  ] as const).filter(([, , show]) => show).map(([id, label]) => ({ id, label }));
  const num = (id: string) => String(navItems.findIndex((i) => i.id === id) + 1).padStart(2, '0');
  const sp = tileSpans(([
    ['dose', 2, true],
    ['made', 2, !!(e.parts?.length || e.made_of)],
    ['watch', 1, e.monitoring.length > 0],
    ['brands', 1, e.brands.length > 0],
    ['used', 2, usedIn.length > 0],
    ['more', 2, !!fullDrug],
  ] as const).filter(([, , show]) => show).map(([id, w]) => ({ id, w })));

  return (
    <DrugMotion>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="grid grid-cols-1 items-start gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="label !text-[0.75rem] text-bench-muted">
              <Link href="/reference" className="hover:text-bench-ink">Reference</Link> /{' '}
              <Link href="/reference/tb" className="hover:text-bench-ink">TB drugs</Link> / <span className="text-bench-ink">{TB_KIND[e.kind].label}</span>
            </nav>
            <p data-gs="kicker" className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">{e.group}</Gradient></p>
            <h1 data-gs="title" className="mt-2 font-title text-[2.75rem] font-extrabold leading-[1.02] tracking-[-0.015em] sm:text-[4.5rem]">{e.name}</h1>
            <div data-gs="badges" className="mt-4 flex flex-wrap items-center gap-2">
              {e.abbr !== e.name && <span className={`inline-flex h-8 items-center rounded-[6px] px-2.5 font-display text-[1.125rem] font-extrabold ${tone.chip}`}>{e.abbr}</span>}
              <span className="label inline-flex h-6 items-center rounded-[4px] border border-bench-rule px-2 !text-[0.75rem]">{TB_KIND[e.kind].one}</span>
              <span className="label inline-flex h-6 items-center rounded-[4px] border border-bench-rule px-2 !text-[0.75rem]">{tone.label}</span>
            </div>
            <p data-gs="lead" className="mt-6 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85 sm:text-[1.4375rem]">{e.use}.</p>
            <div data-gs="actions" className="mt-7 flex flex-wrap items-center gap-3">
              {fullDrug && <StarButton href={`/reference/drugs/${fullDrug.id}`} tone="agar">Full {fullDrug.name} page <ArrowRight className="size-4" aria-hidden /></StarButton>}
              <Link href="/reference/tb" className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-bench-rule px-5 text-[1.0625rem] font-semibold hover:border-agar hover:text-agar">All TB drugs</Link>
            </div>
          </div>
          <div data-gs="aside">
            <Glow>
              <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-agar">At a glance</p>
              <div className="mt-4">
                <GlanceRow k={e.kind === 'regimen' ? 'Duration' : 'Usual adult dose'}>
                  <span className="font-display text-[1.5rem] font-black leading-[1.12] tracking-[-0.01em] [font-stretch:92%]"><DoseText text={e.dose} /></span>
                </GlanceRow>
                {e.strengths && <GlanceRow k="Strengths">{e.strengths}</GlanceRow>}
                <GlanceRow k="Where to get it">{e.supply}</GlanceRow>
                {e.parts?.length ? <GlanceRow k="Made of"><div className="mt-1"><TbFormula parts={e.parts} all={all} onDark /></div></GlanceRow> : null}
              </div>
            </Glow>
          </div>
        </Container>
      </section>

      <DrugSectionNav name={e.abbr} items={navItems} />

      <Container className="pb-16 pt-6 lg:max-w-7xl">
        <div className="lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8">
        <aside className="hidden lg:block"><div className="sticky top-[calc(var(--header-h)+1.5rem)]"><SectionRail items={navItems} /></div></aside>
        <div>
        <BentoGrid>
          <DSec n={num('dose')} title="Dose" sub="Usual adult dose under NTEP, for learning." id="dose" dark span={sp['dose']}>
            <ul data-gs="doses" className="divide-y divide-bench-rule">
              <li data-gs-item className="py-3 first:pt-0">
                <p className="label !text-[0.6875rem] text-agar">{e.kind === 'regimen' ? 'Duration' : 'Adult dose'}</p>
                <p className="mt-1 font-display text-[1.75rem] font-black leading-[1.15] [font-stretch:92%] sm:text-[2.125rem]"><DoseText text={e.dose} /></p>
              </li>
              {e.strengths && (
                <li data-gs-item className="py-3">
                  <p className="label !text-[0.6875rem] text-agar">Strengths</p>
                  <p className="mt-1 font-display text-[1.1875rem] font-bold leading-tight">{e.strengths}</p>
                </li>
              )}
              <li data-gs-item className="py-3">
                <p className="label !text-[0.6875rem] text-[#e6b450]">Supply</p>
                <p className="mt-1 font-display text-[1.1875rem] font-bold leading-tight">{e.supply}</p>
              </li>
            </ul>
            <p className="mt-3 border-t border-bench-rule pt-3 font-serif text-[0.875rem] italic leading-snug text-bench-muted">Follow the current NTEP guidelines and weight bands; children and adults under 30 kg are dosed differently.</p>
          </DSec>

          {(e.parts?.length || e.made_of) && (
            <DSec n={num('made')} title={e.kind === 'regimen' ? 'What it is made of' : 'Components'} sub="Tap a code to open that drug." id="made" span={sp['made']}>
              {e.parts?.length ? <TbFormula parts={e.parts} all={all} size="lg" /> : null}
              {e.made_of && (!e.parts?.length || /[a-z]{3,}/.test(e.made_of)) && <p className="mt-3 font-serif text-[1.0625rem] leading-snug text-ink-soft">{e.made_of}</p>}
            </DSec>
          )}

          {e.monitoring.length > 0 && <DSec n={num('watch')} title="Watch for" id="watch" span={sp['watch']}><Lines items={e.monitoring} /></DSec>}

          {e.brands.length > 0 && (
            <DSec n={num('brands')} title="Brands and strips" id="brands" span={sp['brands']}>
              <ul className="flex flex-wrap gap-1.5">
                {e.brands.map((b) => <li key={b} className="inline-flex min-h-9 items-center rounded-full border-2 border-ink bg-cream-raised px-3 font-display text-[1rem] font-bold">{b}</li>)}
              </ul>
              <p className="mt-3 font-serif text-[0.875rem] italic leading-snug text-muted">Examples for recognition only, not a recommendation. Brands change; check the pack.</p>
            </DSec>
          )}

          {usedIn.length > 0 && (
            <DSec n={num('used')} title="Used in" sub={`Combinations and regimens that contain ${e.abbr}.`} id="used" span={sp['used']}>
              <ul data-gs="combos" className="divide-y divide-rule">
                {usedIn.map((x) => (
                  <li key={x.id} data-gs-item>
                    <Link href={`/reference/tb/${x.id}`} className="group flex items-baseline gap-3 py-2.5">
                      <span className={`label shrink-0 rounded-full px-2 py-0.5 !text-[0.625rem] text-cream ${TB_TONE[tbTone(x)].chip}`}>{TB_KIND[x.kind].one}</span>
                      <span className="min-w-0">
                        <span className="font-title text-[1.125rem] font-bold leading-tight group-hover:text-red">{x.kind === 'regimen' && !['Shorter', 'Longer'].includes(x.abbr) ? x.abbr : x.name}</span>
                        <span className="font-serif text-[0.9375rem] text-ink-soft"> · {x.use}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </DSec>
          )}

          {fullDrug && (
            <DSec n={num('more')} title={`More on ${fullDrug.name}`} id="more" span={sp['more']}>
              <p className="font-serif text-[1.0625rem] leading-[1.5] text-ink-soft">{fullDrug.summary}</p>
              <Link href={`/reference/drugs/${fullDrug.id}`} className="label mt-3 inline-flex min-h-11 items-center gap-1.5 !text-[0.75rem] text-red hover:underline">Spectrum, side effects and interactions <ArrowRight className="size-3.5" aria-hidden /></Link>
            </DSec>
          )}
        </BentoGrid>
        </div>
        </div>
      </Container>
    </DrugMotion>
  );
}
