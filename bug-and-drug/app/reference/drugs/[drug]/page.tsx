import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, GitCompareArrows } from 'lucide-react';
import { MechanismDiagram } from '@/components/MechanismDiagram';
import { Legend, RatingSwatch } from '@/components/Legend';
import { AwareBadge, Bullets, DraftBadge, RatingChip, Section, SourceList } from '@/components/reference';
import { Container, Kicker, Ruler } from '@/components/ui';
import { loadDrugs } from '@/lib/content';
import { LEGEND_ORDER, RATING_META } from '@/lib/ratings';
import { getDrugPage } from '@/lib/reference';

type Props = { params: Promise<{ drug: string }> };

export const generateStaticParams = () => loadDrugs().map((d) => ({ drug: d.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getDrugPage((await params).drug);
  return p ? { title: `${p.drug.name}: dose, side effects, interactions and spectrum`, description: p.drug.summary } : {};
}

const VERDICT: Record<string, string> = { redundant: 'Redundant', complementary: 'Complementary', synergy: 'Synergy', depends: 'It depends' };

export default async function DrugPage({ params }: Props) {
  const p = getDrugPage((await params).drug);
  if (!p) notFound();
  const { drug } = p;
  const pct = Math.round((p.breadthRank / (loadDrugs().length - 1)) * 100);

  return (
    <>
      <section className="border-b border-rule bg-paper/50">
        <Container className="py-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="label !text-[0.75rem] text-muted">
            <Link href="/reference" className="hover:text-ink">Reference</Link> /{' '}
            <Link href="/reference/drugs" className="hover:text-ink">Drugs</Link> / <span className="text-ink-soft">{p.className}</span>
          </nav>
          <Kicker className="mt-5">{p.className}</Kicker>
          <h1 className="mt-2 text-4xl sm:text-6xl">{drug.name}</h1>
          {drug.aka && <p className="mt-2 font-display text-lg italic text-ink-soft">Also: {drug.aka}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <AwareBadge group={drug.aware} note={drug.aware_note} />
            {drug.routes.map((r) => <span key={r} className="label inline-flex h-6 items-center border border-ink px-2 !text-[0.75rem]">{r}</span>)}
            <DraftBadge reviewed={drug.reviewed} />
          </div>
          <p className="mt-5 max-w-2xl text-xl leading-snug">{drug.summary}</p>
          {drug.aware_note && <p className="label mt-3 !text-[0.75rem] text-muted">* {drug.aware_note}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/reference?drug=${drug.id}`} className="label inline-flex min-h-11 items-center gap-2 bg-ink px-4 !text-[0.75rem] text-cream hover:bg-red">
              Show in the matrix <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href={`/reference?compare=${drug.id}`} className="label inline-flex min-h-11 items-center gap-2 border border-ink px-4 !text-[0.75rem] hover:border-red hover:text-red">
              <GitCompareArrows className="size-4" aria-hidden /> Compare with another drug
            </Link>
          </div>
          <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-1.5">
            {[['dose', 'Doses'], ...(drug.administration.length ? [['give', 'How to give']] : []), ['side-effects', 'Side effects'], ...(drug.monitoring.length ? [['watch', 'Look out for']] : []), ['interactions', 'Interactions'], ...(drug.pregnancy ? [['pregnancy', 'Pregnancy']] : []), ...(drug.brands.length || drug.brands_note ? [['brands', 'Brands']] : []), ['spectrum', 'Coverage']].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="label inline-flex min-h-9 items-center rounded-full border border-rule-strong px-3 !text-[0.75rem] text-ink-soft hover:border-red hover:text-red">{label}</a>
            ))}
          </nav>
        </Container>
      </section>

      <Container className="pb-16">
        <div className="grid gap-x-12 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <Section title="Doses by condition" id="dose">
              {drug.doses.length ? (
                <table className="w-full border-collapse text-left">
                  <tbody>
                    {drug.doses.map((d) => (
                      <tr key={d.setting} className="border-b border-rule align-top">
                        <th scope="row" className="w-[38%] py-3 pr-4 text-[1rem] font-normal leading-snug text-ink-soft">{d.setting}</th>
                        <td className="py-3 text-[1.0625rem] leading-snug">{d.dose}</td>
                      </tr>
                    ))}
                    {drug.renal_adjustment && (
                      <tr className="border-b border-rule align-top">
                        <th scope="row" className="py-3 pr-4 text-[1rem] font-normal leading-snug text-ink-soft">Kidney impairment</th>
                        <td className="py-3 text-[1.0625rem] leading-snug">{drug.renal_adjustment}</td>
                      </tr>
                    )}
                    {drug.hepatic_adjustment && (
                      <tr className="border-b border-rule align-top">
                        <th scope="row" className="py-3 pr-4 text-[1rem] font-normal leading-snug text-ink-soft">Liver impairment</th>
                        <td className="py-3 text-[1.0625rem] leading-snug">{drug.hepatic_adjustment}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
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
            <Section title="Quirks and traps"><Bullets items={drug.quirks} /></Section>

            {drug.india_notes.length > 0 && (
              <aside aria-label="India notes" className="mt-10 border border-gold bg-gold-wash/50 px-5 py-4">
                <p className="label !text-[0.75rem] text-gold-ink">India note</p>
                <div className="mt-2 space-y-2 text-[1.0625rem] leading-snug">{drug.india_notes.map((n) => <p key={n}>{n}</p>)}</div>
              </aside>
            )}

            <Section title="Coverage" id="spectrum">
              <p className="text-[1.0625rem] text-ink-soft">
                Reliably covers <strong className="text-ink">{p.breadth}</strong> of {p.totalOrgs} organisms in the matrix
                {p.breadth > 0 && (pct >= 100 ? <>: the broadest of all the drugs listed</> : pct < 5 ? <>: among the narrowest of the drugs listed</> : <>: broader than {pct}% of the other drugs listed</>)}.
              </p>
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
                    <div className="flex flex-wrap gap-1.5">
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
              <Section title="Redundancy Detector: common pairings">
                <ul className="grid gap-3 sm:grid-cols-2">
                  {p.pearls.map((pl) => (
                    <li key={pl.id} className="lift flex flex-col rounded-[12px] border border-rule bg-cream-raised p-4">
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

          <aside className="lg:pt-10">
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
        <Section title="Sources"><SourceList sources={p.sources} /></Section>
      </Container>
    </>
  );
}
