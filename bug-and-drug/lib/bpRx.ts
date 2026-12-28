import { z } from 'zod';

/** BP Rx: blood pressure, age and conditions in; one prescription out. Doses and wording live in data/bp-rx/bp-rx.json. */
export const BpRxSchema = z.object({
  reviewed: z.boolean(),
  sources: z.record(z.string(), z.object({ short: z.string().min(1), url: z.string().url() })),
  drugs: z.record(z.string(), z.object({ name: z.string().min(1), start: z.string().min(1), low: z.string().min(1), full: z.string().min(1), how: z.string().min(1) })),
  why: z.record(z.string(), z.string().min(1)),
  avoid: z.record(z.string(), z.string().min(1)),
});
export type BpRxData = z.infer<typeof BpRxSchema>;

export type Age = 'under65' | '65to79' | '80plus';
export const FLAGS = [
  { id: 'dm', label: 'Diabetes' },
  { id: 'ckd', label: 'Kidney' },
  { id: 'ihd', label: 'Angina, MI' },
  { id: 'hf', label: 'Heart failure' },
  { id: 'stroke', label: 'Past stroke' },
  { id: 'gout', label: 'Gout' },
  { id: 'asthma', label: 'Asthma' },
  { id: 'cough', label: 'ACEi cough' },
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
  const cvd = has('ihd') || has('hf') || has('stroke');
  const highRisk = has('dm') || has('ckd') || cvd;
  const old = age === '80plus';
  const gentle = old || has('frail');
  const target = pregnancy ? 'Below 140/90'
    : old ? 'Below 150/90, then 130–140/70–80 if tolerated'
    : highRisk ? 'Below 130/80 if tolerated'
    : age === '65to79' ? '130–140/70–80'
    : '130/80 or lower';
  const base = { drugs: [], join: 'and' as const, avoid: [], checks: [], target };

  // 1. Emergencies come before everything else.
  if (has('pregnant') && (sys >= 160 || dia >= 110)) return { ...base, tone: 'refer', title: 'Send to hospital now', note: 'This is severe hypertension in pregnancy. She needs an obstetric team today.', avoid: ['raasPreg'] };
  const severe = sys >= 180 || dia >= 120;
  if (severe && danger === undefined) return { ...base, tone: 'ask', title: 'Any sign of organ damage?', note: 'Chest pain, breathlessness, weakness, speech or vision trouble, confusion, or headache.' };
  if (severe && danger) return { ...base, tone: 'refer', title: 'Emergency: refer now', note: 'Stabilise airway, breathing and circulation, and send to a higher centre.' };

  // 2. Is there anything to treat?
  const raised = sys >= 140 || dia >= 90;
  const atGoal = pregnancy ? !raised
    : old ? sys < 150 && dia < 90
    : highRisk ? sys < 130 && dia < 80
    : age === '65to79' ? !raised
    : sys <= 130 && dia <= 80;
  if (taking > 0) {
    if (sys < 120 || (atGoal && dia < 70)) return { ...base, tone: 'hold', title: 'BP is low. Add nothing.', note: 'Ask about dizziness and falls, check standing BP, and consider stepping down.' };
    if (atGoal) return { ...base, tone: 'good', title: 'At target. Same tablets.', note: 'Check that the tablets are taken every day.' };
    if (!raised && !highRisk) return { ...base, tone: 'hold', title: 'Your call', note: 'ICMR accepts below 140/90. IGH-V aims for 130/80 under 65 and would step up.' };
  } else if (!raised) {
    if (highRisk && !pregnancy && !old && (sys >= 130 || dia >= (has('ckd') ? 80 : 85))) return { ...base, tone: 'hold', title: 'Lifestyle first', note: 'Still 130 or more after 3 months? Then start tablets, because of the other illness. With albumin in the urine, start now.' };
    return { ...base, tone: 'good', title: 'No BP tablet today', note: sys >= 120 || dia >= 80 ? 'Salt under 5 g a day, 30 minutes of activity, no tobacco or alcohol. Check BP at every visit.' : 'Normal BP. Check again at the next visit.' };
  } else if (old && sys < 150 && dia < 90) return { ...base, tone: 'hold', title: 'Your call', note: 'ICMR accepts below 150/90 from age 80. IGH-V allows starting from 140.' };

  // 3. What to write.
  const checks: string[] = [];
  if (taking > 0) checks.push('Taking the tablets daily? Painkillers (NSAIDs)? Salt?');
  else if (sys < 160 && dia < 100) checks.push('Confirm first: high on two visits, or 135/85 or more at home');
  const next = severe ? 'See again within 1 week. Bring BP down over 24–48 hours, with no IV drugs.' : 'See again in 2–4 weeks. Still high: step up.';
  const write = (ids: string[], why: string, over: Partial<Plan> = {}): Plan => ({ ...base, tone: 'write', title: taking ? 'Step up to' : 'Write', drugs: ids.map((id) => ({ id, dose: gentle ? 'low' : 'start' })), why, checks, next, avoid, ...over });

  const avoid: string[] = [];
  if (pregnancy) {
    avoid.push('raasPreg', 'thzPreg');
    if (has('asthma')) avoid.push('bbAsthma');
    if (has('hf') || has('ihd') || has('ckd') || has('noRaas')) return { ...base, tone: 'refer', title: 'Needs a specialist', note: 'Pregnancy with heart or kidney disease, or a high potassium, is beyond this tool.', avoid };
    return write(has('asthma') ? ['methyldopa'] : ['labetalol', 'methyldopa'], 'pregnant', {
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
  if (raas) checks.push('Creatinine and potassium now and within 4 weeks. Creatinine up 30% or more: stop and look for a cause');
  if (has('ckd')) checks.push('Creatinine above 3 mg/dL: ask nephrology first');
  if (has('dm') || has('ckd')) checks.push('Urine albumin–creatinine ratio');
  if (gentle) checks.push('Standing BP, and sodium if on a diuretic');

  if (has('hf')) {
    avoid.push('ndhpHf');
    if (!raas || taking > 0) return { ...base, tone: 'refer', title: 'Ask cardiology', note: taking ? 'Heart failure drugs are stepped up in their own order, not by BP alone.' : 'Heart failure without an ACE inhibitor or ARB needs a specialist plan.', avoid, checks };
    return write([has('cough') ? 'losartan' : 'ramipril'], 'hf', { next: 'Early cardiology review. Furosemide if congested.' });
  }

  // First and second choice, then what is left to add. Every list is already free of unsafe classes.
  const arb = has('gout') ? 'losartan' : 'telmisartan';
  const diuretic = has('stroke') ? 'indapamide' : 'chlorthalidone';
  let order: string[];
  let why: string;
  if (has('ihd') && beta) {
    order = ['metoprolol', ...(raas ? [has('cough') ? arb : 'ramipril'] : []), 'amlodipine', ...(thiazide ? [diuretic] : [])];
    why = 'ihd';
    avoid.push('ndhp', 'bbBlock');
  } else if (has('stroke') && raas && thiazide) {
    order = [has('cough') ? 'telmisartan' : 'perindopril', 'indapamide', 'amlodipine'];
    why = has('cough') ? 'strokeArb' : 'stroke';
  } else if (!raas) {
    order = ['amlodipine', ...(thiazide ? [diuretic] : [])];
    why = 'noRaas';
  } else {
    order = [has('ihd') && !has('cough') ? 'ramipril' : arb, 'amlodipine', ...(thiazide ? [diuretic] : [])];
    why = has('ihd') ? 'ihdNoBeta' : has('gout') ? 'gout' : has('ckd') ? 'ckd' : has('dm') ? 'dm' : 'standard';
    if (gentle && !has('dm') && !has('ckd') && !has('ihd')) order = ['amlodipine', ...order.filter((d) => d !== 'amlodipine')];
  }

  if (taking === 0) return gentle ? write(order.slice(0, 1), 'gentle') : write(order.slice(0, 2), why);
  if (taking === 1) return write(order.slice(0, 2), why, order.length > 1 ? { note: 'Already on one of these? Add the other.' } : { note: 'If already on it, go up slowly to 10 mg. A second drug needs a specialist.' });
  if (taking > 1 && order.length > taking) return write(order.slice(0, taking + 1), 'triple', { note: 'Keep what he or she takes from this list and add what is missing.' });
  // Nothing safe is left to add: full doses (half-way for the frail), then spironolactone.
  return write(order, 'full', {
    title: gentle ? 'Go up slowly' : 'Go up to full dose',
    drugs: order.map((id) => ({ id, dose: gentle ? 'start' as const : 'full' as const })),
    next: raas && thiazide ? 'Still high in 2–4 weeks: look for a secondary cause and add spironolactone 25 mg, if potassium is normal.' : 'Still high in 2–4 weeks: refer. No safe standard drug is left to add.',
  });
}
