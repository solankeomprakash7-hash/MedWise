/* Ward mode: pick an empirical regimen at the bedside. Pure functions and schemas, shared by the page and tests.
   The clinical content lives in data/ward/doses.json and data/ward/pathways.json, never here. */
import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9-]+$/);

export const WardDoseSchema = z.object({
  id,
  /** The drug page this dose links to. Left out for antivirals and antifungals, which have no page. */
  drug: id.optional(),
  name: z.string(),
  dose: z.string(),
  /** Weight-based doses: mg per kg, rounded to `round` mg, capped at `max` mg. */
  per_kg: z.number().optional(),
  round: z.number().optional(),
  max: z.number().optional(),
  /** Kidney bands: used when min ≤ creatinine clearance < max. */
  renal: z.array(z.object({ min: z.number(), max: z.number(), dose: z.string() })).default([]),
  dialysis: z.string().optional(),
  note: z.string().optional(),
  source: id,
});
export type WardDose = z.infer<typeof WardDoseSchema>;

const When = z.object({
  allergy: z.enum(['none', 'any', 'severe', 'rash']).optional(),
  pregnant: z.boolean().optional(),
  esbl: z.boolean().optional(),
  mrsa: z.boolean().optional(),
  pseudomonas: z.boolean().optional(),
  cro: z.boolean().optional(),
  rickettsial: z.boolean().optional(),
  /** Matches when creatinine clearance is known and below this value, or on dialysis. */
  crcl_below: z.number().optional(),
});
export type WhenRule = z.infer<typeof When>;

const Item = z.object({ dose: id, or: id.optional() });

const Variant = z.object({
  when: When.default({}),
  regimen: z.array(Item).default([]),
  why: z.string().optional(),
  alt: z.string().optional(),
  /** No antibiotic: say why instead. */
  stop: z.string().optional(),
  /** No safe default: ask a senior. */
  discuss: z.string().optional(),
  duration: z.string().optional(),
});

const Plan = z.object({
  variants: z.array(Variant).min(1),
  addons: z.array(z.object({ when: When, regimen: z.array(Item).min(1), why: z.string() })).default([]),
  notes: z.array(z.object({ when: When.default({}), text: z.string() })).default([]),
  duration: z.string(),
  cultures: z.array(z.string()).default([]),
  review: z.string(),
  red_flags: z.array(z.string()).default([]),
});

export const WardPathwaySchema = z.object({
  last_reviewed: z.string().nullable().optional(),
  id,
  title: z.string(),
  short: z.string(),
  icon: z.enum(['lungs', 'wind', 'bed', 'droplet', 'abdomen', 'skin', 'brain', 'fever', 'shield', 'ear', 'eye', 'bone', 'mother', 'bite', 'tooth', 'line']),
  lesson: z.string(),
  level_question: z.string(),
  levels: z.array(z.object({ id, label: z.string(), hint: z.string() })).min(1),
  flags: z.array(z.enum(['esbl', 'mrsa', 'pseudomonas', 'cro', 'rickettsial'])).default([]),
  plans: z.record(z.string(), Plan),
  sources: z.array(id).min(1),
  reviewed: z.boolean(),
});
export type WardPathway = z.infer<typeof WardPathwaySchema>;

export type Flag = 'esbl' | 'mrsa' | 'pseudomonas' | 'cro' | 'rickettsial';
export const FLAG_TEXT: Record<Flag, { label: string; hint: string }> = {
  esbl: { label: 'ESBL risk', hint: 'ESBL grown before, or a hospital stay or antibiotics in the last 3 months' },
  mrsa: { label: 'MRSA risk', hint: 'Known MRSA, necrotising pneumonia after influenza, a suspected line infection, or injecting drug use' },
  pseudomonas: { label: 'Pseudomonas risk', hint: 'Pseudomonas grown before, structural lung disease such as bronchiectasis, or hospital care or antibiotics in the last 90 days' },
  cro: { label: 'Carbapenem-resistant risk', hint: 'A carbapenem in the last 3 months, or a carbapenem-resistant organism grown in the last 3 months' },
  rickettsial: { label: 'Scrub typhus area', hint: 'Lives in or came from an area endemic for scrub typhus or other rickettsial fever' },
};

export type Patient = {
  age?: number; weight?: number; creatinine?: number; female?: boolean; dialysis?: boolean;
  allergy: 'none' | 'rash' | 'severe'; pregnant: boolean; esbl: boolean; mrsa: boolean; pseudomonas: boolean; cro?: boolean; rickettsial?: boolean;
};

/** Cockcroft–Gault creatinine clearance in mL/min (creatinine in mg/dL). Undefined when an input is missing. */
export function crcl(p: Pick<Patient, 'age' | 'weight' | 'creatinine' | 'female'>): number | undefined {
  const { age, weight, creatinine, female } = p;
  if (!age || !weight || !creatinine || age < 18 || creatinine <= 0) return undefined;
  const v = ((140 - age) * weight) / (72 * creatinine) * (female ? 0.85 : 1);
  return Math.max(0, Math.round(v));
}

