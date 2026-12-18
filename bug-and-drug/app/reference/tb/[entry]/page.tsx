import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui';
import { loadDrugs, loadTb } from '@/lib/content';
import { TB_KIND, TB_TONE, tbTone } from '@/lib/tb';
import { DSec, GlanceRow, Glow, Lines } from '@/components/drugPage';
import { Gradient } from '@/components/Gradient';
import { StarButton } from '@/components/StarButton';
import { TbFormula } from '@/components/TbFormula';
import { DoseText, DrugMotion } from '@/components/DrugMotion';
import { DrugSectionNav } from '@/components/DrugSectionNav';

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
    ['made', e.kind === 'regimen' ? 'What it is made of' : 'Components', !!(e.parts?.length || e.made_of)],
    ['dose', 'Dose', true],
    ['watch', 'Watch for', e.monitoring.length > 0],
    ['brands', 'Brands', e.brands.length > 0],
    ['used', 'Used in', usedIn.length > 0],
    ['more', 'Full drug page', !!fullDrug],
  ] as const).filter(([, , show]) => show).map(([id, label]) => ({ id, label }));
  const num = (id: string) => String(navItems.findIndex((i) => i.id === id) + 1).padStart(2, '0');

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
            <h1 data-gs="title" className="mt-2 font-display text-[2.5rem] font-black leading-[0.98] tracking-[-0.03em] [font-stretch:108%] sm:text-[4.25rem]">{e.name}</h1>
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

      <Container className="pb-16">
        <div className="max-w-3xl">
          {(e.parts?.length || e.made_of) && (
            <DSec n={num('made')} title={e.kind === 'regimen' ? 'What it is made of' : 'Components'} sub="Tap a code to open that drug." id="made">
              {e.parts?.length ? <TbFormula parts={e.parts} all={all} size="lg" /> : null}
              {e.made_of && (!e.parts?.length || /[a-z]{3,}/.test(e.made_of)) && <p className="mt-4 font-serif text-[1.1875rem] leading-snug text-ink-soft">{e.made_of}</p>}
            </DSec>
          )}

          <DSec n={num('dose')} title="Dose" sub="Usual adult dose under NTEP, for learning." id="dose">
            <ul data-gs="doses" className="grid gap-2.5 sm:grid-cols-2">
              <li data-gs-item className="card-hover rounded-[10px] border-l-4 border-agar bg-ink px-4 py-3.5 text-cream sm:col-span-2">
                <p className="label !text-[0.6875rem] text-agar">{e.kind === 'regimen' ? 'Duration' : 'Adult dose'}</p>
                <p className="mt-1.5 font-display text-[1.75rem] font-black leading-[1.15] [font-stretch:92%] sm:text-[2.25rem]"><DoseText text={e.dose} /></p>
              </li>
              {e.strengths && (
                <li data-gs-item className="card-hover rounded-[10px] border-l-4 border-marker bg-marker-wash px-4 py-3.5">
                  <p className="label !text-[0.6875rem] text-marker-deep">Strengths</p>
                  <p className="mt-1.5 font-display text-[1.25rem] font-bold leading-tight">{e.strengths}</p>
                </li>
              )}
              <li data-gs-item className="card-hover rounded-[10px] border-l-4 border-gold bg-gold-wash px-4 py-3.5">
                <p className="label !text-[0.6875rem] text-gold-ink">Supply</p>
                <p className="mt-1.5 font-display text-[1.25rem] font-bold leading-tight">{e.supply}</p>
              </li>
            </ul>
            <p className="mt-4 font-serif text-[0.9375rem] italic leading-snug text-muted">Follow the current NTEP guidelines and weight bands; children and adults under 30 kg are dosed differently.</p>
          </DSec>

          {e.monitoring.length > 0 && <DSec n={num('watch')} title="Watch for" id="watch"><Lines items={e.monitoring} /></DSec>}

          {e.brands.length > 0 && (
            <DSec n={num('brands')} title="Brands and strips" id="brands">
              <ul className="flex flex-wrap gap-1.5">
                {e.brands.map((b) => <li key={b} className="inline-flex min-h-10 items-center rounded-full border-2 border-ink bg-cream-raised px-4 font-display text-[1.0625rem] font-bold">{b}</li>)}
              </ul>
              <p className="mt-3 font-serif text-[0.9375rem] italic leading-snug text-muted">Examples for recognition only, not a recommendation. Brands change; check the pack.</p>
            </DSec>
          )}

          {usedIn.length > 0 && (
            <DSec n={num('used')} title="Used in" sub={`Combinations and regimens that contain ${e.abbr}.`} id="used">
              <ul data-gs="combos" className="grid gap-3 sm:grid-cols-2">
                {usedIn.map((x) => (
                  <li key={x.id} data-gs-item>
                    <Link href={`/reference/tb/${x.id}`} className={`lift flex h-full flex-col rounded-[12px] border border-rule border-l-4 bg-cream-raised p-4 ${TB_TONE[tbTone(x)].edge}`}>
                      <span data-gs="tag" className="label !text-[0.6875rem] text-muted">{TB_KIND[x.kind].one}</span>
                      <span className="mt-1 font-display text-[1.3125rem] font-extrabold leading-tight">{x.kind === 'regimen' && !['Shorter', 'Longer'].includes(x.abbr) ? x.abbr : x.name}</span>
                      <span className="mt-1.5 font-serif text-[1rem] leading-snug text-ink-soft">{x.use}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </DSec>
          )}

          {fullDrug && (
            <DSec n={num('more')} title={`More on ${fullDrug.name}`} id="more">
              <p className="max-w-2xl font-serif text-[1.1875rem] leading-[1.5] text-ink-soft">{fullDrug.summary}</p>
              <Link href={`/reference/drugs/${fullDrug.id}`} className="label mt-4 inline-flex min-h-11 items-center gap-1.5 !text-[0.75rem] text-red hover:underline">Spectrum, side effects and interactions <ArrowRight className="size-3.5" aria-hidden /></Link>
            </DSec>
          )}
        </div>
      </Container>
    </DrugMotion>
  );
}
