import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui';
import { Gradient } from '@/components/Gradient';
import { SpecialtyFinder } from '@/components/finder/SpecialtyFinder';
import { specialtyItems } from '@/lib/specialties';
import { loadSurgicalProphylaxis } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Surgical prophylaxis: which antibiotic before which operation (India)',
  description: 'Type an operation: give an antibiotic or not, which drug and dose, when, when to re-dose, when to stop. NCDC–ICMR 2025 first, international guidelines where India is silent.',
};

// Which guideline to follow, India first. Each line was read on its source page (22 Dec 2026).
const ORDER: { n: string; what: string; why: string; url: string }[] = [
  { n: 'NCDC–ICMR National Treatment Guidelines 2025 (v2.0), chapter 10.7', what: 'Follow first.', why: 'The current national source: when to give, drug and adult dose by operation, timing, re-dosing, stopping at closure.', url: 'https://amrtg.icmr.org.in/section-info/10/7' },
  { n: 'Your hospital policy and antibiogram', what: 'Overrides the list when it exists.', why: 'Both Indian guidelines say the choice should follow the local antibiogram (e.g. MRSA rate, ESBL rate).', url: 'https://clinicalestablishments.mohfw.gov.in/sites/default/files/standard-treatment-guidelines/86111.pdf' },
  { n: 'ASHP / IDSA / SIS / SHEA 2013', what: 'Where India has no row.', why: 'The most detailed operation-by-operation table. An update is listed as “in development”, so these rows are the 2013 text.', url: 'https://www.idsociety.org/practice-guideline/antimicrobial-prophylaxis-in-surgery/' },
  { n: 'WHO Global Guidelines for the Prevention of SSI (2018)', what: 'Principles.', why: 'Give before incision, do not continue after the operation ends, and the non-antibiotic measures that cut infection.', url: 'https://www.who.int/publications/i/item/9789241550475' },
  { n: 'Older Indian documents (ICMR 2017/2019, NCDC 2016)', what: 'Superseded, for reference.', why: 'The 2016 NCDC book allows up to 48 h after cardiothoracic surgery; the 2025 guideline says the best duration there is unknown. Where they differ, 2025 wins.', url: 'https://clinicalestablishments.mohfw.gov.in/sites/default/files/standard-treatment-guidelines/86111.pdf' },
];

export default function SurgeryPage() {
  const sp = loadSurgicalProphylaxis();
  const items = specialtyItems().filter((it) => it.section === 'Surgery' || (it.section === 'Obs & Gynae' && it.group === 'Operations'));
  return (
    <>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-7 sm:py-10">
          <p className="label !text-[0.8125rem]"><Gradient on="bench">Before surgery · NCDC–ICMR 2025 first</Gradient></p>
          <h1 className="mt-2 font-title text-[2.25rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[3.5rem]">Surgical prophylaxis</h1>
          <p className="mt-3 max-w-2xl font-serif text-[1.125rem] leading-[1.45] text-bench-ink/85">
            Type an operation. Each card says give or no antibiotic, which drug, when, when to re-dose and when to stop. Indian guideline rows come first.
          </p>
        </Container>
      </section>
      <Container className="pb-16 pt-5">
        <SpecialtyFinder items={items} />

        <section aria-labelledby="india" className="mt-10 rounded-[14px] border border-rule bg-cream-raised p-5">
          <h2 id="india" className="font-title text-[1.375rem] font-extrabold">Which guideline to follow in India</h2>
          <ol className="mt-3 space-y-3">
            {ORDER.map((o, i) => (
              <li key={o.n} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-marker text-[0.8125rem] font-bold text-cream">{i + 1}</span>
                <p className="text-[0.9375rem] leading-snug"><a href={o.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-rule-strong underline-offset-2 hover:text-red">{o.n}</a> <span className="font-semibold text-red-deep">{o.what}</span> <span className="text-ink-soft">{o.why}</span></p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[0.875rem] text-muted">{sp.ortho}</p>
        </section>

        <details className="mt-6 rounded-[14px] border border-rule bg-cream-raised p-5">
          <summary className="min-h-11 cursor-pointer font-title text-[1.125rem] font-extrabold">Rules that apply to every operation</summary>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.9375rem] text-ink-soft">{sp.principles.map((p) => <li key={p}>{p}</li>)}</ul>
          <h3 className="mt-5 font-semibold">Wound classes</h3>
          <dl className="mt-2 space-y-2 text-[0.9375rem]">{sp.wounds.map((w) => <div key={w.class}><dt className="font-semibold">{w.class} <span className="font-normal text-muted">· infection risk {w.risk}</span></dt><dd className="text-ink-soft">{w.criteria}</dd></div>)}</dl>
        </details>

        <p className="mt-6 text-[0.875rem] text-muted">For education only. Follow your local antibiogram, hospital policy and treating consultant. <Link href="/specialties" className="underline">Paediatric doses</Link></p>
      </Container>
    </>
  );
}
