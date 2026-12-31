import type { Metadata } from 'next';
import Link from 'next/link';
import { SaveButton, TrackVisit } from '@/components/ShelfBits';
import { ProGate } from '@/components/ProGate';
import { FREE_BEDSIDE } from '@/lib/access';
import { notFound } from 'next/navigation';
import { ArrowRight, ChevronDown, Flag } from 'lucide-react';
import { AwareBadge } from '@/components/reference';
import { Container } from '@/components/ui';
import { DoseChart } from '@/components/ward/Dose';
import { WardGate } from '@/components/ward/WardGate';
import { loadAllDrugs, loadInteractions } from '@/lib/content';
import { getDrugPage, type Verdict } from '@/lib/reference';
import { business } from '@/lib/business';

/* Ward mode bedside card: one screen per drug, every line read from the drug's data files (no text of its own). */
type Props = { params: Promise<{ drug: string }> };
export const generateStaticParams = () => loadAllDrugs().map((d) => ({ drug: d.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getDrugPage((await params).drug);
  if (!p) return {};
  return {
    title: { absolute: `${p.drug.name} at the bedside: coverage, dose, kidney, how to give | MedWise` },
    // Same drug as the full page: that one is the address Google should show.
    alternates: { canonical: `./../../../reference/drugs/${p.drug.id}` },
    description: `${p.drug.name} on one screen: what it covers and doesn't, dose, kidney and liver changes, how to give it, side effects and interactions.`,
  };
}

const MK: Record<Verdict, { mark: string; cls: string }> = {
  yes: { mark: '✓', cls: 'border-green/40 bg-green-wash text-green' },
  partly: { mark: '~', cls: 'border-gold/40 bg-gold-wash text-gold-ink' },
  no: { mark: '✕', cls: 'border-red/40 bg-red-wash text-red-deep' },
  unknown: { mark: '?', cls: 'border-rule bg-paper text-muted' },
};
const firstSentence = (s: string) => (s.match(/^.*?[.;](\s|$)/)?.[0] ?? s).trim();

function Row({ label, children, tone }: { label: string; children: React.ReactNode; tone?: 'red' }) {
  return (
    <div className="mt-2.5 rounded-[18px] bg-cream-raised p-4">
      <dt className={`font-bold ${tone === 'red' ? 'text-red' : 'text-marker'}`}>{label}</dt>
      <dd className="mt-1.5 leading-relaxed text-ink">{children}</dd>
    </div>
  );
}

export default async function BedsidePage({ params }: Props) {
  const p = getDrugPage((await params).drug);
  if (!p) notFound();
  const { drug } = p;
  const chips = (v: Verdict[]) => p.mustKnow.filter((k) => v.includes(k.verdict));
  const covers = chips(['yes', 'partly']), misses = chips(['no']);
  const doses = p.india.length
    ? p.india.slice(0, 3).map((g) => ({ uses: g.uses, dose: g.dose, src: p.indiaSource?.short ?? 'NCDC–ICMR 2025' }))
    : drug.doses.slice(0, 3).map((d) => ({ uses: [d.setting], dose: d.dose, src: p.doseSource?.short }));
  const usedFor = [...new Set(p.india.length
    ? p.india.flatMap((g) => g.uses)
    : drug.doses.map((d) => d.setting).filter((s) => !/^(usual|adult|standard|oral, usual|iv, usual)/i.test(s)))].slice(0, 6);
  const labelRows = loadInteractions().filter((r) => r.abx.includes(drug.id)).length;
  const email = business().email;
  const report = email
    ? `mailto:${email}?subject=${encodeURIComponent(`Bug & Drug: error on the ${drug.name} bedside card`)}`
    : '/contact';

  return (
    <div className="appdark">
    <Container className="max-w-3xl pb-16 pt-4 sm:pt-8">
      <WardGate>
        <article>
          <header>
            <p className="text-[0.9375rem] text-muted">{p.className}</p>
            <h1 className="mt-1 break-words font-title text-[clamp(1.625rem,8.4vw,2.25rem)] font-extrabold leading-none tracking-[-0.015em] sm:text-[3rem]">{drug.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.875rem]">
              <AwareBadge group={drug.aware} note={drug.aware_note} />
              <span className="rounded-full border border-rule-strong px-2.5 py-0.5 font-semibold">{drug.routes.join(' · ')}</span>
              {drug.brands.length > 0 && <span className="text-muted">Brands: {drug.brands.slice(0, 3).join(', ')}</span>}
            </div>
            <p className="mt-3 text-[1.0625rem] leading-snug text-ink-soft">{drug.summary}</p>
            <div className="mt-3"><SaveButton dark item={{ href: `/ward/drugs/${drug.id}`, name: drug.name, kind: 'card' }} /></div>
            <TrackVisit href={`/ward/drugs/${drug.id}`} name={drug.name} kind="card" />
          </header>

          <ProGate free={FREE_BEDSIDE.includes(drug.id)} title="Bedside card" body={`Ten common drugs have free bedside cards (ceftriaxone, pip-taz, meropenem, vancomycin and more). The ${drug.name} card is part of Pro.`}>
          <dl className="mt-4">
            <Row label="Adult dose">
              {doses.length ? doses.map((d) => (
                <div key={d.dose + d.uses[0]} className="border-t border-rule py-3 first:border-0 first:pt-0">
                  <DoseChart text={d.dose} named={false} />
                  <ul className="mt-2.5 list-disc space-y-1 pl-5 leading-snug text-ink-soft marker:text-marker">{d.uses.slice(0, 4).map((u) => <li key={u}>{u}</li>)}</ul>
                  {d.uses.length > 4 && (
                    <details>
                      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-marker underline underline-offset-4">Show {d.uses.length - 4} more</summary>
                      <ul className="list-disc space-y-1 pl-5 leading-snug text-ink-soft marker:text-marker">{d.uses.slice(4).map((u) => <li key={u}>{u}</li>)}</ul>
                    </details>
                  )}
                </div>
              )) : null}
              {doses[0]?.src && <span className="mt-1 block text-[0.75rem] text-muted">Source: {doses[0].src}. Normal renal function.</span>}
            </Row>
            {drug.renal_adjustment && <Row label="Dose in renal impairment">{drug.renal_adjustment}</Row>}
            {misses.length > 0 && (
              <Row label="Doesn't cover" tone="red">
                <span className="flex flex-wrap gap-1.5">{misses.map((k) => <span key={k.label} className={`rounded-full border px-2.5 py-0.5 text-[0.875rem] font-semibold ${MK.no.cls}`}>✕ {k.label}</span>)}</span>
              </Row>
            )}
            {covers.length > 0 && (
              <Row label="Covers">
                <span className="flex flex-wrap gap-1.5">{covers.map((k) => <span key={k.label} className={`rounded-full border px-2.5 py-0.5 text-[0.875rem] font-semibold ${MK[k.verdict].cls}`}>{MK[k.verdict].mark} {k.label}</span>)}</span>
                {covers.some((k) => k.verdict === 'partly') && <span className="mt-1 block text-[0.8125rem] text-muted">~ some strains or only in combination: check the culture report.</span>}
              </Row>
            )}
            {!p.groups.length && <Row label="Coverage"><span className="text-muted">Not an antibacterial on the Spectrum Matrix.</span></Row>}

            {/* Reaches row hidden until the owner asks for it (PROGRESS 143). */}
          </dl>
          <details className="group mt-2.5">
            <summary className="press flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded-[18px] bg-cream-raised px-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
              <span>Watch out, liver, how to give, side effects, interactions, pregnancy</span>
              <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <dl>
            {drug.quirks.length > 0 && <Row label="Watch out" tone="red">{drug.quirks.slice(0, 2).map((q) => <span key={q} className="block">{q}</span>)}</Row>}
            {drug.hepatic_adjustment && <Row label="Liver">{drug.hepatic_adjustment}</Row>}
            {drug.administration.length > 0 && <Row label="How to give">{drug.administration.slice(0, 3).map((a) => <span key={a} className="block">{a}</span>)}</Row>}
            <Row label="Side effects">{drug.toxicities.slice(0, 5).join(' · ')}</Row>
            {drug.monitoring.length > 0 && <Row label="Monitor">{drug.monitoring.slice(0, 2).map((m) => <span key={m} className="block">{m}</span>)}</Row>}
            <Row label="Interactions">
              {drug.interactions.length ? drug.interactions.slice(0, 3).map((i) => <span key={i} className="block">{i}</span>) : <span className="text-muted">Check the interaction checker before combining it with other medicines.</span>}
              {labelRows > 0 && <Link href="/reference/interactions" className="mt-1 inline-flex items-center gap-1 text-[0.875rem] font-semibold text-marker underline underline-offset-4">{labelRows} label interactions in the checker <ArrowRight className="size-3.5" aria-hidden /></Link>}
            </Row>
            {drug.pregnancy && <Row label="Pregnancy">{firstSentence(drug.pregnancy)}</Row>}
            {usedFor.length > 0 && <Row label="Used for">{usedFor.join(' · ')}</Row>}
            </dl>
          </details>
          </ProGate>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-rule-strong pt-4">
            <Link href={`/reference/drugs/${drug.id}`} className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-marker px-4 font-semibold text-cream">Full drug page <ArrowRight className="size-4" aria-hidden /></Link>
            <a href={report} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-rule-strong px-4 font-semibold"><Flag className="size-4" aria-hidden />Report an error</a>
          </div>
          <p className="mt-4 text-[0.8125rem] leading-snug text-muted">
            Sources: {p.sources.map((s) => s.short).join(', ')}{p.india.length > 0 && <>; doses {p.indiaSource?.short ?? 'NCDC–ICMR 2025'}</>}. Coverage from the Spectrum Matrix.
            For education only. Follow your local antibiogram, hospital policy and treating consultant.
          </p>
        </article>
      </WardGate>
    </Container>
    </div>
  );
}
