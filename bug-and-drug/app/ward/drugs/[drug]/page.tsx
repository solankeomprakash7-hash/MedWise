import type { Metadata } from 'next';
import Link from 'next/link';
import { SaveButton, TrackVisit } from '@/components/ShelfBits';
import { ProGate } from '@/components/ProGate';
import { FREE_BEDSIDE } from '@/lib/access';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ChevronDown, Flag } from 'lucide-react';
import { AwareBadge } from '@/components/reference';
import { Container } from '@/components/ui';
import { DoseText } from '@/components/DrugMotion';
import { WardGate } from '@/components/ward/WardGate';
import { loadAllDrugs, loadInteractions, loadPenetration } from '@/lib/content';
import { Reaches } from '@/components/ward/Reaches';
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
    title: { absolute: `${p.drug.name} at the bedside: coverage, dose, kidney, how to give · MedWise Bug & Drug` },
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
    <div className="grid gap-1 border-t border-bench-rule py-3 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
      <dt className={`label !text-[0.75rem] ${tone === 'red' ? 'text-red' : 'text-agar'}`}>{label}</dt>
      <dd className="font-serif text-[1.0625rem] leading-snug text-bench-ink">{children}</dd>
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
    ? p.india.slice(0, 3).map((g) => ({ head: g.uses[0] + (g.uses.length > 1 ? ` (+${g.uses.length - 1} more)` : ''), dose: g.dose, src: p.indiaSource?.short ?? 'NCDC–ICMR 2025' }))
    : drug.doses.slice(0, 3).map((d) => ({ head: d.setting, dose: d.dose, src: p.doseSource?.short }));
  const penAll = loadPenetration();
  const pen = penAll.drugs[drug.id];
  const usedFor = [...new Set(p.india.length
    ? p.india.flatMap((g) => g.uses).map((u) => u.replace(/\s*\([\d.]+\)\s*$/, ''))
    : drug.doses.map((d) => d.setting).filter((s) => !/^(usual|adult|standard|oral, usual|iv, usual)/i.test(s)))].slice(0, 6);
  const labelRows = loadInteractions().filter((r) => r.abx.includes(drug.id)).length;
  const email = business().email;
  const report = email
    ? `mailto:${email}?subject=${encodeURIComponent(`Bug & Drug: error on the ${drug.name} bedside card`)}`
    : '/contact';

  return (
    <Container className="py-6 sm:py-10">
      <WardGate>
        <Link href="/ward" className="label inline-flex min-h-11 items-center gap-1.5 !text-[0.8125rem] text-muted hover:text-ink"><ArrowLeft className="size-4" aria-hidden />Ward mode</Link>
        <article className="mt-3 rounded-[18px] border border-bench-rule bg-bench p-5 text-bench-ink sm:p-7">
          <header>
            <p className="label !text-[0.75rem] text-bench-muted">Bedside card · {p.className}</p>
            <h1 className="mt-1 font-title text-[2.25rem] font-extrabold leading-none tracking-[-0.015em] sm:text-[3rem]">{drug.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.875rem]">
              <AwareBadge group={drug.aware} note={drug.aware_note} />
              <span className="rounded-full border border-bench-rule px-2.5 py-0.5 font-semibold">{drug.routes.join(' · ')}</span>
              {drug.brands.length > 0 && <span className="text-bench-muted">Brands: {drug.brands.slice(0, 3).join(', ')}</span>}
            </div>
            <p className="mt-3 font-serif text-[1.0625rem] leading-snug text-bench-ink/85">{drug.summary}</p>
            <div className="mt-3"><SaveButton dark item={{ href: `/ward/drugs/${drug.id}`, name: drug.name, kind: 'card' }} /></div>
            <TrackVisit href={`/ward/drugs/${drug.id}`} name={drug.name} kind="card" />
          </header>

          <ProGate free={FREE_BEDSIDE.includes(drug.id)} title="Bedside card" body={`Ten common drugs have free bedside cards (ceftriaxone, pip-taz, meropenem, vancomycin and more). The ${drug.name} card is part of the full plan.`}>
          <dl className="mt-4">
            {misses.length > 0 && (
              <Row label="Doesn't cover" tone="red">
                <span className="flex flex-wrap gap-1.5">{misses.map((k) => <span key={k.label} className={`rounded-full border px-2.5 py-0.5 font-sans text-[0.875rem] font-semibold ${MK.no.cls}`}>✕ {k.label}</span>)}</span>
              </Row>
            )}
            {covers.length > 0 && (
              <Row label="Covers">
                <span className="flex flex-wrap gap-1.5">{covers.map((k) => <span key={k.label} className={`rounded-full border px-2.5 py-0.5 font-sans text-[0.875rem] font-semibold ${MK[k.verdict].cls}`}>{MK[k.verdict].mark} {k.label}</span>)}</span>
                {covers.some((k) => k.verdict === 'partly') && <span className="mt-1 block text-[0.8125rem] text-bench-muted">~ some strains or only in combination: check the culture report.</span>}
              </Row>
            )}
            {!p.groups.length && <Row label="Coverage"><span className="text-bench-muted">Not an antibacterial on the Spectrum Matrix.</span></Row>}

            <Row label="Adult dose">
              {doses.length ? doses.map((d) => (
                <span key={d.dose + d.head} className="mb-2 block last:mb-0">
                  <span className="block font-sans text-[0.8125rem] text-bench-muted">{d.head}</span>
                  <span className="font-display text-[1.1875rem] font-bold"><DoseText text={d.dose} /></span>
                </span>
              )) : <span className="text-bench-muted">Dose to be added.</span>}
              {doses[0]?.src && <span className="mt-1 block font-sans text-[0.75rem] text-bench-muted">Source: {doses[0].src}. Normal kidney function.</span>}
            </Row>
            <Row label="Kidney">{drug.renal_adjustment || <span className="text-bench-muted">Not listed yet.</span>}</Row>
            {pen && <Row label="Reaches"><Reaches cells={pen} pen={penAll} /></Row>}
          </dl>
          <details className="group mt-1 border-t border-bench-rule">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 font-semibold text-agar">
              <span>Watch out, liver, how to give, side effects, interactions, pregnancy</span>
              <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <dl>
            {drug.quirks.length > 0 && <Row label="Watch out" tone="red">{drug.quirks.slice(0, 2).map((q) => <span key={q} className="block">{q}</span>)}</Row>}
            <Row label="Liver">{drug.hepatic_adjustment || <span className="text-bench-muted">Not listed yet.</span>}</Row>
            {drug.administration.length > 0 && <Row label="How to give">{drug.administration.slice(0, 3).map((a) => <span key={a} className="block">{a}</span>)}</Row>}
            <Row label="Side effects">{drug.toxicities.slice(0, 5).join(' · ')}</Row>
            {drug.monitoring.length > 0 && <Row label="Monitor">{drug.monitoring.slice(0, 2).map((m) => <span key={m} className="block">{m}</span>)}</Row>}
            <Row label="Interactions">
              {drug.interactions.length ? drug.interactions.slice(0, 3).map((i) => <span key={i} className="block">{i}</span>) : <span className="text-bench-muted">None listed in its sources; check the interaction checker.</span>}
              {labelRows > 0 && <Link href="/reference/interactions" className="mt-1 inline-flex items-center gap-1 font-sans text-[0.875rem] font-semibold text-agar underline underline-offset-4">{labelRows} label interactions in the checker <ArrowRight className="size-3.5" aria-hidden /></Link>}
            </Row>
            {drug.pregnancy && <Row label="Pregnancy">{firstSentence(drug.pregnancy)}</Row>}
            {usedFor.length > 0 && <Row label="Used for">{usedFor.join(' · ')}</Row>}
            </dl>
          </details>
          </ProGate>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-bench-rule pt-4">
            <Link href={`/reference/drugs/${drug.id}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-marker px-4 font-semibold text-cream">Full drug page <ArrowRight className="size-4" aria-hidden /></Link>
            <a href={report} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-bench-rule px-4 font-semibold"><Flag className="size-4" aria-hidden />Report an error</a>
          </div>
          <p className="mt-4 font-sans text-[0.8125rem] leading-snug text-bench-muted">
            Sources: {p.sources.map((s) => s.short).join(', ')}{p.india.length > 0 && <>; doses {p.indiaSource?.short ?? 'NCDC–ICMR 2025'}</>}. Coverage from the Spectrum Matrix.
            For education only. Follow your local antibiogram, hospital policy and treating consultant.
          </p>
        </article>
      </WardGate>
    </Container>
  );
}
