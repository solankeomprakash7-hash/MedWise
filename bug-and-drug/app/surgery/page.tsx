import type { Metadata } from 'next';
import Link from 'next/link';
import { ReferenceTabs, SourceList } from '@/components/reference';
import { Container } from '@/components/ui';
import { BentoGrid, DSec, Lines } from '@/components/drugPage';
import { DrugMotion } from '@/components/DrugMotion';
import { Gradient } from '@/components/Gradient';
import { loadDrugs, loadSources, loadSurgicalProphylaxis } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Surgical antibiotic prophylaxis by specialty',
  description: 'Antibiotics before and after surgery for general surgery, obstetrics, gynaecology, orthopaedics, ENT and ophthalmology: drug, dose, timing, re-dosing, when to stop and when none is needed.',
};

export default function SurgicalProphylaxisPage() {
  const sp = loadSurgicalProphylaxis();
  const source = loadSources().filter((s) => s.id === sp.source);
  const byName = new Map(loadDrugs().map((d) => [d.name.toLowerCase(), d.id]));
  // 'Cefazolin + metronidazole' -> one link per drug that has a page
  const DrugNames = ({ text }: { text: string }) => (
    <>
      {text.split(/( \+ | or )/).map((part, i) => {
        const id = byName.get(part.toLowerCase());
        return id ? <Link key={i} href={`/reference/drugs/${id}`} className="underline decoration-1 underline-offset-2 hover:text-red">{part}</Link> : <span key={i}>{part}</span>;
      })}
    </>
  );

  return (
    <DrugMotion>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="label !text-[0.75rem] text-bench-muted">
            <Link href="/reference" className="hover:text-bench-ink">Reference</Link> / <span className="text-bench-ink">Surgical prophylaxis</span>
          </nav>
          <p className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">For surgeons · stewardship</Gradient></p>
          <h1 className="mt-2 font-title text-[2.75rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[4.5rem]">Antibiotics before and after surgery</h1>
          <p className="mt-5 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85">
            Pick your specialty: what to give, when to give it, when to re-dose and when to stop. <strong className="text-bench-ink">Most operations need one dose only.</strong>
          </p>
          <ul className="mt-6 grid max-w-3xl gap-2.5 sm:grid-cols-3">
            {[['Within 60 min', 'before incision (vancomycin, fluoroquinolones: 2 h)'], ['Repeat', 'if surgery lasts over 4 hours'], ['Stop', 'at wound closure for most operations']].map(([k, v]) => (
              <li key={k} className="rounded-[12px] border border-bench-rule bg-bench-raised p-4">
                <p className="font-display text-[1.5rem] font-black leading-none text-agar">{k}</p>
                <p className="mt-1.5 text-[0.9375rem] leading-snug text-bench-muted">{v}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="pb-16 pt-6">
        <ReferenceTabs active="/surgery" />
        <nav aria-label="Jump to specialty" className="mt-5 flex flex-wrap gap-2">
          {[['specialty', 'By specialty'], ...sp.groups.map((g) => [g.id, g.name]), ['ortho', 'Orthopaedics']].map(([id, name]) => (
            <a key={id} href={`#${id}`} className="label min-h-9 rounded-full border border-rule-strong px-3 py-2 !text-[0.75rem] text-ink-soft hover:border-red hover:text-red">{name}</a>
          ))}
        </nav>

        <section id="specialty" className="mt-8 scroll-mt-24" aria-labelledby="specialty-h">
          <p className="label !text-[0.75rem] text-red">For surgeons · stewardship</p>
          <h2 id="specialty-h" className="mt-1 font-title text-[2rem] font-extrabold leading-tight sm:text-[2.5rem]">By specialty: before and after the operation</h2>
          <p className="mt-2 max-w-2xl font-serif text-[1.0625rem] leading-snug text-ink-soft">
            Each row names its own specialty guideline. <strong>“No antibiotic”</strong> rows matter as much as the others: skipping needless prophylaxis is the stewardship win.
          </p>
          <nav aria-label="Jump to specialty" className="mt-4 flex flex-wrap gap-2">
            {sp.specialties.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="label min-h-9 rounded-full border border-rule-strong px-3 py-2 !text-[0.75rem] text-ink-soft hover:border-red hover:text-red">{g.name}</a>
            ))}
          </nav>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {sp.specialties.map((g) => (
              <div key={g.id} id={g.id} className="scroll-mt-24 rounded-[16px] border border-rule bg-cream-raised p-5">
                <h3 className="font-title text-[1.5rem] font-extrabold">{g.name}</h3>
                <ul className="mt-3 divide-y divide-rule">
                  {g.rows.map((r) => (
                    <li key={r.op} className="py-3 first:pt-0 last:pb-0">
                      <p className="flex flex-wrap items-baseline gap-2">
                        <span className="font-semibold">{r.op}</span>
                        <span className={`label rounded-full px-2 py-0.5 !text-[0.6875rem] ${r.give ? 'bg-green-wash text-green' : 'bg-gold-wash text-gold-ink'}`}>{r.give ? 'Give' : 'No antibiotic'}</span>
                      </p>
                      {r.regimen && <p className="mt-1 font-display text-[1.0625rem] font-bold leading-snug"><DrugNames text={r.regimen} /></p>}
                      <dl className="mt-1 grid gap-x-3 gap-y-0.5 text-[0.9375rem] leading-snug text-ink-soft sm:grid-cols-[auto_1fr]">
                        {([['Allergy', r.allergy], ['When', r.timing], ['Re-dose', r.redose], ['Stop', r.duration]] as const).filter(([, v]) => v).map(([k, v]) => (
                          <div key={k} className="contents"><dt className="font-semibold text-ink">{k}</dt><dd>{v}</dd></div>
                        ))}
                      </dl>
                      <p className="mt-1 text-[0.8125rem] text-muted">Source: <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-red">{r.source}</a></p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-[16px] border border-rule bg-cream-raised p-5">
            <h3 className="font-title text-[1.25rem] font-extrabold">Timing, re-dosing and stopping</h3>
            <ul className="mt-2 space-y-2 font-serif text-[1rem] leading-snug">
              {sp.specialtyRules.map((x) => (
                <li key={x.text}>{x.text} <a href={x.url} target="_blank" rel="noopener noreferrer" className="text-[0.8125rem] text-muted underline underline-offset-2">{x.source}</a></li>
              ))}
            </ul>
          </div>
        </section>

        <h2 className="mt-10 font-title text-[1.75rem] font-extrabold">India: NCDC–ICMR 2025 by operation</h2>
        <BentoGrid className="mt-4">
          {sp.groups.map((g, gi) => (
            <DSec key={g.id} n={String(gi + 1).padStart(2, '0')} title={g.name} id={g.id} span="md:col-span-2 xl:col-span-2" dark={g.id === 'general'}>
              <ul className={`divide-y ${g.id === 'general' ? 'divide-bench-rule' : 'divide-rule'}`}>
                {g.rows.map((r) => (
                  <li key={r.op} className="py-3 first:pt-0 last:pb-0">
                    <p className={`label !text-[0.6875rem] ${g.id === 'general' ? 'text-agar' : 'text-red'}`}>{r.op}</p>
                    <p className="mt-1 font-display text-[1.1875rem] font-bold leading-tight"><DrugNames text={r.drug} />{r.dose && <span className="font-black"> · {r.dose}</span>}</p>
                    {r.bugs && <p className={`mt-0.5 font-serif text-[0.9375rem] italic ${g.id === 'general' ? 'text-bench-muted' : 'text-muted'}`}>Covers: {r.bugs}</p>}
                    {r.note && <p className={`mt-1 font-serif text-[0.9375rem] leading-snug ${g.id === 'general' ? 'text-bench-muted' : 'text-ink-soft'}`}>{r.note}</p>}
                  </li>
                ))}
              </ul>
            </DSec>
          ))}
          <DSec n={String(sp.groups.length + 1).padStart(2, '0')} title="Orthopaedics" id="ortho" tone="gold" span="md:col-span-2 xl:col-span-2">
            <p className="font-serif text-[1.0625rem] leading-[1.5]">{sp.ortho}</p>
          </DSec>
          <DSec n={String(sp.groups.length + 2).padStart(2, '0')} title="Rules for every operation" id="rules" span="md:col-span-2 xl:col-span-4">
            <Lines items={sp.principles} />
          </DSec>
          <DSec n={String(sp.groups.length + 3).padStart(2, '0')} title="Wound class and infection risk" id="wounds" span="md:col-span-2 xl:col-span-4">
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {sp.wounds.map((w) => (
                <li key={w.class}>
                  <p className="font-title text-[1.25rem] font-extrabold">{w.class}</p>
                  <p className="label mt-0.5 !text-[0.75rem] text-red">Infection risk {w.risk}</p>
                  <p className="mt-1.5 font-serif text-[0.9375rem] leading-snug text-ink-soft">{w.criteria}</p>
                </li>
              ))}
            </ul>
          </DSec>
          <DSec n={String(sp.groups.length + 4).padStart(2, '0')} title="Source" id="source" span="md:col-span-2 xl:col-span-4">
            <p className="mb-2 font-serif text-[1rem] text-ink-soft">Chapter {sp.chapter}. Adult doses; where the guideline gives a range (cefazolin 1–2 g), so does this page.</p>
            <SourceList sources={source} />
          </DSec>
        </BentoGrid>
      </Container>
    </DrugMotion>
  );
}
