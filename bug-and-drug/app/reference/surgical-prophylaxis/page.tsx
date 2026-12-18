import type { Metadata } from 'next';
import Link from 'next/link';
import { ReferenceTabs, SourceList } from '@/components/reference';
import { Container } from '@/components/ui';
import { BentoGrid, DSec, Lines } from '@/components/drugPage';
import { DrugMotion } from '@/components/DrugMotion';
import { Gradient } from '@/components/Gradient';
import { loadDrugs, loadSources, loadSurgicalProphylaxis } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Surgical antibiotic prophylaxis (India, NCDC–ICMR 2025)',
  description: 'Antibiotic prophylaxis before surgery by operation, from India’s national treatment guideline: drug, adult dose, timing, repeat dose and when to stop.',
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
          <p className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">India · NCDC–ICMR 2025</Gradient></p>
          <h1 className="mt-2 font-title text-[2.75rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[4.5rem]">Antibiotics before surgery</h1>
          <p className="mt-5 max-w-2xl font-serif text-[1.25rem] leading-[1.45] text-bench-ink/85">
            Which antibiotic to give before each operation, the adult dose, when to give it and when to stop, as the national guideline lists them.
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
        <ReferenceTabs active="/reference/surgical-prophylaxis" />
        <nav aria-label="Jump to specialty" className="mt-5 flex flex-wrap gap-2">
          {[...sp.groups.map((g) => [g.id, g.name]), ['ortho', 'Orthopaedics']].map(([id, name]) => (
            <a key={id} href={`#${id}`} className="label min-h-9 rounded-full border border-rule-strong px-3 py-2 !text-[0.75rem] text-ink-soft hover:border-red hover:text-red">{name}</a>
          ))}
        </nav>

        <BentoGrid className="mt-6">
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
