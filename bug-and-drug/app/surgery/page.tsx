import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui';
import { Gradient } from '@/components/Gradient';
import { SpecialtyFinder } from '@/components/finder/SpecialtyFinder';
import { specialtyItems } from '@/lib/specialties';
import { loadAmrtg, loadSurgeryGuide, loadSurgeryInfections, loadSurgeryWhy, loadSurgicalProphylaxis } from '@/lib/content';

type G = ReturnType<typeof loadSurgeryGuide>;
const Src = ({ g, id }: { g: G; id?: string }) => (id && g.sources[id] ? <a href={g.sources[id].url} target="_blank" rel="noopener noreferrer" className="label ml-1 whitespace-nowrap !text-[0.625rem] text-muted underline decoration-rule-strong underline-offset-2 hover:text-red">{g.sources[id].short}</a> : null);
const Fold = ({ id, title, open, children }: { id: string; title: string; open?: boolean; children: React.ReactNode }) => (
  <details id={id} open={open} className="mt-4 scroll-mt-20 rounded-[14px] border border-rule bg-cream-raised p-5">
    <summary className="min-h-11 cursor-pointer font-title text-[1.1875rem] font-extrabold leading-snug">{title}</summary>
    <div className="mt-3">{children}</div>
  </details>
);
const Pairs = ({ g, rows, a, b }: { g: G; rows: { src: string; [k: string]: string }[]; a: string; b: string }) => (
  <ul className="divide-y divide-rule">{rows.map((r) => <li key={r[a]} className="py-2.5"><p className="font-semibold">{r[a]}</p><p className="text-[0.9375rem] leading-snug text-ink-soft">{r[b]}<Src g={g} id={r.src} /></p></li>)}</ul>
);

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
  const g = loadSurgeryGuide();
  const w = loadSurgeryWhy();
  const inf = loadSurgeryInfections();
  const amrtg = loadAmrtg().filter((e) => e.population === 'adult');
  const tidy = (t: string) => t.replace(/\s+/g, ' ').trim();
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
      <Container className="pt-5">
        <aside aria-label="Clinical decision support disclaimer" className="rounded-[12px] border border-rule-strong bg-paper p-3.5 text-[0.9375rem] leading-snug">
          <p className="font-semibold">For clinical decision support only</p>
          <p className="mt-1 text-ink-soft">Everything on this page is a summary of published guideline recommendations. It is not an order or a prescription. Guidelines differ and may be out of date, and every patient is different. The final decision on whether to give an antibiotic, which one, the dose and the duration rests with the treating clinician’s judgement, your hospital policy and your local antibiogram.</p>
        </aside>
      </Container>
      <Container className="pb-16 pt-5">
        <SpecialtyFinder items={items} />

        <section aria-labelledby="flow" className="mt-6 rounded-[14px] border border-rule bg-cream-raised p-5">
          <h2 id="flow" className="font-title text-[1.25rem] font-extrabold">The whole pathway in four steps</h2>
          <ol className="mt-3 space-y-2.5">{w.flow.map((f, i) => <li key={f.step} className="flex gap-3"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-marker text-[0.8125rem] font-bold text-cream">{i + 1}</span><p className="text-[0.9375rem] leading-snug"><strong>{f.step}.</strong> {f.do}</p></li>)}</ol>
        </section>

        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
          {[['need', 'Need an antibiotic?'], ['none', 'No antibiotic'], ['dose', 'Doses'], ['long', 'How long'], ['esc', 'Escalate / de-escalate'], ['ssi', 'Treating an SSI'], ['compare', 'Indian guidelines compared'], ['wise', 'Avoid these mistakes'], ['treat', 'Treating an infection']].map(([id, t]) => <a key={id} href={`#${id}`} className="label inline-flex min-h-11 items-center rounded-full border border-rule-strong px-3.5 !text-[0.75rem] hover:border-red hover:text-red">{t}</a>)}
        </nav>

        <Fold id="need" title="1. Does this operation need an antibiotic? Start with the wound class" open>
          <ul className="space-y-3">
            {g.woundSteps.map((w) => (
              <li key={w.class} className="rounded-[12px] border border-rule p-3.5">
                <p className="flex flex-wrap items-center gap-2"><span className="font-semibold">{w.class}</span><span className="label text-muted !text-[0.6875rem]">infection risk {w.risk}</span><span className={`label rounded-full px-2 py-0.5 !text-[0.625rem] ${w.action.startsWith('No') ? 'bg-gold-wash text-gold-ink' : 'bg-green-wash text-green'}`}>{w.action}</span></p>
                <p className="mt-1 text-[0.9375rem] text-ink-soft">{w.example}</p>
                <p className="mt-1 text-[0.9375rem]">{w.detail}<Src g={g} id={w.src} /></p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.875rem] text-muted">Wound class definitions: {sp.wounds.map((w) => `${w.class}: ${w.criteria}`).join(' ')}</p>
        </Fold>

        <Fold id="none" title="2. When there is no role for prophylaxis">
          <ul className="list-disc space-y-1.5 pl-5 text-[0.9375rem]">{g.noAntibiotic.map((x) => <li key={x.op}>{x.op}<Src g={g} id={x.src} /></li>)}</ul>
          <h3 className="mt-4 font-semibold">What prevents infection instead</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[0.9375rem] text-ink-soft">{g.nonAntibiotic.map((x) => <li key={x}>{x}</li>)}</ul>
        </Fold>

        <Fold id="dose" title="3. Doses, timing and re-dosing">
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] border-collapse text-left text-[0.875rem]">
            <thead><tr className="border-b border-rule-strong text-muted">{['Drug', 'Adult dose', 'Child', 'Half-life (h)', 'Re-dose after'].map((h) => <th key={h} className="label py-2 pr-3 !text-[0.6875rem]">{h}</th>)}</tr></thead>
            <tbody>{g.doses.map((d) => <tr key={d.drug} className="border-b border-rule align-top"><td className="py-2 pr-3 font-semibold">{d.drug}</td><td className="py-2 pr-3">{d.adult}</td><td className="py-2 pr-3">{d.child}</td><td className="py-2 pr-3">{d.t12}</td><td className="py-2">{d.redose}</td></tr>)}</tbody>
          </table></div>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-[0.875rem] text-ink-soft">{g.doseNotes.map((n) => <li key={n}>{n}</li>)}</ul>
          <p className="mt-2 text-[0.8125rem] text-muted">Dose table: ASHP/IDSA/SIS/SHEA 2013, Table 1 (Indian ranges from NCDC–ICMR 2025 where they differ).</p>
        </Fold>

        <Fold id="long" title="4. For how long? When to stop"><div className="divide-y divide-rule">{g.duration.map((x) => <div key={x.q} className="py-2.5"><p className="font-semibold">{x.q}</p><p className="text-[0.9375rem] text-ink-soft">{x.a}<Src g={g} id={x.src} /></p></div>)}</div></Fold>

        <Fold id="esc" title="5. When to escalate, when to de-escalate">
          <h3 className="font-semibold">Escalate or change the drug</h3>
          <Pairs g={g} rows={g.escalate.map((x) => ({ ...x, a: x.when, b: x.do }))} a="a" b="b" />
          <h3 className="mt-4 font-semibold">De-escalate or stop</h3>
          <Pairs g={g} rows={g.deescalate.map((x) => ({ ...x, a: x.when, b: x.do }))} a="a" b="b" />
        </Fold>

        <Fold id="ssi" title="6. After surgery: treating a surgical site infection">
          <p className="text-[0.9375rem] text-ink-soft">{g.ssi.intro}</p>
          <ol className="mt-3 space-y-2.5">{g.ssi.steps.map((s, i) => <li key={s.t} className="flex gap-3"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-marker text-[0.8125rem] font-bold text-cream">{i + 1}</span><p className="text-[0.9375rem] leading-snug"><strong>{s.t}.</strong> {s.d}<Src g={g} id={s.src} /></p></li>)}</ol>
          <p className="mt-3 text-[0.875rem]"><Link href="/ward" className="font-semibold underline">Open Ward mode</Link> for peritonitis, sepsis and other syndromes.</p>
        </Fold>

        <Fold id="compare" title="7. The Indian guidelines compared (they disagree)">
          <p className="text-[0.9375rem] text-ink-soft">{g.indiaCompare.intro}</p>
          <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[680px] border-collapse text-left text-[0.8125rem]">
            <thead><tr className="border-b border-rule-strong text-muted">{['Operation', 'NCDC–ICMR 2025', 'ICMR 2019', 'NCDC 2016'].map((h) => <th key={h} className="label py-2 pr-3 !text-[0.6875rem]">{h}</th>)}</tr></thead>
            <tbody>{g.indiaCompare.rows.map((r) => <tr key={r.op} className="border-b border-rule align-top"><td className="py-2 pr-3 font-semibold">{r.op}</td><td className="py-2 pr-3">{r.y25}</td><td className="py-2 pr-3">{r.y19}</td><td className="py-2">{r.y16}</td></tr>)}</tbody>
          </table></div>
        </Fold>

        <Fold id="wise" title="8. Wise prescribing: mistakes to avoid, and the rationale">
          <p className="text-[0.9375rem] text-ink-soft">{w.stewardship}</p>
          <Pairs g={g} rows={w.traps.map((t) => ({ ...t, a: t.trap, b: t.why }))} a="a" b="b" />
          <h3 className="mt-4 font-semibold">Before the knife: a seven-question time-out</h3>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-[0.9375rem]">{w.timeout.map((q) => <li key={q}>{q}</li>)}</ol>
        </Fold>

        <Fold id="treat" title="9. Treating an infection that is already there (escalate, de-escalate, stop)">
          <p className="text-[0.9375rem] text-ink-soft">{inf.intro}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.9375rem]">{inf.rules.map((r) => <li key={r}>{r}</li>)}</ul>
          <ul className="mt-4 space-y-3">
            {inf.items.map((x) => (
              <li key={x.id} className="rounded-[12px] border border-rule p-3.5">
                <p className="flex flex-wrap items-center gap-2"><span className="font-semibold">{x.title}</span><span className="label text-muted !text-[0.625rem]">{x.src ?? `ICMR 2025 ${x.icmr}`}</span></p>
                <dl className="mt-2 space-y-1.5 text-[0.9375rem] leading-snug">
                  {x.icmr.split(', ').map((id) => amrtg.find((e) => e.id === id)).filter((e) => e && tidy(e.first_line_raw)).map((e) => (
                    <div key={e!.id} className="rounded-[10px] bg-paper p-2.5">
                      <dt className="text-[0.8125rem] font-semibold text-muted">{tidy(e!.type_of_infection)}</dt>
                      <dd><strong>First line:</strong> {tidy(e!.first_line_raw)}</dd>
                      {tidy(e!.alternative_raw) && <dd className="mt-1 text-ink-soft"><strong className="text-ink">Alternative:</strong> {tidy(e!.alternative_raw)}</dd>}
                    </div>
                  ))}
                  {([['How long', x.days], ['Escalate', x.escalate], ['De-escalate or stop', x.stop]] as const).map(([k, v]) => <div key={k}><dt className="inline font-semibold">{k}: </dt><dd className="inline text-ink-soft">{v}</dd></div>)}
                </dl>
                {x.ward && <Link href={`/ward?s=${x.ward}`} className="label mt-2 inline-flex min-h-11 items-center !text-[0.75rem] underline decoration-rule-strong underline-offset-2 hover:text-red">Allergy and kidney checks in Ward mode →</Link>}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.875rem] text-muted">Doses are reproduced as ICMR AMRTG 2025 prints them; the joint infection card is from IDSA 2013. {inf.gaps}</p>
        </Fold>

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
        </details>

        <p className="mt-6 text-[0.875rem] text-muted">For education and clinical decision support only. These are guideline recommendations; the final decision rests with the treating clinician’s judgement. Follow your local antibiogram, hospital policy and treating consultant. <Link href="/specialties" className="underline">Paediatric doses</Link></p>
      </Container>
    </>
  );
}
