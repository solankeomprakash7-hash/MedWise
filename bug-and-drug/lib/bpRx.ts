import { z } from 'zod';

/** BP Rx: blood pressure, age and conditions in; one prescription out. Doses and wording live in data/bp-rx/bp-rx.json. */
const text = z.string().min(1);
export const CLASSES = { arb: 'ARB', acei: 'ACE inhibitor', ccb: 'Calcium channel blocker', thz: 'Thiazide-type diuretic', bb: 'Beta-blocker', mra: 'Potassium-sparing', ndhp: 'Verapamil and diltiazem', central: 'Central', alpha: 'Alpha-blocker' } as const;
export type Cls = keyof typeof CLASSES;
const cls = z.enum(Object.keys(CLASSES) as [Cls, ...Cls[]]);
/** `mg` is missing for the few drugs whose dose is left to the label. */
const line = z.object({ id: text, mg: z.number().positive().optional() });
export const LABS = ['k', 'na', 'egfr', 'pulse', 'crBefore', 'crNow'] as const;
export type Lab = (typeof LABS)[number];
export const PatientSchema = z.object({
  sys: z.number(), dia: z.number(), age: z.enum(['under65', '65to79', '80plus']), flags: z.array(z.string()),
  now: z.array(line), labs: z.partialRecord(z.enum(LABS), z.number()), also: z.array(z.string()),
});
export type Start = z.infer<typeof PatientSchema>;
export type Line = z.infer<typeof line>;

export const BpRxSchema = z.object({
  reviewed: z.boolean(),
  sources: z.record(z.string(), z.object({ short: text, url: z.string().url() })),
  drugs: z.record(z.string(), z.object({ name: text, cls, steps: z.array(z.number().positive()), start: z.number().optional(), low: z.number().optional(), full: z.number().optional(), how: text, pick: text })),
  why: z.record(z.string(), text),
  avoid: z.record(z.string(), text),
  also: z.array(z.object({ id: text, label: text })),
  tell: z.record(cls, text),
  cases: z.array(PatientSchema.extend({ label: text })),
});
export type BpRxData = z.infer<typeof BpRxSchema>;

export type Age = 'under65' | '65to79' | '80plus';
export const FLAGS = [
  { id: 'dm', label: 'Diabetes' },
  { id: 'ckd', label: 'Kidney' },
  { id: 'hf', label: 'Heart failure' },
  { id: 'angina', label: 'Angina' },
  { id: 'mi', label: 'Past MI' },
  { id: 'af', label: 'AF' },
  { id: 'stroke', label: 'Past stroke' },
  { id: 'gout', label: 'Gout' },
  { id: 'asthma', label: 'Asthma' },
  { id: 'cough', label: 'ACEi cough' },
  { id: 'swelling', label: 'Ankle swelling' },
  { id: 'noRaas', label: 'ACEi/ARB unsafe' },
  { id: 'frail', label: 'Frail, dizzy' },
  { id: 'pregnant', label: 'Pregnant' },
  { id: 'planning', label: 'Planning pregnancy' },
] as const;
export type Flag = (typeof FLAGS)[number]['id'];
export type Taking = 0 | 1 | 2 | 3;
export type Input = { sys: number; dia: number; age: Age; flags: Flag[]; taking: Taking; danger?: boolean };

export type Plan = {
  tone: 'refer' | 'ask' | 'write' | 'hold' | 'good';
  title: string;
  note?: string;
  drugs: { id: string; dose: 'start' | 'low' | 'full' }[];
  /** Every drug that suits, best first. Used to fill a prescription. */
  order?: string[];
  /** The drug to add if those above are already at full dose. */
  add?: string;
  /** 'or' = choose one of the drugs; 'and' = give them together. */
  join: 'and' | 'or';
  why?: string;
  avoid: string[];
  checks: string[];
  next?: string;
  target: string;
};

export const validBp = (sys: number, dia: number) => sys >= 60 && sys <= 300 && dia >= 30 && dia <= 200 && sys > dia;

