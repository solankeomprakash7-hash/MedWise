/* Builds every card on the Specialties page from the cited data files. Server only. */
import { loadAllDrugs, loadObstetrics, loadPaediatric, loadSources, loadSurgeryGuide, loadSurgeryWhy, loadSurgicalProphylaxis } from './content';
import type { SpecItem } from '@/components/finder/SpecialtyFinder';

// Search words only: the abbreviations people type on the ward.
const ALIAS: [RegExp, string][] = [
  [/caesarean/i, 'LSCS C-section cesarean CS'], [/cholecyst/i, 'lap chole gallbladder'], [/hernia/i, 'hernioplasty mesh'],
  [/joint replacement/i, 'TKR THR arthroplasty knee hip'], [/hip fracture/i, 'DHS PFN ORIF fixation fracture'], [/spine/i, 'spinal laminectomy'],
  [/hysterectomy/i, 'TAH VH TLH'], [/uterine evacuation/i, 'D&C MTP abortion miscarriage'], [/appendic|appendectomy/i, 'appendix appendectomy'],
  [/colorectal|colon/i, 'bowel colectomy'], [/cataract/i, 'phaco SICS IOL'], [/vitreous/i, 'retina vitrectomy'], [/dacryo/i, 'DCR'],
  [/sinus/i, 'FESS'], [/ear/i, 'tympanoplasty mastoid'], [/head and neck/i, 'thyroid parotid'], [/urinary|urolog/i, 'TURP cystoscopy'],
  [/possible serious bacterial/i, 'PSBI neonatal sepsis'], [/sepsis in children/i, 'septicaemia'], [/pneumonia/i, 'CAP chest infection'],
  [/otitis/i, 'AOM ear'], [/pharyngitis/i, 'sore throat tonsillitis'], [/uti|cystitis/i, 'urine urinary'], [/enteric/i, 'typhoid'],
  [/diarrhoea|dysentery/i, 'dysentery shigella bloody diarrhoea'], [/pertussis/i, 'whooping cough'], [/urinary tract/i, 'UTI urine pyelonephritis'],
  [/rickettsial/i, 'scrub typhus doxycycline eschar'], [/leptospir/i, 'lepto weil'], [/meningitis/i, 'CNS brain fever neck stiffness'], [/sinusitis/i, 'sinus'],
  [/scalded skin/i, 'SSSS staph skin blister'], [/neonatal sepsis/i, 'PSBI newborn sepsis'],
  [/varicella/i, 'chickenpox VZV'], [/influenza/i, 'flu H1N1 tamiflu'], [/tinea/i, 'ringworm fungal skin scalp nail'], [/worm/i, 'deworming ascaris helminth'], [/malaria/i, 'vivax falciparum artesunate'], [/rabies/i, 'dog bite animal bite'], [/thrush/i, 'candida oral'], [/ophthalmia/i, 'sticky eye conjunctivitis newborn'], [/rheumatic/i, 'RHD penicillin prophylaxis'], [/neutropenia/i, 'FN cancer chemotherapy'], [/encephalitis/i, 'AES'], [/epiglottitis/i, 'stridor'], [/streptococcus|gbs/i, 'GBS group B strep labour intrapartum'],
];
const alias = (t: string) => ALIAS.filter(([r]) => r.test(t)).map(([, a]) => a).join(' ');
const SURG: Record<string, [string, string]> = {
  general: ['Surgery', 'General & GI'], obgy: ['Obs & Gynae', 'Operations'], cardio: ['Surgery', 'Cardiothoracic'], neuro: ['Surgery', 'Neuro'],
  uro: ['Surgery', 'Urology'], transplant: ['Surgery', 'Transplant'], 'sp-general': ['Surgery', 'General & GI'], 'sp-obs': ['Obs & Gynae', 'Operations'],
  'sp-gyn': ['Obs & Gynae', 'Operations'], 'sp-ortho': ['Surgery', 'Orthopaedics'], 'sp-ent': ['Surgery', 'ENT'], 'sp-eye': ['Surgery', 'Eye'],
  'sp-cardio': ['Surgery', 'Cardiothoracic'], 'sp-neuro': ['Surgery', 'Neuro'], 'sp-uro': ['Surgery', 'Urology'], 'sp-plastic': ['Surgery', 'Plastic & breast'], 'sp-transplant': ['Surgery', 'Transplant'], 'sp-trauma': ['Surgery', 'Trauma'], 'sp-endo': ['Surgery', 'GI endoscopy'], 'sp-burns': ['Surgery', 'Burns'],
};

