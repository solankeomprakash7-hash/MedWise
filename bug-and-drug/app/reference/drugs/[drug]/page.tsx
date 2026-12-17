import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, GitCompareArrows } from 'lucide-react';
import { MechanismDiagram } from '@/components/MechanismDiagram';
import { Legend, RatingSwatch } from '@/components/Legend';
import { AwareBadge, Bullets, DraftBadge, RatingChip, Section, SourceList } from '@/components/reference';
import { Container, Ruler } from '@/components/ui';
import { loadDrugs } from '@/lib/content';
import { LEGEND_ORDER, RATING_META } from '@/lib/ratings';
import { getDrugPage } from '@/lib/reference';
import { DoseText, DrugMotion } from '@/components/DrugMotion';
import { DrugSectionNav } from '@/components/DrugSectionNav';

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
  const navItems = ([
    ['dose', 'Doses', true],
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
  const pct = Math.round((p.breadthRank / (loadDrugs().length - 1)) * 100);

  return (
    <DrugMotion>
      <section className="border-b border-rule bg-paper/50">
        <Container className="py-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="label !text-[0.75rem] text-muted">
            <Link href="/reference" className="hover:text-ink">Reference</Link> /{' '}
            <Link href="/reference/drugs" className="hover:text-ink">Drugs</Link> / <span className="text-ink-soft">{p.className}</span>
          </nav>
          <p data-gs="kicker" className="label mt-5 text-red">{p.className}</p>
          <h1 data-gs="title" className="mt-2 text-4xl sm:text-6xl">{drug.name}</h1>
          {drug.aka && <p className="mt-2 font-display text-lg italic text-ink-soft">Also: {drug.aka}</p>}
          <div data-gs="badges" className="mt-4 flex flex-wrap items-center gap-2">
            <AwareBadge group={drug.aware} note={drug.aware_note} />
            {drug.routes.map((r) => <span key={r} className="label inline-flex h-6 items-center border border-ink px-2 !text-[0.75rem]">{r}</span>)}
            <DraftBadge reviewed={drug.reviewed} />
          </div>
          <p data-gs="lead" className="mt-5 max-w-2xl text-xl leading-snug">{drug.summary}</p>
          {drug.aware_note && <p className="label mt-3 !text-[0.75rem] text-muted">* {drug.aware_note}</p>}
          <div data-gs="actions" className="mt-6 flex flex-wrap gap-3">
            <Link href={`/reference?drug=${drug.id}`} className="label inline-flex min-h-11 items-center gap-2 bg-ink px-4 !text-[0.75rem] text-cream hover:bg-red">
              Show in the matrix <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href={`/reference?compare=${drug.id}`} className="label inline-flex min-h-11 items-center gap-2 border border-ink px-4 !text-[0.75rem] hover:border-red hover:text-red">
              <GitCompareArrows className="size-4" aria-hidden /> Compare with another drug
            </Link>
          </div>
        </Container>
      </section>

      <DrugSectionNav name={drug.name} items={navItems} />

      <Container className="pb-16">
        <div className="grid gap-x-12 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <Section title="Doses by condition" id="dose">
              {drug.doses.length ? (
                <>
                  <ul data-gs="doses" className="grid gap-2.5 sm:grid-cols-2">
                    {drug.doses.map((d, i) => {
                      const lead = i === 0 && /^(usual|adult|oral, usual|standard)/i.test(d.setting);
                      return (
                        <li key={d.setting} data-gs-item className={`card-hover rounded-[10px] border-l-4 px-4 py-3.5 ${lead ? 'border-agar bg-ink text-cream sm:col-span-2' : 'border-marker bg-marker-wash'}`}>
                          <p className={`label !text-[0.75rem] ${lead ? 'text-agar' : 'text-marker-deep'}`}>{d.setting}</p>
                          <p className={`mt-1 font-semibold leading-snug ${lead ? 'text-[1.25rem]' : 'text-[1.0625rem] text-ink'}`}><DoseText text={d.dose} /></p>
                        </li>
                      );
                    })}
                  </ul>
                  {(drug.renal_adjustment || drug.hepatic_adjustment) && (
                    <ul data-gs="doses" className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                      {([['Kidney impairment', drug.renal_adjustment], ['Liver impairment', drug.hepatic_adjustment]] as const).filter(([, v]) => v).map(([k, v]) => (
                        <li key={k} data-gs-item className="card-hover rounded-[10px] border-l-4 border-gold bg-gold-wash px-4 py-3.5">
                          <p className="label !text-[0.75rem] text-gold-ink">{k}</p>
                          <p className="mt-1 text-[1rem] leading-snug text-ink">{v}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : <p className="text-muted">Dose to be added.</p>}
              <p className="mt-3 text-[0.9375rem] leading-snug text-muted">
                Usual adult doses with normal kidney function, for learning. Check your formulary, the patient’s weight and kidney function, and drug levels where relevant.
                {p.doseSource && <> Source: {p.doseSource.short}.</>}
              </p>
            </Section>

            {drug.administration.length > 0 && <Section title="How to give it" id="give"><Bullets items={drug.administration} /></Section>}
            <Section title="Side effects" id="side-effects"><Bullets items={drug.toxicities} /></Section>
            {drug.monitoring.length > 0 && <Section title="Look out for" id="watch"><Bullets items={drug.monitoring} /></Section>}
            <Section title="Major interactions" id="interactions"><Bullets items={drug.interactions} empty="No major interactions of note." /></Section>
            {drug.combos.length > 0 && (
              <Section title="Combinations: synergy and what to avoid" id="combos">
                <ul data-gs="combos" className="grid gap-2.5 sm:grid-cols-2">
                  {drug.combos.map((c) => {
                    const k = COMBO[c.kind];
                    return (
                      <li key={c.with + c.kind} data-gs-item className={`card-hover flex flex-col rounded-[10px] border-l-4 px-4 py-3.5 ${k.box}`}>
                        <span data-gs="tag" className={`label inline-flex w-fit items-center rounded-full px-2 py-0.5 !text-[0.6875rem] text-cream ${k.pill}`}>{k.label}</span>
                        <p className="mt-2 font-display text-[1.125rem] font-semibold leading-tight">
                          <span data-gs="sym" aria-hidden className="inline-block">{c.kind === 'avoid' ? '✕' : '+'}</span>{' '}
                          {c.drug && c.drug !== drug.id ? <Link href={`/reference/drugs/${c.drug}`} className="underline decoration-1 underline-offset-2 hover:text-red">{c.with}</Link> : c.with}
                        </p>
                        <p className="mt-1.5 text-[1rem] leading-snug text-ink-soft">{c.note}</p>
                      </li>
                    );
                  })}
                </ul>
              </Section>
            )}
            {drug.pregnancy && (
              <Section title="Pregnancy and breastfeeding" id="pregnancy">
                <p className="max-w-2xl text-[1.0625rem] leading-snug">{drug.pregnancy}</p>
              </Section>
            )}
            {(drug.brands.length > 0 || drug.brands_note) && (
              <Section title="Brands in India" id="brands">
                {drug.brands.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5">
                    {drug.brands.map((b) => <li key={b} className="inline-flex min-h-9 items-center rounded-full border border-rule-strong bg-cream-raised px-3 text-[1rem]">{b}</li>)}
                  </ul>
                )}
                {drug.brands_note && <p className="mt-3 text-[1rem] leading-snug text-ink-soft">{drug.brands_note}</p>}
                <p className="mt-3 text-[0.9375rem] leading-snug text-muted">Examples of brands sold in India, in alphabetical order. Listed for recognition only, not as a recommendation. Brands and strengths change; check the pack.</p>
              </Section>
            )}
            <Section title="Quirks and traps" id="quirks"><Bullets items={drug.quirks} /></Section>

            {drug.india_notes.length > 0 && (
              <aside data-gs="rise" id="india" aria-label="India notes" className="mt-10 scroll-mt-32 border border-gold bg-gold-wash/50 px-5 py-4">
                <p className="label !text-[0.75rem] text-gold-ink">India note</p>
                <div className="mt-2 space-y-2 text-[1.0625rem] leading-snug">{drug.india_notes.map((n) => <p key={n}>{n}</p>)}</div>
              </aside>
            )}

            <Section title="Intrinsic resistance: never covers" id="intrinsic">
              {p.intrinsic.length > 0 ? (
                <>
                  <p className="mb-3 max-w-2xl text-[1rem] leading-snug text-ink-soft">These organisms are resistant to {drug.name} by nature, not because of resistance they picked up. No susceptibility report will change that.</p>
                  <ul data-gs="intrinsic" className="space-y-2.5">
                    {p.intrinsic.map((g) => (
                      <li key={g.why} data-gs-item className="rounded-[10px] border-l-4 border-red bg-red-wash px-4 py-3.5">
                        <ul className="flex flex-wrap gap-1.5">
                          {g.orgs.map((o) => (
                            <li key={o.id} data-gs="stamp"><Link href={`/reference/organisms/${o.id}`} className="inline-flex min-h-8 items-center rounded-full bg-cream-raised px-2.5 text-[0.9375rem] font-semibold text-red-deep hover:underline">{o.short}</Link></li>
                          ))}
                        </ul>
                        <p data-gs="why" className="mt-2 text-[1rem] leading-snug text-ink">{g.why}</p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="max-w-2xl rounded-[10px] border-l-4 border-rule-strong bg-paper/60 px-4 py-3.5 text-[1rem] leading-snug text-ink-soft">No organism in the matrix is intrinsically resistant to {drug.name}. Where it fails, the cause is acquired resistance, which varies by hospital: see Coverage below and your local antibiogram.</p>
              )}
            </Section>

            <Section title="Coverage" id="spectrum">
              <p className="text-[1.0625rem] text-ink-soft">
                Reliably covers <strong data-gs="count" data-value={p.breadth} className="text-ink tabular-nums">{p.breadth}</strong> of {p.totalOrgs} organisms in the matrix
                {p.breadth > 0 && (pct >= 100 ? <>: the broadest of all the drugs listed</> : pct < 5 ? <>: among the narrowest of the drugs listed</> : <>: broader than {pct}% of the other drugs listed</>)}.
              </p>
              <div aria-hidden className="mt-3 h-2.5 max-w-md overflow-hidden rounded-full bg-paper">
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
            </Section>

            {p.pearls.length > 0 && (
              <Section title="Redundancy Detector: common pairings" id="pairings">
                <ul data-gs="combos" className="grid gap-3 sm:grid-cols-2">
                  {p.pearls.map((pl) => (
                    <li key={pl.id} data-gs-item className="lift flex flex-col rounded-[12px] border border-rule bg-cream-raised p-4">
                      <span className={`label !text-[0.75rem] ${pl.verdict === 'redundant' ? 'text-red' : pl.verdict === 'depends' ? 'text-gold-ink' : 'text-green'}`}>{VERDICT[pl.verdict]}</span>
                      <p className="mt-1 font-display text-lg leading-tight">{pl.names.join(' + ')}</p>
                      <p className="mt-2 flex-1 text-[1rem] leading-snug text-ink-soft">{pl.note}</p>
                      <Link href={`/reference?compare=${pl.drugs.join(',')}`} className="label mt-3 inline-flex min-h-9 items-center gap-1 !text-[0.75rem] text-red hover:underline">
                        See the overlap <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>

          <aside data-gs="aside" className="lg:pt-10">
            <div className="lg:sticky lg:top-24">
              <h2 className="label !text-[0.75rem] text-red">How it works</h2>
              <div className="mt-3"><MechanismDiagram mechanism={drug.mechanism} /></div>
              {p.sameClass.length > 0 && (
                <div className="mt-8">
                  <h2 className="label !text-[0.75rem] text-red">Also in {p.className}</h2>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {p.sameClass.map((d) => (
                      <li key={d.id}><Link href={`/reference/drugs/${d.id}`} className="inline-flex min-h-9 items-center border border-rule px-2.5 text-[1rem] hover:border-ink">{d.name}</Link></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>

        <Ruler className="mt-14" />
        <Section title="Sources" id="sources"><SourceList sources={p.sources} /></Section>
      </Container>
    </DrugMotion>
  );
}
