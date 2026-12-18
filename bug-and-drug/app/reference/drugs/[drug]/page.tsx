import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, GitCompareArrows } from 'lucide-react';
import { MechanismDiagram } from '@/components/MechanismDiagram';
import { Legend, RatingSwatch } from '@/components/Legend';
import { AwareBadge, DraftBadge, RatingChip, SourceList } from '@/components/reference';
import { Container, Ruler } from '@/components/ui';
import { loadDrugs, loadTb } from '@/lib/content';
import { LEGEND_ORDER, RATING_META } from '@/lib/ratings';
import { getDrugPage } from '@/lib/reference';
import { DoseText, DrugMotion } from '@/components/DrugMotion';
import { DrugSectionNav } from '@/components/DrugSectionNav';
import { DrugAnimatedList } from '@/components/DrugAnimatedList';
import { DSec, GlanceRow, Glow, Lines } from '@/components/drugPage';
import { Gradient } from '@/components/Gradient';
import { StarButton } from '@/components/StarButton';

type Props = { params: Promise<{ drug: string }> };

export const generateStaticParams = () => loadDrugs().map((d) => ({ drug: d.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getDrugPage((await params).drug);
  return p ? { title: `${p.drug.name}: dose, side effects, interactions and spectrum`, description: p.drug.summary } : {};
}

const COMBO = {
  synergy: { label: 'Synergy', box: 'border-green bg-green-wash', pill: 'bg-green' },
  partner: { label: 'Used together', box: 'border-marker bg-marker-wash', pill: 'bg-marker-deep' },
  avoid: { label: 'Avoid', box: 'border-red bg-red-wash', pill: 'bg-red' },
} as const;

const VERDICT: Record<string, string> = { redundant: 'Redundant', complementary: 'Complementary', synergy: 'Synergy', depends: 'It depends' };

export default async function DrugPage({ params }: Props) {
  const p = getDrugPage((await params).drug);
  if (!p) notFound();
  const { drug } = p;
  const tb = loadTb().find((t) => t.drug === drug.id);
  const lead = drug.doses[0];
  const navItems = ([
    ['dose', 'Doses', true],
    ['tb', 'In TB', !!tb],
    ['give', 'How to give', drug.administration.length > 0],
    ['side-effects', 'Side effects', true],
    ['watch', 'Look out for', drug.monitoring.length > 0],
    ['interactions', 'Interactions', true],
    ['combos', 'Synergy', drug.combos.length > 0],
    ['pregnancy', 'Pregnancy', !!drug.pregnancy],
    ['brands', 'Brands', drug.brands.length > 0 || !!drug.brands_note],
    ['quirks', 'Traps', true],
    ['india', 'India', drug.india_notes.length > 0],
    ['intrinsic', 'Intrinsic resistance', true],
    ['spectrum', 'Coverage', true],
    ['pairings', 'Pairings', p.pearls.length > 0],
    ['sources', 'Sources', true],
  ] as const).filter(([, , show]) => show).map(([id, label]) => ({ id, label }));
  const num = (id: string) => String(navItems.findIndex((i) => i.id === id) + 1).padStart(2, '0');
  const pct = Math.round((p.breadthRank / (loadDrugs().length - 1)) * 100);

  return (
    <DrugMotion>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="grid grid-cols-1 items-start gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="label !text-[0.75rem] text-bench-muted">
              <Link href="/reference" className="hover:text-bench-ink">Reference</Link> /{' '}
              <Link href="/reference/drugs" className="hover:text-bench-ink">Drugs</Link> / <span className="text-bench-ink">{p.className}</span>
            </nav>
            <p data-gs="kicker" className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">{p.className}</Gradient></p>
            <h1 data-gs="title" className="mt-2 font-display text-[2.75rem] font-black leading-[0.95] tracking-[-0.03em] [font-stretch:112%] sm:text-[4.75rem]">{drug.name}</h1>
            {drug.aka && <p className="mt-3 font-serif text-lg italic text-bench-muted">Also: {drug.aka}</p>}
            <div data-gs="badges" className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-[5px] bg-cream-raised"><AwareBadge group={drug.aware} note={drug.aware_note} /></span>
              {drug.routes.map((r) => <span key={r} className="label inline-flex h-6 items-center rounded-[4px] border border-bench-rule px-2 !text-[0.75rem] text-bench-ink">{r}</span>)}
              {tb && <Link href={`/reference/tb/${tb.id}`} className="label inline-flex h-6 items-center rounded-[4px] bg-agar px-2 !text-[0.75rem] text-ink hover:bg-cream-raised">TB drug · {tb.abbr}</Link>}
              <DraftBadge reviewed={drug.reviewed} />
            </div>
            <p data-gs="lead" className="mt-6 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85 sm:text-[1.4375rem]">{drug.summary}</p>
            {drug.aware_note && <p className="label mt-3 !text-[0.75rem] text-bench-muted">* {drug.aware_note}</p>}
            <div data-gs="actions" className="mt-7 flex flex-wrap items-center gap-3">
              <StarButton href={`/reference?drug=${drug.id}`} tone="agar">Show in the matrix <ArrowRight className="size-4" aria-hidden /></StarButton>
              <Link href={`/reference?compare=${drug.id}`} className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-bench-rule px-5 text-[1.0625rem] font-semibold text-bench-ink hover:border-agar hover:text-agar">
                <GitCompareArrows className="size-4" aria-hidden /> Compare
              </Link>
            </div>
          </div>
          <div data-gs="aside">
            <Glow>
              <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-agar">At a glance</p>
              <div className="mt-4">
                {lead && (
                  <GlanceRow k={lead.setting}>
                    <span className="font-display text-[1.625rem] font-black leading-[1.1] tracking-[-0.01em] [font-stretch:92%]"><DoseText text={lead.dose} /></span>
                  </GlanceRow>
                )}
                <GlanceRow k="Covers reliably">
                  <span className="font-display text-[1.625rem] font-black tabular-nums">{p.breadth}</span><span className="text-bench-muted"> of {p.totalOrgs} organisms</span>
                  <span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-bench-rule"><span className="block h-full rounded-full bg-agar" style={{ width: `${Math.max(2, (p.breadth / p.totalOrgs) * 100)}%` }} /></span>
                </GlanceRow>
                {(drug.renal_adjustment || drug.hepatic_adjustment) && <GlanceRow k="Adjust for">{drug.renal_adjustment ? (drug.hepatic_adjustment ? 'Kidney and liver' : 'Kidney') : 'Liver'} impairment <a href="#dose" className="text-agar hover:underline">see doses</a></GlanceRow>}
                {p.intrinsic.length > 0 && <GlanceRow k="Never covers">{p.intrinsic.flatMap((g) => g.orgs).slice(0, 4).map((o) => o.short).join(', ')}{p.intrinsic.flatMap((g) => g.orgs).length > 4 && '…'} <a href="#intrinsic" className="text-agar hover:underline">why</a></GlanceRow>}
              </div>
            </Glow>
          </div>
        </Container>
      </section>

      <DrugSectionNav name={drug.name} items={navItems} />

      <Container className="pb-16">
        <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0">
            <DSec n={num('dose')} title="Doses by condition" sub="Usual adult doses; adjust for kidney and liver below." id="dose">
              {drug.doses.length ? (
                <>
                  <ul data-gs="doses" className="grid gap-2.5 sm:grid-cols-2">
                    {drug.doses.map((d, i) => {
                      const lead = i === 0 && /^(usual|adult|oral, usual|standard)/i.test(d.setting);
                      return (
                        <li key={d.setting} data-gs-item className={`card-hover rounded-[10px] border-l-4 px-4 py-3.5 ${lead ? 'border-agar bg-ink text-cream sm:col-span-2' : 'border-marker bg-marker-wash'}`}>
                          <p className={`label !text-[0.6875rem] ${lead ? 'text-agar' : 'text-marker-deep'}`}>{d.setting}</p>
                          <p className={`mt-1.5 font-display leading-[1.15] tracking-[-0.01em] ${lead ? 'text-[1.875rem] font-black [font-stretch:92%] sm:text-[2.375rem]' : 'text-[1.3125rem] font-bold text-ink'}`}><DoseText text={d.dose} /></p>
                        </li>
                      );
                    })}
                  </ul>
                  {(drug.renal_adjustment || drug.hepatic_adjustment) && (
                    <ul data-gs="doses" className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                      {([['Kidney impairment', drug.renal_adjustment], ['Liver impairment', drug.hepatic_adjustment]] as const).filter(([, v]) => v).map(([k, v]) => (
                        <li key={k} data-gs-item className="card-hover rounded-[10px] border-l-4 border-gold bg-gold-wash px-4 py-3.5">
                          <p className="label !text-[0.6875rem] text-gold-ink">{k}</p>
                          <p className="mt-1.5 font-serif text-[1.0625rem] leading-snug text-ink">{v}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : <p className="text-muted">Dose to be added.</p>}
              <p className="mt-4 font-serif text-[0.9375rem] italic leading-snug text-muted">
                Usual adult doses with normal kidney function, for learning. Check your formulary, the patient’s weight and kidney function, and drug levels where relevant.
                {p.doseSource && <> Source: {p.doseSource.short}.</>}
              </p>
            </DSec>

            {tb && (
              <DSec n={num('tb')} title="In TB (NTEP)" sub={`${tb.group}. How India's TB programme uses ${drug.name}.`} id="tb">
                <div data-gs="rise" className="overflow-hidden rounded-[12px] border border-ink bg-cream-raised">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 bg-ink px-4 py-3 text-cream">
                    <p className="font-display text-[1.25rem] font-extrabold">{tb.abbr} <span className="font-serif text-[1rem] font-normal italic text-cream/75">{tb.use}</span></p>
                    <span className="label rounded-full bg-agar px-2 py-0.5 !text-[0.6875rem] text-ink">{tb.supply}</span>
                  </div>
                  <dl className="grid gap-x-6 gap-y-3 px-4 py-4 sm:grid-cols-2">
                    <div><dt className="label !text-[0.6875rem] text-muted">TB dose</dt><dd className="mt-1 font-display text-[1.3125rem] font-bold leading-tight"><DoseText text={tb.dose} /></dd></div>
                    {tb.strengths && <div><dt className="label !text-[0.6875rem] text-muted">Strengths</dt><dd className="mt-1 font-serif text-[1.0625rem]">{tb.strengths}</dd></div>}
                    {tb.monitoring.length > 0 && <div className="sm:col-span-2"><dt className="label !text-[0.6875rem] text-muted">Watch in TB</dt><dd className="mt-1 font-serif text-[1.0625rem]">{tb.monitoring.join('; ')}</dd></div>}
                  </dl>
                  <Link href={`/reference/tb/${tb.id}`} className="label flex min-h-11 items-center gap-1.5 border-t border-rule px-4 !text-[0.75rem] text-red hover:bg-red-wash">Full TB page: combinations and regimens <ArrowRight className="size-3.5" aria-hidden /></Link>
                </div>
              </DSec>
            )}
            {drug.administration.length > 0 && <DSec n={num('give')} title="How to give it" id="give"><Lines items={drug.administration} /></DSec>}
            <DSec n={num('side-effects')} title="Side effects" id="side-effects"><Lines items={drug.toxicities} /></DSec>
            {drug.monitoring.length > 0 && <DSec n={num('watch')} title="Look out for" id="watch"><Lines items={drug.monitoring} /></DSec>}
            <DSec n={num('interactions')} title="Major interactions" id="interactions"><Lines items={drug.interactions} empty="No major interactions of note." /></DSec>
            {drug.combos.length > 0 && (
              <DSec n={num('combos')} title="Synergy and combinations" sub="What works better together, and what to keep apart." id="combos">
                <ul data-gs="combos" className="grid gap-2.5 sm:grid-cols-2">
                  {drug.combos.map((c) => {
                    const k = COMBO[c.kind];
                    return (
                      <li key={c.with + c.kind} data-gs-item className={`card-hover flex flex-col rounded-[10px] border-l-4 px-4 py-3.5 ${k.box}`}>
                        <span data-gs="tag" className={`label inline-flex w-fit items-center rounded-full px-2 py-0.5 !text-[0.6875rem] text-cream ${k.pill}`}>{k.label}</span>
                        <p className="mt-2.5 font-display text-[1.375rem] font-extrabold leading-tight tracking-[-0.01em] [font-stretch:92%]">
                          <span data-gs="sym" aria-hidden className="inline-block">{c.kind === 'avoid' ? '✕' : '+'}</span>{' '}
                          {c.drug && c.drug !== drug.id ? <Link href={`/reference/drugs/${c.drug}`} className="underline decoration-1 underline-offset-2 hover:text-red">{c.with}</Link> : c.with}
                        </p>
                        <p className="mt-1.5 font-serif text-[1.0625rem] leading-snug text-ink-soft">{c.note}</p>
                      </li>
                    );
                  })}
                </ul>
              </DSec>
            )}
            {drug.pregnancy && (
              <DSec n={num('pregnancy')} title="Pregnancy and breastfeeding" id="pregnancy">
                <p className="max-w-2xl font-serif text-[1.1875rem] leading-[1.5]">{drug.pregnancy}</p>
              </DSec>
            )}
            {(drug.brands.length > 0 || drug.brands_note) && (
              <DSec n={num('brands')} title="Brands in India" id="brands">
                {drug.brands.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5">
                    {drug.brands.map((b) => <li key={b} className="inline-flex min-h-10 items-center rounded-full border-2 border-ink bg-cream-raised px-4 font-display text-[1.0625rem] font-bold">{b}</li>)}
                  </ul>
                )}
                {drug.brands_note && <p className="mt-3 font-serif text-[1.0625rem] leading-snug text-ink-soft">{drug.brands_note}</p>}
                <p className="mt-3 font-serif text-[0.9375rem] italic leading-snug text-muted">Examples of brands sold in India, in alphabetical order. Listed for recognition only, not as a recommendation. Brands and strengths change; check the pack.</p>
              </DSec>
            )}
            <DSec n={num('quirks')} title="Quirks and traps" sub="What catches people out." id="quirks"><Lines items={drug.quirks} /></DSec>

            {drug.india_notes.length > 0 && (
              <aside data-gs="rise" id="india" aria-label="India notes" className="mt-12 rounded-[10px] border-l-4 border-gold bg-gold-wash px-5 py-5">
                <p className="font-display text-[1.375rem] font-extrabold tracking-[-0.01em] text-gold-ink [font-stretch:92%]">India note</p>
                <div className="mt-2 space-y-2 font-serif text-[1.125rem] leading-[1.5]">{drug.india_notes.map((n) => <p key={n}>{n}</p>)}</div>
              </aside>
            )}

            <DSec n={num('intrinsic')} title="Intrinsic resistance" sub="Bugs it never covers, whatever the report says." id="intrinsic">
              {p.intrinsic.length > 0 ? (
                <>
                  <p className="mb-4 max-w-2xl font-serif text-[1.0625rem] leading-snug text-ink-soft">These organisms are resistant to {drug.name} by nature, not because of resistance they picked up. No susceptibility report will change that.</p>
                  <ul data-gs="intrinsic" className="space-y-2.5">
                    {p.intrinsic.map((g) => (
                      <li key={g.why} data-gs-item className="rounded-[10px] border-l-4 border-red bg-red-wash px-4 py-3.5">
                        <ul className="flex flex-wrap gap-1.5">
                          {g.orgs.map((o) => (
                            <li key={o.id} data-gs="stamp"><Link href={`/reference/organisms/${o.id}`} className="inline-flex min-h-9 items-center rounded-full bg-cream-raised px-3 font-display text-[1.0625rem] font-extrabold text-red-deep hover:underline">{o.short}</Link></li>
                          ))}
                        </ul>
                        <p data-gs="why" className="mt-2.5 font-serif text-[1.0625rem] leading-snug text-ink">{g.why}</p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="max-w-2xl rounded-[10px] border-l-4 border-rule-strong bg-paper/60 px-4 py-3.5 font-serif text-[1.0625rem] leading-snug text-ink-soft">No organism in the matrix is intrinsically resistant to {drug.name}. Where it fails, the cause is acquired resistance, which varies by hospital: see Coverage below and your local antibiogram.</p>
              )}
            </DSec>

            <DSec n={num('spectrum')} title="Coverage" id="spectrum">
              <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
                <p className="font-display text-[4rem] font-black leading-[0.85] tracking-[-0.04em] [font-stretch:88%] sm:text-[5rem]">
                  <span data-gs="count" data-value={p.breadth} className="tabular-nums">{p.breadth}</span><span className="text-[0.45em] text-rule-strong">/{p.totalOrgs}</span>
                </p>
                <p className="max-w-sm pb-1 font-serif text-[1.0625rem] leading-snug text-ink-soft">
                  organisms in the matrix reliably covered
                  {p.breadth > 0 && (pct >= 100 ? <>: the broadest of all the drugs listed</> : pct < 5 ? <>: among the narrowest of the drugs listed</> : <>, broader than <strong className="font-sans font-bold text-ink">{pct}%</strong> of the other drugs</>)}.
                </p>
              </div>
              <div aria-hidden className="mt-4 h-2.5 max-w-md overflow-hidden rounded-full bg-paper">
                <div data-gs="bar" className="h-full origin-left rounded-full bg-r-preferred" style={{ width: `${Math.max(2, (p.breadth / p.totalOrgs) * 100)}%` }} />
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                {LEGEND_ORDER.filter((r) => p.counts[r]).map((r) => (
                  <li key={r} className="flex items-center gap-1.5">
                    <RatingSwatch rating={r} className="!size-5 !text-[0.75rem]" />
                    <span className="label !text-[0.75rem] text-ink-soft">{RATING_META[r].label} {p.counts[r]}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 divide-y divide-rule border-y border-rule">
                {p.groups.map((g) => (
                  <div key={g.id} className="grid gap-2 py-3 sm:grid-cols-[10rem_1fr]">
                    <h3 className="label pt-2 !text-[0.75rem] text-muted">{g.name}</h3>
                    <div data-gs="chips" className="flex flex-wrap gap-1.5">
                      {g.items.map((x) => (
                        <RatingChip key={x.id} href={`/reference/organisms/${x.id}`} rating={x.shown} label={x.short} title={`${RATING_META[x.shown].label}: ${x.reason}`} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <details className="mt-3">
                <summary className="label cursor-pointer !text-[0.75rem] text-muted">What the colours mean</summary>
                <div className="mt-3"><Legend /></div>
              </details>
            </DSec>

            {p.pearls.length > 0 && (
              <DSec n={num('pairings')} title="Common pairings" sub="From the Redundancy Detector: overlap or real gain?" id="pairings">
                <ul data-gs="combos" className="grid gap-3 sm:grid-cols-2">
                  {p.pearls.map((pl) => (
                    <li key={pl.id} data-gs-item className="lift flex flex-col rounded-[12px] border border-rule bg-cream-raised p-4">
                      <span className={`label !text-[0.75rem] ${pl.verdict === 'redundant' ? 'text-red' : pl.verdict === 'depends' ? 'text-gold-ink' : 'text-green'}`}>{VERDICT[pl.verdict]}</span>
                      <p className="mt-1.5 font-display text-[1.3125rem] font-extrabold leading-tight tracking-[-0.01em] [font-stretch:92%]">{pl.names.join(' + ')}</p>
                      <p className="mt-2 flex-1 font-serif text-[1.0625rem] leading-snug text-ink-soft">{pl.note}</p>
                      <Link href={`/reference?compare=${pl.drugs.join(',')}`} className="label mt-3 inline-flex min-h-9 items-center gap-1 !text-[0.75rem] text-red hover:underline">
                        See the overlap <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </DSec>
            )}
          </div>

          <aside data-gs="aside" className="min-w-0 lg:pt-16">
            <div className="lg:sticky lg:top-[9rem]">
              <h2 className="label !text-[0.75rem] text-red">How it works</h2>
              <div className="mt-3"><MechanismDiagram mechanism={drug.mechanism} /></div>
              {p.sameClass.length > 0 && (
                <div className="mt-8">
                  <h2 className="label !text-[0.75rem] text-red">Also in {p.className}</h2>
                  <div className="mt-3"><DrugAnimatedList items={p.sameClass} maxHeight={420} label={`Other drugs in ${p.className}`} /></div>
                </div>
              )}
            </div>
          </aside>
        </div>

        <Ruler className="mt-14" />
        <DSec n={num('sources')} title="Sources" id="sources"><SourceList sources={p.sources} /></DSec>
      </Container>
    </DrugMotion>
  );
}