export function specialtyItems(): SpecItem[] {
  const wy = loadSurgeryWhy();
  const gs = loadSurgeryGuide().sources;
  const whyOf = (group: string) => { const w = wy.groups[group]; return w ? { organisms: w.organisms, why: w.why, srcName: gs[w.src].short, srcUrl: gs[w.src].url } : undefined; };
  const sp = loadSurgicalProphylaxis();
  const ncdcUrl = loadSources().find((s) => s.id === sp.source)?.url ?? 'https://ncdc.mohfw.gov.in/uploads/pdf/amr17.pdf';
  const drugs = loadAllDrugs();
  const names = new Map(drugs.map((d) => [d.id, d.name]));
  const links = (text: string) => drugs.filter((d) => new RegExp(`\\b${d.name.replace(/[^a-z]/gi, '.')}\\b`, 'i').test(text)).map((d) => [d.id, d.name] as [string, string]);
  const paed = loadPaediatric();
  const obs = loadObstetrics();
  return [
    ...sp.groups.flatMap((g) => g.rows.map((r, i): SpecItem => ({
      kind: 'op', key: `${g.id}-${i}`, section: SURG[g.id][0], group: SURG[g.id][1], title: r.op, text: `${r.drug} ${r.bugs ?? ''} ${alias(r.op)} ${g.name}`,
      give: true, india: true, regimen: [r.drug, r.dose].filter(Boolean).join(' · '), covers: r.bugs, note: r.note,
      timing: 'Within 60 min before incision (guideline rule)', redose: 'If surgery lasts over 4 hours', stop: 'At wound closure for most operations',
      source: 'NCDC–ICMR 2025, ch. 10.7', url: ncdcUrl, drugLinks: links(r.drug), why: whyOf(SURG[g.id][1]),
    }))),
    ...sp.specialties.flatMap((g) => g.rows.map((r, i): SpecItem => ({
      kind: 'op', key: `${g.id}-${i}`, section: SURG[g.id][0], group: SURG[g.id][1], title: r.op, text: `${r.regimen} ${alias(r.op)}`,
      give: r.give, india: false, regimen: r.regimen, allergy: r.allergy, timing: r.timing, redose: r.redose, stop: r.duration,
      note: r.note, source: r.source, url: r.url, drugLinks: links(r.regimen), why: whyOf(SURG[g.id][1]),
    }))),
    ...obs.gbs.map((x, i): SpecItem => ({ kind: 'obs-note', key: `gbs${i}`, section: 'Obs & Gynae', group: 'Labour: GBS', title: `GBS: ${x.topic}`, text: `${x.text} ${alias('gbs')}`, body: x.text, source: x.source, url: x.url })),
    ...obs.infections.map((x, i): SpecItem => ({ kind: 'obs-inf', key: `oi${i}`, section: 'Obs & Gynae', group: 'Infections in pregnancy', title: x.condition, text: `${x.regimen} ${x.note ?? ''} pregnancy pregnant ${alias(x.condition)}`, regimen: x.regimen, duration: x.duration, note: x.note, source: x.source, url: x.url })),
    ...obs.drugs.map((x, i): SpecItem => ({ kind: 'obs-drug', key: `od${i}`, section: 'Obs & Gynae', group: 'Pregnancy & breastfeeding', title: x.drug, text: `${x.pregnancy} ${x.lactation} pregnancy lactation breastfeeding`, pregnancy: x.pregnancy, lactation: x.lactation, drugId: x.id && names.has(x.id) ? x.id : undefined, source: x.source, url: x.url })),
    ...paed.regimens.map((r, i): SpecItem => ({ kind: 'paed-reg', key: `pr${i}`, section: 'Paediatrics', group: r.neonate ? 'Neonates' : 'Children', title: r.condition, text: `${r.chapter} ${r.rows.map((x) => `${x.drug} ${x.setting}`).join(' ')} ${alias(`${r.chapter} ${r.condition}`)} child paediatric IAP`, rows: r.rows.map((x) => ({ ...x, drugLinks: x.drugIds.filter((d) => names.has(d)).map((d) => [d, names.get(d)!] as [string, string]) })), source: r.source, url: r.url })),
    ...paed.conditions.map((c, i): SpecItem => ({ kind: 'paed-cond', key: `pc${i}`, section: 'Paediatrics', group: c.neonate ? 'Neonates' : 'Children', title: c.condition, text: `${c.regimen} ${alias(c.condition)} child paediatric`, regimen: c.regimen, duration: c.duration, source: c.source, url: c.url })),
    ...paed.drugs.map((d, i): SpecItem => ({ kind: 'paed-drug', key: `pd${i}`, section: 'Paediatrics', group: 'Dose by drug', title: names.get(d.drug) ?? d.drug, text: `${d.drug} child paediatric dose mg kg`, child: d.child, neonate: d.neonate, max: d.max, drugId: names.has(d.drug) ? d.drug : undefined, calc: d.calc, source: d.source, url: d.url })),
  ];
}