export function planBp({ sys, dia, age, flags, taking, danger }: Input): Plan {
  const has = (f: Flag) => flags.includes(f);
  const pregnancy = has('pregnant') || has('planning');
  const cvd = has('angina') || has('mi') || has('hf') || has('stroke');
  const cardiac = has('angina') || has('mi') || has('af');
  const highRisk = has('dm') || has('ckd') || cvd;
  const old = age === '80plus';
  const gentle = old || has('frail');
  const target = pregnancy ? 'Below 140/90'
    : gentle ? 'Systolic 130–150, by standing BP'
    : highRisk && age === 'under65' ? '120–129/70–79'
    : 'Below 130/80';
  const base = { drugs: [], join: 'and' as const, avoid: [], checks: [], target };

  // 1. Emergencies come before everything else.
  if (has('pregnant') && (sys >= 160 || dia >= 110)) return { ...base, tone: 'refer', title: 'Send to hospital now', note: 'This is severe hypertension in pregnancy. She needs an obstetric team today.', avoid: ['raasPreg'] };
  const severe = sys >= 180 || dia >= 120;
  if (severe && danger === undefined) return { ...base, tone: 'ask', title: 'Any sign of organ damage?', note: 'Chest pain, breathlessness, weakness, speech or vision trouble, confusion, or headache.' };
  if (severe && danger) return { ...base, tone: 'refer', title: 'Emergency: refer now', note: 'Stabilise airway, breathing and circulation, and send to a higher centre.' };

  // 2. Is there anything to treat?
  const raised = sys >= 140 || dia >= 90;
  const atGoal = pregnancy ? !raised
    : gentle ? sys < 150 && dia < 90
    : sys < 130 && dia < 80;
  if (taking > 0) {
    if (sys < 120 || (atGoal && dia < 70)) return { ...base, tone: 'hold', title: 'BP is low. Add nothing.', note: 'Ask about dizziness and falls, check standing BP, and consider stepping down.' };
    if (atGoal) return { ...base, tone: 'good', title: 'At target. Same tablets.', note: 'Check that the tablets are taken every day.' };
    if (!raised && !highRisk) return { ...base, tone: 'hold', title: 'Your call', note: 'Below 130/80 is better if tolerated. ICMR accepts below 140/90.' };
  } else if (!raised) {
    if (highRisk && !pregnancy && !gentle && (sys >= 130 || dia >= (has('ckd') ? 80 : 85))) return { ...base, tone: 'hold', title: 'Lifestyle first', note: 'Still 130 or more after 3 months? Then start tablets, because of the other illness. With albumin in the urine, start now.' };
    return { ...base, tone: 'good', title: 'No BP tablet today', note: sys >= 120 || dia >= 80 ? 'Salt under 5 g a day, 30 minutes of activity, no tobacco or alcohol. Check BP at every visit.' : 'Normal BP. Check again at the next visit.' };
  } else if (gentle && !pregnancy && sys < 150 && dia < 90) return { ...base, tone: 'hold', title: 'Your call', note: 'ICMR accepts below 150/90 from age 80. IGH-V allows starting from 140.' };

  // 3. What to write.
  const checks: string[] = [];
  if (taking > 0) checks.push('Taking the tablets daily? Painkillers (NSAIDs)? Salt?');
  else if (sys < 160 && dia < 100) checks.push('Confirm first: high on two visits, or 135/85 or more at home');
  const next = severe ? 'See again within 1 week. Bring BP down over 24–48 hours, with no IV drugs.' : 'See again in 4 weeks. Still high: step up.';
  const write = (ids: string[], why: string, over: Partial<Plan> = {}): Plan => ({ ...base, tone: 'write', title: taking ? 'Step up to' : 'Write', drugs: ids.map((id) => ({ id, dose: gentle ? 'low' : 'start' })), why, checks: [...checks, ...(ids.some((d) => d === 'chlorthalidone' || d === 'indapamide') ? ['Sodium and potassium 2–4 weeks after starting the diuretic'] : [])], next, avoid, ...over });

  const avoid: string[] = [];
  if (pregnancy) {
    avoid.push('raasPreg', 'thzPreg');
    if (has('asthma')) avoid.push('bbAsthma');
    if (has('hf') || cardiac || has('ckd') || has('noRaas')) return { ...base, tone: 'refer', title: 'Needs a specialist', note: 'Pregnancy with heart or kidney disease, or a high potassium, is beyond this tool.', avoid };
    return write(has('asthma') ? ['methyldopa'] : ['labetalol', 'methyldopa'], 'pregnant', {
      order: has('asthma') ? ['methyldopa'] : ['labetalol', 'methyldopa'],
      join: 'or', title: taking ? 'Change or step up with obstetrics' : 'Write one of',
      checks: [...checks, 'Urine protein, platelets, liver enzymes, creatinine'],
      next: has('pregnant') ? 'See again within days. Send in for 160/110, headache, vision trouble or upper belly pain.' : next,
    });
  }

  const raas = !has('noRaas');
  const thiazide = !has('gout');
  const beta = !has('asthma');
  if (raas) avoid.push('two', ...(age === 'under65' ? ['raasWomen'] : [])); else avoid.push('raasNo');
  if (!thiazide) avoid.push('thzGout');
  if (!beta) avoid.push('bbAsthma');
  if (has('cough') && raas) avoid.push('aceCough');
  if (raas) checks.push('Creatinine and potassium now and at 1–2 weeks. Creatinine up more than 30%: stop and look for a cause');
  if (has('ckd')) checks.push('Creatinine above 3 mg/dL: ask nephrology first');
  if (has('dm') || has('ckd')) checks.push('Urine albumin–creatinine ratio');
  if (gentle || age !== 'under65') checks.push('Standing BP');

  if (has('hf')) {
    avoid.push('ndhpHf');
    if (!raas || taking > 0) return { ...base, tone: 'refer', title: 'Ask cardiology', note: taking ? 'Heart failure drugs are stepped up in their own order, not by BP alone.' : 'Heart failure without an ACE inhibitor or ARB needs a specialist plan.', avoid, checks };
    return write([has('cough') ? 'losartan' : 'ramipril'], 'hf', { order: [has('cough') ? 'losartan' : 'ramipril'], next: 'Early cardiology review. Furosemide if congested.' });
  }

  // First and second choice, then what is left to add. Every list is already free of unsafe classes.
  const arb = has('gout') ? 'losartan' : 'telmisartan';
  const ccb = has('swelling') ? 'cilnidipine' : 'amlodipine';
  const diuretic = has('stroke') ? 'indapamide' : 'chlorthalidone';
  let order: string[];
  let why: string;
  if (cardiac && beta) {
    // After an MI the RAAS blocker comes before the CCB; in angina alone the CCB comes first.
    const a = raas ? [has('cough') || !(has('mi') || has('angina')) ? arb : 'ramipril'] : [];
    order = ['metoprolol', ...(has('angina') && !has('mi') ? [ccb, ...a] : [...a, ccb]), ...(thiazide ? [diuretic] : [])];
    why = has('mi') ? 'mi' : has('angina') ? 'angina' : 'af';
    avoid.push('ndhp', 'bbBlock');
  } else if (has('stroke') && raas && thiazide) {
    order = [has('cough') ? 'telmisartan' : 'perindopril', 'indapamide', ccb];
    why = has('cough') ? 'strokeArb' : 'stroke';
  } else if (!raas) {
    order = [ccb, ...(thiazide ? [diuretic] : [])];
    why = 'noRaas';
  } else {
    order = [(has('mi') || has('angina')) && !has('cough') ? 'ramipril' : arb, ccb, ...(thiazide ? [diuretic] : [])];
    why = has('mi') || has('angina') ? 'ihdNoBeta' : has('af') ? 'afNoBeta' : has('gout') ? 'gout' : has('ckd') ? 'ckd' : has('dm') ? 'dm' : 'standard';
    if (gentle && !has('dm') && !has('ckd') && !cardiac) order = [ccb, ...order.filter((d) => d !== ccb)];
  }

  const swap = has('swelling') ? 'Already on amlodipine? First try a lower dose with an ARB. Still swollen: stop it and give cilnidipine.' : undefined;
  if (taking === 0) {
    if (gentle) return write(order.slice(0, 1), 'gentle', { order, note: swap });
    const mild = sys < 160 && dia < 100 && why === 'standard';
    return write(order.slice(0, 2), why, { order, note: swap ?? (mild ? 'Low risk? One of these alone is enough to start.' : undefined) });
  }
  if (taking === 1) return write(order.slice(0, 2), why, { order, note: swap ?? (order.length > 1 ? 'Already on one of these? Add the other.' : 'Already on it? Go up slowly to full dose. A second drug needs a specialist.') });
  // Two or three drugs: full doses first (half-way for the frail), then the next class.
  const now = order.slice(0, taking);
  const left = order[taking];
  const mra = taking === 3 && !left && raas && thiazide;
  const add = left ?? (mra ? 'spironolactone' : undefined);
  if (mra) checks.push('Before spironolactone: potassium below 4.5 and eGFR above 45. Repeat potassium at 1 and 4 weeks', 'True resistance? Home BP, sleep apnoea, aldosterone–renin ratio');
  return write(now, 'full', {
    order: mra ? [...order, 'spironolactone'] : order,
    title: gentle ? 'Go up slowly' : 'Go up to full dose',
    drugs: now.map((id) => ({ id, dose: gentle ? 'start' as const : 'full' as const })),
    add,
    note: swap,
    next: severe || add ? next : 'Already at full dose and still high: refer. No safe standard drug is left to add.',
  });
}
