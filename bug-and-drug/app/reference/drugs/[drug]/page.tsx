import { lastReviewedLabel } from '@/lib/reviewed';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Flag } from 'lucide-react';
import { business } from '@/lib/business';
import { reportHref } from '@/lib/report';
import { MechanismDiagram } from '@/components/MechanismDiagram';
import { AwareBadge, DraftBadge, SourceList } from '@/components/reference';
import { Container } from '@/components/ui';
import { loadAllDrugs, loadPaediatric, loadRenalBands, loadTb } from '@/lib/content';
import { RATING_META } from '@/lib/ratings';
import { getDrugPage } from '@/lib/reference';
import { DoseText, DrugMotion } from '@/components/DrugMotion';
import { DrugSectionNav } from '@/components/DrugSectionNav';
import { SectionRail } from '@/components/SectionRail';
import { SaveButton, TrackVisit } from '@/components/ShelfBits';
import { ProGate } from '@/components/ProGate';
import { CalcJump, DoseCalculator } from '@/components/DoseCalculator';
import { DrugAnimatedList } from '@/components/DrugAnimatedList';
import { BentoGrid, DSec, GlanceRow, Glow, Lines, tileSpans } from '@/components/drugPage';
import { Gradient } from '@/components/Gradient';
import { StarButton } from '@/components/StarButton';

import { withBase } from '@/lib/base';
import { RelatedLinks } from '@/components/RelatedLinks';
import { JsonLd, breadcrumbs, clip, medicalPage } from '@/lib/seo';

type Props = { params: Promise<{ drug: string }> };