export function matches(w: WhenRule, p: Patient, clearance: number | undefined): boolean {
  if (w.allergy === 'none' && p.allergy !== 'none') return false;
  if (w.allergy === 'any' && p.allergy === 'none') return false;
  if (w.allergy === 'severe' && p.allergy !== 'severe') return false;
  if (w.allergy === 'rash' && p.allergy !== 'rash') return false;
  if (w.pregnant !== undefined && w.pregnant !== p.pregnant) return false;
  if (w.esbl !== undefined && w.esbl !== p.esbl) return false;
  if (w.mrsa !== undefined && w.mrsa !== p.mrsa) return false;
  if (w.pseudomonas !== undefined && w.pseudomonas !== p.pseudomonas) return false;
  if (w.cro !== undefined && w.cro !== !!p.cro) return false;
  if (w.rickettsial !== undefined && w.rickettsial !== !!p.rickettsial) return false;
  if (w.crcl_below !== undefined && !(p.dialysis || (clearance !== undefined && clearance < w.crcl_below))) return false;
  return true;
}

export type DoseLine = { name: string; dose: string; adjusted: boolean; note?: string; drug?: string };

/** The dose to write for this patient: kidney band or dialysis line, and mg worked out for weight-based doses. */
export function doseFor(d: WardDose, p: Patient, clearance: number | undefined): DoseLine {
  let text = d.dose;
  let adjusted = false;
  if (p.dialysis && d.dialysis) { text = d.dialysis; adjusted = true; }
  else if (clearance !== undefined) {
    const band = d.renal.find((b) => clearance >= b.min && clearance < b.max);
    if (band) { text = band.dose; adjusted = true; }
  }
  if (d.per_kg && p.weight) {
    let mg = d.per_kg * p.weight;
    if (d.round) mg = Math.round(mg / d.round) * d.round;
    if (d.max) mg = Math.min(mg, d.max);
    text = `${text} (= ${mg.toLocaleString('en-IN')} mg for ${p.weight} kg)`;
  }
  return { name: d.name, dose: text, adjusted, note: d.note, drug: d.drug };
}

export type WardResult = {
  stop?: string; discuss?: string; why?: string; alt?: string;
  lines: { main: DoseLine; or?: DoseLine }[];
  addons: { lines: { main: DoseLine; or?: DoseLine }[]; why: string }[];
  notes: string[]; duration: string; cultures: string[]; review: string; redFlags: string[];
  clearance?: number; kidneyUnknown: boolean;
};

export function recommend(pw: WardPathway, level: string, p: Patient, doses: Map<string, WardDose>): WardResult {
  const plan = pw.plans[level];
  if (!plan) throw new Error(`No plan for ${pw.id}/${level}`);
  const clearance = crcl(p);
  const v = plan.variants.find((x) => matches(x.when, p, clearance)) ?? plan.variants[plan.variants.length - 1];
  const line = (it: { dose: string; or?: string }) => {
    const get = (k: string) => { const d = doses.get(k); if (!d) throw new Error(`Unknown ward dose "${k}"`); return doseFor(d, p, clearance); };
    return { main: get(it.dose), or: it.or ? get(it.or) : undefined };
  };
  const blocked = !!(v.stop || v.discuss);
  return {
    stop: v.stop, discuss: v.discuss, why: v.why, alt: v.alt,
    lines: v.regimen.map(line),
    addons: blocked ? [] : plan.addons.filter((a) => matches(a.when, p, clearance)).map((a) => ({ lines: a.regimen.map(line), why: a.why })),
    notes: plan.notes.filter((n) => matches(n.when, p, clearance)).map((n) => n.text),
    duration: v.duration ?? plan.duration,
    cultures: plan.cultures, review: plan.review, redFlags: plan.red_flags,
    clearance, kidneyUnknown: clearance === undefined && !p.dialysis,
  };
}

/** Plain-text order to copy into notes. */
export function orderText(pw: WardPathway, levelLabel: string, r: WardResult, reviewDate: string): string {
  if (r.stop) return `${pw.title} (${levelLabel}): no antibiotic. ${r.stop}`;
  const fmt = (l: { main: DoseLine; or?: DoseLine }) => `${l.main.name} ${l.main.dose}${l.or ? ` OR ${l.or.name} ${l.or.dose}` : ''}`;
  const parts = [...r.lines.map(fmt), ...r.addons.flatMap((a) => a.lines.map(fmt))];
  return [
    `${pw.title} (${levelLabel}). Empirical:`,
    ...parts.map((x) => `- ${x}`),
    `Duration: ${r.duration}.`,
    r.cultures.length ? `Before the first dose: ${r.cultures.join('; ')}.` : '',
    `Review on ${reviewDate}: ${r.review}.`,
  ].filter(Boolean).join('\n');
}
