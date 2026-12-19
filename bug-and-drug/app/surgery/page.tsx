import type { Metadata } from 'next';
import Link from 'next/link';
import { ReferenceTabs, SourceList } from '@/components/reference';
import { Container } from '@/components/ui';
import { Gradient } from '@/components/Gradient';
import { SurgeryFinder, type SurgeryItem } from '@/components/finder/SurgeryFinder';
import { loadDrugs, loadSources, loadSurgicalProphylaxis } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Surgical antibiotic prophylaxis: search by operation',
  description: 'Type an operation and see the antibiotic, dose, timing, re-dosing, when to stop and when none is needed, for general surgery, obstetrics, gynaecology, orthopaedics, ENT, eye and more.',
};

// Search words only: the abbreviations people type on the ward.
const ALIAS: [RegExp, string][] = [
  [/caesarean/i, 'LSCS C-section cesarean CS'], [/cholecyst/i, 'lap chole gallbladder'], [/hernia/i, 'hernioplasty mesh'],
  [/joint replacement/i, 'TKR THR arthroplasty knee hip'], [/hip fracture/i, 'DHS PFN ORIF fixation fracture'], [/spine/i, 'spinal laminectomy'],
  [/hysterectomy/i, 'TAH VH TLH'], [/uterine evacuation/i, 'D&C MTP abortion miscarriage'], [/appendic|appendectomy/i, 'appendix appendectomy'],
  [/colorectal|colon/i, 'bowel colectomy'], [/cataract/i, 'phaco SICS IOL'], [/vitreous/i, 'retina vitrectomy'], [/dacryo/i, 'DCR'],
  [/sinus/i, 'FESS'], [/ear/i, 'tympanoplasty mastoid'], [/head and neck/i, 'thyroid parotid'], [/urinary|urolog/i, 'TURP cystoscopy'],
];
const GROUP: Record<string, string> = {
  general: 'General & GI', obgy: 'Obs & Gynae', cardio: 'Cardiothoracic', neuro: 'Neuro', uro: 'Urology', transplant: 'Transplant',
  'sp-general': 'General & GI', 'sp-obs': 'Obs & Gynae', 'sp-gyn': 'Obs & Gynae', 'sp-ortho': 'Orthopaedics', 'sp-ent': 'ENT', 'sp-eye': 'Eye',
};

export default function SurgeryPage() {
  const sp = loadSurgicalProphylaxis();
  const ncdc = loadSources().filter((s) => s.id === sp.source);
  const drugs = loadDrugs();
  const links = (text: string) => drugs.filter((d) => new RegExp(`\\b${d.name.replace(/[^a-z]/gi, '.')}\\b`, 'i').test(text)).map((d) => [d.id, d.name] as [string, string]);
  const alias = (t: string) => ALIAS.filter(([r]) => r.test(t)).map(([, a]) => a).join(' ');

  const items: SurgeryItem[] = [
    ...sp.groups.flatMap((g) => g.rows.map((r, i): SurgeryItem => ({
      key: `${g.id}-${i}`, group: GROUP[g.id], title: r.op, text: `${r.drug} ${r.bugs ?? ''} ${alias(r.op)} ${g.name}`, give: true, india: true,
      regimen: [r.drug, r.dose].filter(Boolean).join(' · '), covers: r.bugs, note: r.note,
      timing: 'Within 60 min before incision (guideline rule)', redose: 'If surgery lasts over 4 hours', stop: 'At wound closure for most operations',
      source: 'NCDC–ICMR 2025, ch. 10.7', url: ncdc[0]?.url ?? 'https://ncdc.mohfw.gov.in/uploads/pdf/amr17.pdf', drugLinks: links(r.drug),
    }))),
    ...sp.specialties.flatMap((g) => g.rows.map((r, i): SurgeryItem => ({
      key: `${g.id}-${i}`, group: GROUP[g.id], title: r.op, text: `${r.regimen} ${alias(r.op)}`, give: r.give, india: false,
      regimen: r.regimen, allergy: r.allergy, timing: r.timing, redose: r.redose, stop: r.duration, source: r.source, url: r.url, drugLinks: links(r.regimen),
    }))),
  ];

  return (
    <>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-7 sm:py-10">
          <p className="label !text-[0.8125rem]"><Gradient on="bench">For surgeons · stewardship</Gradient></p>
          <h1 className="mt-2 font-title text-[2.25rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[3.5rem]">Antibiotics for surgery</h1>
          <p className="mt-3 max-w-2xl font-serif text-[1.125rem] leading-[1.45] text-bench-ink/85">
            Type the operation. You get the drug, dose, timing, re-dose and when to stop. <strong className="text-bench-ink">Most operations need one dose only.</strong>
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
        <SurgeryFinder items={items} />

        <details className="mt-10 rounded-[14px] border border-rule bg-cream-raised p-5">
          <summary className="cursor-pointer font-title text-[1.25rem] font-extrabold">Rules for every operation</summary>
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
          <p className="mt-2 text-[0.9375rem] text-ink-soft">Cards marked International name their own guideline (ACOG, ASHP/IDSA/SIS/SHEA, ESCRS and others). Also see <Link href="/reference/paediatrics" className="underline">children’s doses</Link>.</p>
        </details>
        <div className="mt-8"><ReferenceTabs active="/surgery" /></div>
      </Container>
    </>
  );
}
