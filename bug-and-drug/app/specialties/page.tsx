import type { Metadata } from 'next';
import { SourceList } from '@/components/reference';
import { Container } from '@/components/ui';
import { Gradient } from '@/components/Gradient';
import { SpecialtyFinder } from '@/components/finder/SpecialtyFinder';
import { loadSources, loadSurgicalProphylaxis } from '@/lib/content';
import { specialtyItems } from '@/lib/specialties';
import { lastReviewedLabel } from '@/lib/reviewed';

export const metadata: Metadata = {
  title: 'Specialties: surgery, obs & gynae, paediatrics',
  description: 'Search antibiotics by operation, pregnancy condition or child’s condition: drug, dose, timing, duration and when none is needed, each from a named guideline.',
};

export default function SpecialtiesPage() {
  const sp = loadSurgicalProphylaxis();
  const ncdc = loadSources().filter((s) => s.id === sp.source);
  return (
    <>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-7 sm:py-10">
          <p className="label !text-[0.8125rem]"><Gradient on="bench">Surgery · Obs &amp; Gynae · Paediatrics</Gradient></p>
          <h1 className="mt-2 font-title text-[2.25rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[3.5rem]">Specialties</h1>
          <p className="mt-3 max-w-2xl font-serif text-[1.125rem] leading-[1.45] text-bench-ink/85">
            Type an operation, a condition or a drug. Each card gives the drug, dose, timing and how long, with its source. <strong className="text-bench-ink">Most operations need one dose only.</strong>
          </p>
          <ul className="mt-5 grid max-w-3xl grid-cols-3 gap-2">
            {[['60 min', 'before incision'], ['4 h', 're-dose if longer'], ['Closure', 'stop here, mostly']].map(([k, v]) => (
              <li key={k} className="rounded-[12px] border border-bench-rule bg-bench-raised p-3">
                <p className="font-display text-[1.25rem] font-black leading-none text-agar sm:text-[1.5rem]">{k}</p>
                <p className="mt-1 text-[0.8125rem] leading-snug text-bench-muted sm:text-[0.9375rem]">{v}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <Container className="pb-16 pt-5">
        <SpecialtyFinder items={specialtyItems()} />
        <p className="mt-6 rounded-[12px] border border-gold bg-gold-wash/60 p-4 text-[1rem] font-medium">Where this differs from the international rows above, follow NCDC–ICMR 2025 and your hospital policy in India.</p>
        {lastReviewedLabel(sp.last_reviewed) && <p className="mt-3 text-[0.875rem] text-muted">{lastReviewedLabel(sp.last_reviewed)}</p>}

        <details className="mt-10 rounded-[14px] border border-rule bg-cream-raised p-5">
          <summary className="cursor-pointer font-title text-[1.25rem] font-extrabold">Surgery: rules for every operation</summary>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 font-serif text-[1rem] leading-snug">
            {sp.principles.map((x) => <li key={x}>{x}</li>)}
            {sp.specialtyRules.map((x) => <li key={x.text}>{x.text} <a href={x.url} target="_blank" rel="noopener noreferrer" className="text-[0.8125rem] text-muted underline">{x.source}</a></li>)}
          </ul>
          <p className="mt-3 font-serif text-[1rem] text-ink-soft"><strong>Orthopaedics in the Indian guideline:</strong> {sp.ortho}</p>
        </details>
        <details className="mt-3 rounded-[14px] border border-rule bg-cream-raised p-5">
          <summary className="cursor-pointer font-title text-[1.25rem] font-extrabold">Wound class and infection risk</summary>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {sp.wounds.map((w) => (
              <li key={w.class}><p className="font-semibold">{w.class} <span className="label !text-[0.6875rem] text-red">risk {w.risk}</span></p><p className="text-[0.9375rem] text-ink-soft">{w.criteria}</p></li>
            ))}
          </ul>
        </details>
        <details className="mt-3 rounded-[14px] border border-rule bg-cream-raised p-5">
          <summary className="cursor-pointer font-title text-[1.25rem] font-extrabold">Sources</summary>
          <div className="mt-3"><SourceList sources={ncdc} /></div>
          <p className="mt-2 text-[0.9375rem] text-ink-soft">Every card names its own source: NCDC–ICMR 2025 for India; ACOG, ASHP/IDSA/SIS/SHEA, ESCRS, WHO and others for international cards.</p>
        </details>
      </Container>
    </>
  );
}