export const generateStaticParams = () => loadAllDrugs().map((d) => ({ drug: d.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getDrugPage((await params).drug);
  if (!p) return {};
  const { title, description } = seoText(p);
  return { title: { absolute: title }, description };
}

/** Search title and description, from the drug's own data. */
function seoText(p: NonNullable<ReturnType<typeof getDrugPage>>) {
  const d = p.drug, dose = d.doses[0];
  const has = [p.groups.length > 0 && 'spectrum', 'dose', d.renal_adjustment ? 'renal adjustment' : 'side effects'].filter(Boolean) as string[];
  return {
    title: `${d.name}: ${has.slice(0, -1).join(', ')} & ${has.at(-1)} | MedWise`,
    description: clip([dose ? `${d.name} adult dose (${dose.setting}): ${dose.dose}.` : '', d.summary, d.brands?.length ? `Indian brands: ${d.brands.slice(0, 3).join(', ')}.` : ''].filter(Boolean).join(' ')),
  };
}

const COMBO = {
  synergy: { label: 'Synergy', tone: 'green', pill: 'bg-green' },
  partner: { label: 'Used together', tone: 'marker', pill: 'bg-marker-deep' },
  avoid: { label: 'Avoid', tone: 'red', pill: 'bg-red' },
} as const;

const VERDICT_MK = {
  yes: { mark: '✓', label: 'Covers', cls: 'bg-r-preferred text-cream', text: 'text-green' },
  partly: { mark: '~', label: 'Partly', cls: 'bg-gold-wash text-gold-ink', text: 'text-gold-ink' },
  no: { mark: '✕', label: 'No', cls: 'bg-red-wash text-red-deep', text: 'text-red' },
  unknown: { mark: '?', label: 'Not rated', cls: 'bg-paper text-muted', text: 'text-muted' },
} as const;

/** Drug class → its lesson in module 03 (Drug class deep dives). */
const LESSON: Record<string, [string, string]> = {
  penicillins: ['l01-penicillins', 'Penicillins'], cephalosporins: ['l02-cephalosporins', 'Cephalosporins'],
  penems: ['l03-carbapenems-and-monobactams', 'Carbapenems and monobactams (with a note on faropenem)'],
  carbapenems: ['l03-carbapenems-and-monobactams', 'Carbapenems and monobactams'], monobactams: ['l03-carbapenems-and-monobactams', 'Carbapenems and monobactams'],
  'newer-bl-bli': ['l04-newer-lactam-combinations', 'Newer β-lactam combinations'], aminoglycosides: ['l05-aminoglycosides', 'Aminoglycosides'],
  fluoroquinolones: ['l06-fluoroquinolones', 'Fluoroquinolones'], macrolides: ['l07-macrolides-and-lincosamides', 'Macrolides and lincosamides'],
  tetracyclines: ['l08-tetracyclines', 'Tetracyclines'], glycopeptides: ['l09-glycopeptides-and-lipoglycopeptides', 'Glycopeptides and lipoglycopeptides'],
  oxazolidinones: ['l10-oxazolidinones', 'Oxazolidinones'], polymyxins: ['l11-polymyxins', 'Polymyxins'], others: ['l12-the-others', 'The others'],
};

const VERDICT: Record<string, string> = { redundant: 'Redundant', complementary: 'Complementary', synergy: 'Synergy', depends: 'It depends' };

export default async function DrugPage({ params }: Props) {
  const p = getDrugPage((await params).drug);
  if (!p) notFound();
  const { drug } = p;
  const tb = loadTb().find((t) => t.drug === drug.id);
  const lead = drug.doses[0];
  const bact = p.groups.length > 0; // false for antivirals, antifungals and eye drops: no matrix coverage
  const calc = drug.routes.some((r) => r !== 'Topical'); // not for eye drops and skin preparations
  const navItems = ([
    ['dose', 'Adult dose', true],
    ['paeds', 'Paediatric dose', true],
    ['adjust', 'Dose adjustment', true],
    ['calc', 'Dose calculator', calc],
    ['tb', 'In TB', !!tb],
    ['pregnancy', 'Pregnancy', !!drug.pregnancy],
    ['how', 'Mechanism', true],
    ['side-effects', 'Adverse effects', true],
    ['interactions', 'Interactions', true],
    ['quirks', 'Warnings', true],
    ['give', 'How to give', drug.administration.length > 0],
    ['combos', 'Synergy', drug.combos.length > 0],
    ['india', 'India', drug.india_notes.length > 0],
    ['brands', 'Brands', drug.brands.length > 0 || !!drug.brands_note],
    ['watch', 'Monitoring', drug.monitoring.length > 0],
    ['spectrum', 'Coverage', bact],
    ['intrinsic', 'Intrinsic resistance', bact],
    ['pairings', 'Pairings', p.pearls.length > 0],
    ['sources', 'Sources', true],
  ] as const).filter(([, , show]) => show).map(([id, label]) => ({ id, label }));
  const num = (id: string) => String(navItems.findIndex((i) => i.id === id) + 1).padStart(2, '0');
  // Tile widths on a laptop (out of 4 columns), in reading order; tileSpans stretches tiles so no row has a hole.
  const sp = tileSpans(([
    ['dose', 2, true],
    ['paeds', 1, true],
    ['adjust', 1, true],
    ['calc', 4, calc],
    ['tb', 2, !!tb],
    ['pregnancy', 1, !!drug.pregnancy],
    ['how', 2, true],
    ['side-effects', 1, true],
    ['interactions', 2, true],
    ['quirks', 2, true],
    ['give', 1, drug.administration.length > 0],
    ['combos', 2, drug.combos.length > 0],
    ['india', 1, drug.india_notes.length > 0],
    ['brands', 1, drug.brands.length > 0 || !!drug.brands_note],
    ['watch', 1, drug.monitoring.length > 0],
    ['spectrum', 4, bact],
    ['intrinsic', 2, bact],
    ['also', 2, p.sameClass.length > 0],
    ['pairings', 4, p.pearls.length > 0],
    ['sources', 4, true],
  ] as const).filter(([, , show]) => show).map(([id, w]) => ({ id, w })));
  const paed = loadPaediatric().drugs.find((x) => x.drug === drug.id);
  const RANK = { yes: 0, partly: 1, unknown: 2, no: 3 } as const;
  const score = (side: string) => p.mustKnow.filter((k) => k.side === side && k.verdict === 'yes').length;
  const sides = ['Gram-positive', 'Gram-negative', 'Others'].sort((x, y) => score(y) - score(x));
  const covers = p.mustKnow.filter((k) => k.verdict === 'yes');

  const seo = seoText(p);

  return (
    <DrugMotion>
      <JsonLd graph={[
        medicalPage(`/reference/drugs/${drug.id}`, seo.title, seo.description, { '@type': 'Drug', name: drug.name, ...(drug.aka ? { alternateName: drug.aka } : {}), drugClass: p.className }),
        breadcrumbs([['Look up', '/reference'], ['Drugs', '/reference/drugs'], [drug.name, `/reference/drugs/${drug.id}`]]),
      ]} />
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="grid grid-cols-1 items-start gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
          <div className="min-w-0">
            <p data-gs="kicker" className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">{p.className}</Gradient></p>
            <h1 data-gs="title" className="mt-2 font-title [overflow-wrap:anywhere] text-[clamp(1.75rem,8.6vw,3rem)] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[5rem]">{drug.name.split(/(?<=-)/).map((w) => <span key={w} className="inline-block">{w}</span>)}</h1>
            {drug.aka && <p className="mt-3 font-serif text-lg italic text-bench-muted">Also: {drug.aka}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/ward/drugs/${drug.id}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-agar px-4 font-semibold text-ink">Bedside card: one screen →</Link>
              {bact && <Link href={`/reference/compare?a=${drug.id}&b=${p.sameClass[0]?.id ?? (drug.id === 'meropenem' ? 'piperacillin-tazobactam' : 'meropenem')}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-bench-rule px-4 font-semibold text-bench-ink hover:border-agar">Compare with another</Link>}
              <SaveButton dark item={{ href: `/reference/drugs/${drug.id}`, name: drug.name, kind: 'drug' }} />
            </div>
            <TrackVisit href={`/reference/drugs/${drug.id}`} name={drug.name} kind="drug" />
            <div data-gs="badges" className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-[5px] bg-cream-raised"><AwareBadge group={drug.aware} note={drug.aware_note} /></span>
              {drug.routes.map((r) => <span key={r} className="label inline-flex h-6 items-center rounded-[4px] border border-bench-rule px-2 !text-[0.75rem] text-bench-ink">{r}</span>)}
              {tb && <Link href={`/reference/tb/${tb.id}`} className="label inline-flex h-6 items-center rounded-[4px] bg-agar px-2 !text-[0.75rem] text-ink hover:bg-cream-raised">TB drug · {tb.abbr}</Link>}
              <DraftBadge reviewed={drug.reviewed} />
            </div>
            <p data-gs="lead" className="mt-6 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85 sm:text-[1.4375rem]">{drug.summary}</p>
            {drug.aware_note && <p className="label mt-3 !text-[0.75rem] text-bench-muted">* {drug.aware_note}</p>}
            <div data-gs="actions" className="mt-7 flex flex-wrap items-center gap-3">
              {bact && <StarButton href={`/reference?drug=${drug.id}`} tone="agar">Show in the matrix <ArrowRight className="size-4" aria-hidden /></StarButton>}
              {calc && <span><CalcJump /></span>}
            </div>
          </div>
          <div data-gs="aside">
            <Glow>
              <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-agar">At a glance</p>
              <div className="mt-4">
                {p.india[0] ? (
                  <GlanceRow k={`Indian guideline · ${p.india[0].uses.length > 4 ? `${p.india[0].uses.length} conditions` : p.india[0].uses[0]}`}>
                    <span className="font-display text-[1.625rem] font-black leading-[1.1] tracking-[-0.01em] [font-stretch:92%]"><DoseText text={p.india[0].dose} /></span>
                  </GlanceRow>
                ) : lead && (
                  <GlanceRow k={lead.setting}>
                    <span className="font-display text-[1.625rem] font-black leading-[1.1] tracking-[-0.01em] [font-stretch:92%]"><DoseText text={lead.dose} /></span>
                  </GlanceRow>
                )}
                {bact && <GlanceRow k="Covers">{covers.length ? covers.map((k, i) => <span key={k.label}>{i > 0 && ', '}{k.orgs[0] ? <Link href={`/reference/organisms/${k.orgs[0].id}`} className="underline decoration-bench-rule underline-offset-4 hover:text-agar">{k.label}</Link> : k.label}</span>) : 'None of the must-know groups reliably'} <a href="#spectrum" className="text-agar hover:underline">see coverage</a></GlanceRow>}
                {(drug.renal_adjustment || drug.hepatic_adjustment) && <GlanceRow k="Adjust for">{drug.renal_adjustment ? (drug.hepatic_adjustment ? 'Kidney and liver' : 'Kidney') : 'Liver'} impairment <a href="#dose" className="text-agar hover:underline">see doses</a></GlanceRow>}
                {p.intrinsic.length > 0 && <GlanceRow k="Never covers">{p.intrinsic.flatMap((g) => g.orgs).slice(0, 4).map((o) => o.short).join(', ')}{p.intrinsic.flatMap((g) => g.orgs).length > 4 && '…'} <a href="#intrinsic" className="text-agar hover:underline">why</a></GlanceRow>}
              </div>
            </Glow>
          </div>
        </Container>
      </section>

      <DrugSectionNav name={drug.name} items={navItems} />

      <Container className="pb-16 pt-6 lg:max-w-7xl">
        <div className="lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8">
        <aside className="hidden lg:block"><div className="sticky top-[calc(var(--header-h)+1.5rem)]"><SectionRail items={navItems} /></div></aside>
        <div>
        <ProGate body={`The full ${drug.name} page is part of Pro: dose by condition, children's dose, kidney and liver changes, side effects, interactions, warnings, how to give it, monitoring, brands, coverage and sources. The summary above is free.`}>
        <BentoGrid>
          <DSec n={num('dose')} title="Adult dose" sub="By condition, Indian national guideline first." id="dose" dark span={sp['dose']}>
            {p.india.length > 0 && (
              <>
                <p className="label flex items-center gap-2 !text-[0.6875rem] text-agar"><span aria-hidden className="bento-dot" />Indian guideline · NCDC–ICMR 2025</p>
                <ul data-gs="doses" className="mt-1 divide-y divide-bench-rule">
                  {p.india.map((g, i) => (
                    <li key={g.dose} data-gs-item className="py-3">
                      <p className={`font-display leading-[1.15] tracking-[-0.01em] text-bench-ink ${i === 0 ? 'text-[1.625rem] font-black [font-stretch:92%] sm:text-[1.875rem]' : 'text-[1.1875rem] font-bold'}`}><DoseText text={g.dose} /></p>
                      <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[1rem] leading-snug text-bench-ink/90 marker:text-agar">
                        {g.uses.slice(0, 4).map((u) => <li key={u}>{u}</li>)}
                      </ul>
                      {g.uses.length > 4 && (
                        <details className="mt-1">
                          <summary className="inline-flex min-h-11 cursor-pointer items-center text-[0.9375rem] font-semibold text-agar underline underline-offset-4">Show {g.uses.length - 4} more</summary>
                          <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-[1rem] leading-snug text-bench-ink/90 marker:text-agar">{g.uses.slice(4).map((u) => <li key={u}>{u}</li>)}</ul>
                        </details>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {drug.doses.length > 0 && (
              <>
                {p.india.length > 0 && <p className="label mt-3 border-t border-bench-rule pt-3 !text-[0.6875rem] text-bench-muted">Other doses{p.doseSource && <> · {p.doseSource.short}</>}</p>}
                <ul className="divide-y divide-bench-rule">
                  {drug.doses.map((d, i) => {
                    const lead = !p.india.length && i === 0 && /^(usual|adult|oral, usual|standard)/i.test(d.setting);
                    return (
                      <li key={d.setting} data-gs-item className="py-3 first:pt-0">
                        <p className="label flex items-center gap-2 !text-[0.6875rem] text-agar"><span aria-hidden className="bento-dot" />{d.setting}</p>
                        <p className={`mt-1 font-display leading-[1.15] tracking-[-0.01em] text-bench-ink ${lead ? 'text-[1.75rem] font-black [font-stretch:92%] sm:text-[2.125rem]' : 'text-[1.1875rem] font-bold'}`}><DoseText text={d.dose} /></p>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            <p className="mt-3 border-t border-bench-rule pt-3 font-serif text-[0.875rem] italic leading-snug text-bench-muted">
              Usual adult doses with normal kidney function, for learning. Check your formulary, the patient’s weight and kidney function, and drug levels where relevant.
              {p.india.length > 0 && <> Indian doses: {p.indiaSource?.short ?? 'NCDC–ICMR 2025'}; where the guideline gives a range, so does this page.</>}
              {p.doseSource && <> {p.india.length ? 'Other doses' : 'Source'}: {p.doseSource.short}.</>}
            </p>
          </DSec>

          <DSec n={num('paeds')} title="Paediatric dose" id="paeds" span={sp['paeds']}>
            {paed ? (
              <dl className="space-y-2 font-serif text-[1rem] leading-snug">
                {([['Children', paed.child], ['Neonates', paed.neonate], ['Maximum', paed.max]] as const).filter(([, v]) => v).map(([k, v]) => (
                  <div key={k}><dt className="label !text-[0.6875rem] text-red">{k}</dt><dd>{v}</dd></div>
                ))}
                <p className="text-[0.8125rem] text-muted">Source: <a href={paed.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{paed.source}</a></p>
              </dl>
            ) : <p className="text-muted">Not yet added from a cited source. See <Link href="/paediatrics" className="underline underline-offset-2">Paediatrics</Link>.</p>}
          </DSec>

          <DSec n={num('adjust')} title="Dose adjustment" sub="Kidney and liver." id="adjust" span={sp['adjust']}>
            {(drug.renal_adjustment || drug.hepatic_adjustment) ? (
              <ul className="divide-y divide-rule">
                {([['Kidney impairment', drug.renal_adjustment], ['Liver impairment', drug.hepatic_adjustment]] as const).filter(([, v]) => v).map(([k, v]) => (
                  <li key={k} data-gs-item className="py-3">
                    <p className="label flex items-center gap-2 !text-[0.6875rem] text-gold-ink"><span aria-hidden className="inline-block size-2 rounded-full bg-gold" />{k}</p>
                    <p className="mt-1 font-serif text-[1rem] leading-snug text-ink">{v}</p>
                  </li>
                ))}
                {drug.label_checked && <li className="pt-3 text-[0.8125rem] leading-snug text-muted">Kidney ranges compared with the US FDA label, December 2026.</li>}
              </ul>
            ) : null}
          </DSec>

          {calc && (
            <DSec n={num('calc')} title="Dose calculator" sub="By weight and creatinine, for adults." id="calc" span={sp['calc']}>
              <DoseCalculator name={drug.name} bands={loadRenalBands()[drug.id] ?? []} renal={drug.renal_adjustment}
                doses={[...p.india.map((g) => ({ setting: `${g.uses[0]}${g.uses.length > 1 ? ` and ${g.uses.length - 1} more` : ''} · NCDC–ICMR 2025`, dose: g.dose })), ...drug.doses]}
                sources={[p.india.length ? 'NCDC–ICMR 2025' : '', p.doseSource?.short ?? '', drug.label_checked ? 'US FDA label (kidney)' : ''].filter(Boolean).join('; ')} />
            </DSec>
          )}

          {tb && (
            <DSec n={num('tb')} title="In TB (NTEP)" sub={tb.group} id="tb" fold dark span={sp['tb']}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-title text-[1.375rem] font-bold">{tb.abbr} <span className="font-serif text-[1rem] font-normal italic text-bench-muted">{tb.use}</span></p>
                <span className="label rounded-full bg-agar px-2 py-0.5 !text-[0.6875rem] text-ink">{tb.supply}</span>
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <div><dt className="label !text-[0.6875rem] text-bench-muted">TB dose</dt><dd className="mt-1 font-display text-[1.1875rem] font-bold leading-tight"><DoseText text={tb.dose} /></dd></div>
                {tb.strengths && <div><dt className="label !text-[0.6875rem] text-bench-muted">Strengths</dt><dd className="mt-1 font-serif text-[1rem]">{tb.strengths}</dd></div>}
                {tb.monitoring.length > 0 && <div className="sm:col-span-2"><dt className="label !text-[0.6875rem] text-bench-muted">Watch in TB</dt><dd className="mt-1 font-serif text-[1rem]">{tb.monitoring.join('; ')}</dd></div>}
              </dl>
              <Link href={`/reference/tb/${tb.id}`} className="label mt-3 inline-flex min-h-11 items-center gap-1.5 !text-[0.75rem] text-agar hover:underline">Full TB page <ArrowRight className="size-3.5" aria-hidden /></Link>
            </DSec>
          )}

          {drug.pregnancy && (
            <DSec n={num('pregnancy')} title="Pregnancy and lactation" id="pregnancy" fold span={sp['pregnancy']}>
              <p className="font-serif text-[1.0625rem] leading-[1.5]">{drug.pregnancy}</p>
            </DSec>
          )}

          <section data-gs="rise" aria-label="Mechanism of action" id="how" className={`bento flex min-w-0 flex-col p-5 sm:p-6 ${sp.how}`}>
            <h2 className="border-b border-rule pb-3 font-title text-[1.375rem] font-extrabold leading-[1.1] sm:text-[1.5rem]">Mechanism of action</h2>
            {drug.mechanism_note && <p className="mt-4 font-serif text-[1.0625rem] leading-[1.5]">{drug.mechanism_note}</p>}
            {drug.mechanism !== 'other' && <div className="mt-4 flex-1"><MechanismDiagram mechanism={drug.mechanism} /></div>}
          </section>

          <DSec n={num('side-effects')} title="Adverse drug reactions" id="side-effects" span={sp['side-effects']}><Lines items={drug.toxicities} /></DSec>

          <DSec n={num('interactions')} title="Major interactions" id="interactions" fold span={sp['interactions']}><Lines items={drug.interactions} empty="Check the interaction checker before combining it with other medicines." /></DSec>

          <DSec n={num('quirks')} title="Warnings and traps" sub="What catches people out." id="quirks" span={sp['quirks']}><Lines items={drug.quirks} /></DSec>

          {drug.administration.length > 0 && <DSec n={num('give')} title="How to give it" sub="General considerations" id="give" fold span={sp['give']}><Lines items={drug.administration} /></DSec>}

          {drug.combos.length > 0 && (
            <DSec n={num('combos')} title="Synergy and combinations" sub="What works better together, and what to keep apart." id="combos" fold span={sp['combos']}>
              <ul data-gs="combos" className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {drug.combos.map((c) => {
                  const k = COMBO[c.kind];
                  return (
                    <li key={c.with + c.kind} data-gs-item className="flex flex-col">
                      <span data-gs="tag" className={`label inline-flex w-fit items-center rounded-full px-2 py-0.5 !text-[0.6875rem] text-cream ${k.pill}`}>{k.label}</span>
                      <p className="mt-2 font-title text-[1.1875rem] font-bold leading-tight">
                        <span data-gs="sym" aria-hidden className="inline-block">{c.kind === 'avoid' ? '✕' : '+'}</span>{' '}
                        {c.drug && c.drug !== drug.id ? <Link href={`/reference/drugs/${c.drug}`} className="underline decoration-1 underline-offset-2 hover:text-red">{c.with}</Link> : c.with}
                      </p>
                      <p className="mt-1 font-serif text-[1rem] leading-snug text-ink-soft">{c.note}</p>
                    </li>
                  );
                })}
              </ul>
            </DSec>
          )}

          {drug.india_notes.length > 0 && (
            <DSec n={num('india')} title="India note" id="india" fold tone="gold" span={sp['india']}>
              <div className="space-y-2 font-serif text-[1.0625rem] leading-[1.5]">{drug.india_notes.map((n) => <p key={n}>{n}</p>)}</div>
            </DSec>
          )}

          {(drug.brands.length > 0 || drug.brands_note) && (
            <DSec n={num('brands')} title="Brands in India" id="brands" fold span={sp['brands']}>
              {drug.brands.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {drug.brands.map((b) => <li key={b} className="inline-flex min-h-9 items-center rounded-full border-2 border-ink bg-cream-raised px-3 font-display text-[1rem] font-bold">{b}</li>)}
                </ul>
              )}
              {drug.brands_note && <p className="mt-3 font-serif text-[1rem] leading-snug text-ink-soft">{drug.brands_note}</p>}
              <p className="mt-3 font-serif text-[0.875rem] italic leading-snug text-muted">Examples sold in India, alphabetical. For recognition only, not a recommendation; check the pack.</p>
            </DSec>
          )}

          {drug.monitoring.length > 0 && <DSec n={num('watch')} title="Monitoring" id="watch" fold span={sp['watch']}><Lines items={drug.monitoring} /></DSec>}

          {bact && <>
          <DSec n={num('spectrum')} title="Coverage" id="spectrum" span={sp['spectrum']}>
            <div className="grid gap-4 md:grid-cols-3">
              {sides.map((side) => (
                <div key={side}>
                  <h3 className="label !text-[0.75rem] text-muted">{side === 'Others' ? 'Anaerobes and atypicals' : side}</h3>
                  <ul className="mt-2 divide-y divide-rule">
                    {p.mustKnow.filter((k) => k.side === side).sort((x, y) => RANK[x.verdict] - RANK[y.verdict]).map((k) => {
                      const v = VERDICT_MK[k.verdict];
                      return (
                        <li key={k.label} title={k.orgs.map((o) => `${o.short}: ${RATING_META[o.shown].label}`).join(' · ')} className="flex items-center gap-3 py-2.5">
                          <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.9375rem] font-black ${v.cls}`}>{v.mark}</span>
                          <span className="min-w-0 flex-1 font-display text-[1.0625rem] font-bold leading-tight">{k.label}</span>
                          <span className={`label shrink-0 !text-[0.6875rem] ${v.text}`}>{v.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-3 font-serif text-[0.9375rem] italic leading-snug text-muted">Partly: some of the group, only in urine, only in combination, or it depends on susceptibility. Tap an organism below for the reason.</p>
            <Link href={`/reference?drug=${drug.id}`} className="mt-3 inline-flex min-h-10 items-center text-[0.9375rem] font-semibold text-red underline underline-offset-4">Every organism: open {drug.name} in the Spectrum Matrix</Link>
          </DSec>

          <DSec n={num('intrinsic')} title="Intrinsic resistance" sub="Bugs it never covers, whatever the report says." id="intrinsic" fold tone="red" span={sp['intrinsic']}>
            {p.intrinsic.length > 0 ? (
              <ul data-gs="intrinsic" className="divide-y divide-rule">
                {p.intrinsic.map((g) => (
                  <li key={g.why} data-gs-item className="py-3 first:pt-0 last:pb-0">
                    <ul className="flex flex-wrap gap-1.5">
                      {g.orgs.map((o) => (
                        <li key={o.id} data-gs="stamp"><Link href={`/reference/organisms/${o.id}`} className="inline-flex min-h-9 items-center rounded-full bg-red-wash px-3 font-display text-[1rem] font-extrabold text-red-deep hover:underline">{o.short}</Link></li>
                      ))}
                    </ul>
                    <p data-gs="why" className="mt-2 font-serif text-[1rem] leading-snug text-ink">{g.why}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-serif text-[1rem] leading-snug text-ink-soft">No organism in the matrix is intrinsically resistant to {drug.name}. Where it fails, the cause is acquired resistance, which varies by hospital: see Coverage and your local antibiogram.</p>
            )}
          </DSec>
          </>}

          {p.sameClass.length > 0 && (
            <section data-gs="rise" aria-label={`Also in ${p.className}`} className={`bento flex min-w-0 flex-col p-5 sm:p-6 ${sp.also}`}>
              <h2 className="border-b border-rule pb-3 font-title text-[1.375rem] font-extrabold leading-[1.1] sm:text-[1.5rem]">Also in {p.className}</h2>
              <div className="mt-4 flex-1"><DrugAnimatedList items={p.sameClass} maxHeight={360} label={`Other drugs in ${p.className}`} /></div>
            </section>
          )}

          {p.pearls.length > 0 && (
            <DSec n={num('pairings')} title="Common pairings" sub="Overlap or real gain?" id="pairings" fold span={sp['pairings']}>
              <ul data-gs="combos" className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {p.pearls.map((pl) => (
                  <li key={pl.id} data-gs-item className="flex flex-col">
                    <span className={`label !text-[0.75rem] ${pl.verdict === 'redundant' ? 'text-red' : pl.verdict === 'depends' ? 'text-gold-ink' : 'text-green'}`}>{VERDICT[pl.verdict]}</span>
                    <p className="mt-1 font-title text-[1.1875rem] font-bold leading-tight">{pl.names.join(' + ')}</p>
                    <p className="mt-1 flex-1 font-serif text-[1rem] leading-snug text-ink-soft">{pl.note}</p>
                    <Link href={`/reference?compare=${pl.drugs.join(',')}`} className="label mt-2 inline-flex min-h-9 items-center gap-1 !text-[0.75rem] text-red hover:underline">
                      See the overlap <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </DSec>
          )}

          <DSec n={num('sources')} title="Sources" id="sources" fold span={sp['sources']}><SourceList sources={p.sources} /></DSec>
        </BentoGrid>
        </ProGate>
        </div>
        </div>
        {LESSON[drug.class] && (
          <Link href={`/learn/drug-class-deep-dives/${LESSON[drug.class][0]}`} className="lift group mt-6 flex items-center justify-between gap-4 rounded-[12px] border border-rule-strong bg-cream-raised p-5 hover:border-ink">
            <span><span className="label !text-[0.75rem] text-muted">Learn this drug properly</span><span className="mt-1 block text-[1.125rem] font-semibold">Lesson: {LESSON[drug.class][1]}</span></span>
            <span aria-hidden className="font-semibold text-marker transition-transform group-hover:translate-x-1">→</span>
          </Link>
        )}
        <RelatedLinks title={`Infections where ICMR 2025 mentions ${drug.name}`} links={p.icmr.map((x) => ({ href: `/ward?s=${x.key}`, label: x.name }))} max={8} />
        <RelatedLinks title={`${drug.name}: related pages`} links={[
          { href: '/ward', label: 'Guideline recommendations by infection' },
          ...(bact ? [{ href: '/reference', label: 'Antibiotic coverage chart' }] : []),
          { href: '/learn/dosing-smart', label: 'Dosing and renal adjustment, explained' },
          ...p.sameClass.slice(0, 6).map((x) => ({ href: `/reference/drugs/${x.id}`, label: x.name })),
        ]} />
        <p className="mt-6"><a href={reportHref(business().email, `the ${drug.name} page`) || withBase('/contact')} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink-soft underline underline-offset-4"><Flag className="size-4" aria-hidden />Something wrong on this page? Report it</a></p>
        {lastReviewedLabel(drug.last_reviewed) && <p className="mt-4 text-[0.875rem] text-muted">{lastReviewedLabel(drug.last_reviewed)}</p>}
      </Container>
    </DrugMotion>
  );
}
