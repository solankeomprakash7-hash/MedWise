// The ECG Library: a reference to look things up in, alongside the course. Three kinds of page:
//   basics   – reading method, rate, rhythm, axis, leads, every wave and interval
//   dx       – an A–Z of diagnoses (features, why it happens, what to do, real ECG examples)
//   compare  – "tell them apart" tables
// Text comes from the lab (labContent.json, extracted from public/ecg-lab.html) and the lessons in data/course,
// plus a few entries written here for patterns that only exist as real ECGs. Examples use only the vetted ECGs that
// the lessons use, so doubtful labels never appear as examples.
import LAB from './labContent.json';
import { COURSES } from '../course';
import { LAB_MODULES } from '../labModules';
import { ECGS } from '../../lib/logic';

export type Item = { text: string; leads?: string[] };
export type Topic = {
  slug: string; title: string; kind: 'basic' | 'dx' | 'compare'; family: string; summary: string;
  features?: Item[]; mechanism?: string; action?: string;
  normals?: { k: string; v: string }[]; best?: { lead: string; why: string }[];
  forms?: { name: string; lead: string; crit: string; why: string; link: string | null }[];
  table?: { cols: [string, string, string]; rows: [string, string, string][] };
  steps?: string[];
  patterns: string[];        // ECG patterns shown as examples
  labPattern?: string;       // lab scenario id for the animation
  labWave?: string;          // lab wave page for the animation
  module?: string;           // course module that teaches it
  related: string[]; aliases: string[];
};

const sc = Object.fromEntries((LAB as { sc: LabSc[] }).sc.map(s => [s.id, s]));
type LabSc = { id: string; group: string; name: string; sub: string; find: Item[]; mech: string; bed: string };
type LabWave = { id: string; letter: string; name: string; sub: string; what: string; best: { lead: string; why: string }[]; normal: { k: string; v: string }[];
  forms: { name: string; lead: string; crit: string; why: string; link: string | null }[] };
const waves = (LAB as { waves: LabWave[] }).waves;

/** Which course module teaches a lab pattern (first one that lists it). */
const moduleOf = (pattern: string) => LAB_MODULES.find(m => m.stations.some(s => s.id === pattern))?.id;

// ---------- basics ----------
const read = COURSES.read.rule.sections[0];
const BASICS: Topic[] = [
  { slug: 'how-to-read', title: 'How to read an ECG: the 9 steps', kind: 'basic', family: 'Method', module: 'read',
    summary: 'Read every ECG in the same order, every time. It stops you jumping to the first thing you notice and missing the rest.',
    steps: read.body, features: COURSES.read.rule.sections[1].body.map(text => ({ text })),
    table: COURSES.read.rule.compare, patterns: [], related: ['rate', 'rhythm', 'axis', 'leads'], aliases: ['systematic', 'approach', 'interpretation', 'panic', 'order'] },
  { slug: 'rate', title: 'Heart rate', kind: 'basic', family: 'Method', module: 'sinus',
    summary: 'Three quick ways to measure the rate, and which to use when the rhythm is irregular.',
    steps: COURSES.sinus.rule.sections[2].body, features: COURSES.sinus.rule.sections[1].body.map(text => ({ text })),
    patterns: ['sinus_brady', 'sinus_tachy'], related: ['rhythm', 'sinus-tachy', 'sinus-brady'], aliases: ['300', '1500', 'big squares', 'bpm'] },
  { slug: 'rhythm', title: 'Rhythm', kind: 'basic', family: 'Method', module: 'sinus',
    summary: 'Is it regular, where does each beat start, and is there a P wave before every QRS?',
    steps: COURSES.sinus.rule.sections[0].body, table: COURSES.sinus.rule.compare, patterns: ['normal', 'sinus_arrh', 'af'],
    related: ['rate', 'narrow-tachycardia', 'af', 'sinus-arrh'], aliases: ['sinus rhythm', 'regular', 'irregular'] },
  { slug: 'axis', title: 'Axis', kind: 'basic', family: 'Method', module: 'bundles',
    summary: 'The average direction of ventricular depolarisation in the frontal plane, found from leads I and aVF.',
    steps: [
      'Look at lead I and aVF. Both mostly positive: normal axis (−30° to +90°).',
      'Lead I positive, aVF negative: check lead II. Positive means still normal; negative means left axis deviation (beyond −30°).',
      'Lead I negative, aVF positive: right axis deviation (beyond +90°).',
      'Both negative: extreme ("north-west") axis, seen in ventricular rhythms and lead reversal.',
    ],
    features: [{ text: 'Left axis deviation: left anterior fascicular block, inferior MI, LBBB, pacing, WPW.' }, { text: 'Right axis deviation: RVH, left posterior fascicular block, lateral MI, PE, dextrocardia, limb lead reversal, normal in tall thin young people.' }],
    patterns: ['lafb', 'lpfb'], related: ['lafb', 'lpfb', 'lead-rev'], aliases: ['deviation', 'left axis', 'right axis', 'quadrant'] },
  { slug: 'leads', title: 'The 12 leads and what they look at', kind: 'basic', family: 'Method', module: 'waves',
    summary: 'Each lead is a viewpoint. Knowing which wall each lead faces tells you where an abnormality is.',
    features: [
      { text: 'Inferior wall: II, III, aVF', leads: ['II', 'III', 'aVF'] }, { text: 'Lateral wall: I, aVL, V5, V6', leads: ['I', 'aVL', 'V5', 'V6'] },
      { text: 'Septum: V1, V2', leads: ['V1', 'V2'] }, { text: 'Anterior wall: V3, V4', leads: ['V3', 'V4'] },
      { text: 'aVR looks into the cavity from the right shoulder: almost everything is negative there', leads: ['aVR'] },
      { text: 'No lead faces the back: posterior changes appear as a mirror image in V1–V3, or in V7–V9 if recorded' },
    ],
    mechanism: 'A lead draws upward when the electrical force moves toward its positive pole, downward when it moves away, and almost nothing when it moves at right angles.',
    patterns: [], related: ['axis', 'mi-territories', 'lead-rev'], aliases: ['territory', 'limb leads', 'chest leads', 'precordial'] },
];
// one page per wave, from the lab's wave studio text
for (const w of waves) {
  BASICS.push({ slug: w.id === 'overview' ? 'beat-letters' : `${w.id.toLowerCase()}-wave`, title: w.id === 'overview' ? 'Naming the waves: P, QRS, T' : w.name,
    kind: 'basic', family: 'Waves and intervals', summary: w.sub, mechanism: w.what, best: w.best, normals: w.normal, forms: w.forms,
    patterns: w.id === 'P' ? ['lae', 'rae'] : w.id === 'U' ? [] : [], labWave: w.id, module: 'waves',
    related: w.id === 'P' ? ['pr-interval', 'lae', 'rae', 'af'] : w.id === 'T' ? ['qt-interval', 'hyperk', 'wellens'] : ['qrs-width', 'beat-letters'],
    aliases: [w.letter, w.name.toLowerCase()] });
}
const wv = COURSES.waves.rule;
BASICS.push(
  { slug: 'pr-interval', title: 'PR interval', kind: 'basic', family: 'Waves and intervals', module: 'waves', summary: 'Start of the P wave to the start of the QRS: 120–200 ms.',
    steps: [wv.sections[1].body[1], wv.sections[2].body[0]], features: [{ text: 'Long (over 200 ms) and fixed: first-degree AV block.' }, { text: 'Lengthening until a beat drops: Mobitz I.' }, { text: 'Short (under 120 ms) with a delta wave: pre-excitation (WPW).' }, { text: 'Varying with no relation to the QRS: complete heart block.' }],
    patterns: ['avb1', 'wpw'], related: ['avb1', 'mobitz1', 'wpw', 'chb'], aliases: ['pr', 'av conduction'] },
  { slug: 'qrs-width', title: 'QRS width', kind: 'basic', family: 'Waves and intervals', module: 'bundles', summary: 'Ventricular depolarisation: under 120 ms. If it is broad, find out why.',
    steps: [wv.sections[1].body[2], wv.sections[2].body[1]], table: COURSES.bundles.rule.compare,
    patterns: ['rbbb', 'lbbb', 'paced'], related: ['rbbb', 'lbbb', 'wpw', 'paced', 'vt'], aliases: ['broad qrs', 'wide qrs', 'qrs duration'] },
  { slug: 'st-segment', title: 'ST segment and J point', kind: 'basic', family: 'Waves and intervals', module: 'acs',
    summary: 'Judge the ST at the J point against the PR baseline, lead by lead, then group the changes by territory.',
    steps: COURSES.acs.rule.sections[0].body, table: COURSES.mimics.rule.compare,
    patterns: ['stemi_inf', 'acute_inj'], related: ['stemi-inf', 'stemi-ant', 'pericarditis', 'early-repol', 'ischaemia'], aliases: ['st elevation', 'st depression', 'j point'] },
  { slug: 'qt-interval', title: 'QT interval', kind: 'basic', family: 'Waves and intervals', module: 'waves',
    summary: 'Start of the QRS to the end of the T wave, corrected for heart rate (QTc).',
    steps: [wv.sections[1].body[3], wv.sections[2].body[2], ...wv.sections[3].body], patterns: ['longqt'],
    related: ['longqt', 'tdp', 'hypok', 'hypothermia'], aliases: ['qtc', 'bazett', 'long qt', 'short qt'] },
);

// ---------- A–Z diagnoses ----------
const FAMILY: Record<string, string> = { Foundations: 'Normal', Rhythm: 'Rhythm', Conduction: 'Conduction', Ischaemia: 'Ischaemia', Chambers: 'Chambers', Metabolic: 'Electrolytes, drugs, temperature', 'Must-not-miss': 'Must-not-miss' };
const SLUG: Record<string, string> = { normal: 'normal-sinus', sinus_brady: 'sinus-brady', sinus_tachy: 'sinus-tachy', af_rvr: 'af-rvr', stemi_ant: 'stemi-ant', stemi_inf: 'stemi-inf', stemi_post: 'posterior-mi', old_inf: 'old-mi', nste_avr: 'avr-pattern', lead_rev: 'lead-rev', pvc: 'ectopics' };
const slugOf = (id: string) => SLUG[id] ?? id.replace(/_/g, '-');
// extra example patterns for a lab topic (real ECG labels that mean the same thing)
const MORE: Record<string, string[]> = { pvc: ['pvc', 'bigeminy'], old_inf: ['old_mi'], mobitz1: ['avb2'], mobitz2: ['avb2'], af: ['af'], vt: ['vt'] };
const TITLE: Record<string, string> = { pvc: 'Ventricular ectopic beats and bigeminy', old_inf: 'Old myocardial infarction' };
const RELATED: Record<string, string[]> = {
  af: ['af-rvr', 'flutter', 'narrow-tachycardia'], flutter: ['af', 'svt', 'narrow-tachycardia'], svt: ['flutter', 'sinus-tachy', 'narrow-tachycardia', 'wpw'],
  vt: ['tdp', 'vf', 'ventricular-or-not', 'lbbb'], vf: ['vt', 'tdp'], tdp: ['longqt', 'vt', 'hypok'], avb1: ['mobitz1', 'pr-interval'], mobitz1: ['mobitz2', 'av-block-lookalikes'],
  mobitz2: ['mobitz1', 'chb', 'av-block-lookalikes'], chb: ['mobitz2', 'junctional', 'av-block-lookalikes'], rbbb: ['lbbb', 'irbbb', 'broad-qrs'], lbbb: ['rbbb', 'paced', 'broad-qrs'],
  stemi_ant: ['stemi-inf', 'wellens', 'dewinter', 'mi-territories', 'stemi-or-mimic'], stemi_inf: ['stemi-ant', 'posterior-mi', 'mi-territories', 'stemi-or-mimic'],
  pericarditis: ['early-repol', 'stemi-or-mimic'], hyperk: ['hypok', 'tall-t'], longqt: ['qt-interval', 'tdp'], lvh: ['lae', 'rvh', 'chambers-lookalikes'],
};
const DX: Topic[] = Object.values(sc).map(s => ({
  slug: slugOf(s.id), title: TITLE[s.id] ?? s.name, kind: 'dx' as const, family: FAMILY[s.group] ?? s.group, summary: s.sub,
  features: s.find, mechanism: s.mech, action: s.bed, patterns: [s.id, ...(MORE[s.id] || [])], labPattern: s.id, module: moduleOf(s.id),
  related: RELATED[s.id] ?? [], aliases: [s.id.replace(/_/g, ' ')],
}));
// patterns seen only as real ECGs: short entries written here
const ac = COURSES.acs.rule, mm = COURSES.mimics.rule, ch = COURSES.chambers.rule;
DX.push(
  { slug: 'sinus-arrh', title: 'Sinus arrhythmia', kind: 'dx', family: 'Rhythm', module: 'sinus', summary: 'Sinus rhythm whose rate rises and falls with breathing. Usually normal.',
    features: [{ text: 'The same P wave before every QRS, with a normal PR', leads: ['II'] }, { text: 'R–R intervals shorten on breathing in and lengthen on breathing out', leads: ['II'] }],
    mechanism: 'Breathing changes vagal tone: inspiration reduces it and the sinus node speeds up; expiration increases it and the node slows.',
    action: 'No treatment. It is most marked in children and young adults. A sudden loss of it in older adults is not a concern on its own.', patterns: ['sinus_arrh'], related: ['rhythm', 'af'], aliases: ['respiratory'] },
  { slug: 'irbbb', title: 'Incomplete right bundle branch block', kind: 'dx', family: 'Conduction', module: 'bundles', summary: 'An rSR′ pattern in V1 with a QRS under 120 ms. Usually a normal variant.',
    features: [{ text: 'rSR′ in V1–V2', leads: ['V1', 'V2'] }, { text: 'QRS under 120 ms', leads: ['V1'] }],
    mechanism: 'Slightly delayed activation of the right ventricle, often from normal variation in the conduction system.',
    action: 'Usually no action. With right axis deviation or symptoms, consider an atrial septal defect or right ventricular strain. Coved ST elevation in V1–V2 is Brugada, not incomplete RBBB.', patterns: [], related: ['rbbb', 'brugada'], aliases: ['partial rbbb', 'rsr'] },
  { slug: 'lpfb', title: 'Left posterior fascicular block', kind: 'dx', family: 'Conduction', module: 'bundles', summary: 'Right axis deviation from a block in the posterior fascicle, diagnosed only after other causes are excluded.',
    features: [{ text: 'Right axis deviation (+90° to +180°)', leads: ['I', 'aVF'] }, { text: 'rS in I and aVL, qR in III and aVF', leads: ['I', 'aVL', 'III', 'aVF'] }, { text: 'QRS under 120 ms' }],
    mechanism: 'The posterior fascicle is thick with a double blood supply, so isolated block is rare and usually means significant disease.',
    action: 'Exclude right ventricular hypertrophy, lateral infarction, pulmonary embolism and a tall thin build first. With RBBB it forms a bifascicular block.', patterns: [], related: ['axis', 'lafb', 'rvh'], aliases: ['posterior hemiblock'] },
  { slug: 'lae', title: 'Left atrial enlargement', kind: 'dx', family: 'Chambers', module: 'chambers', summary: 'A broad, notched P wave in lead II and a deep terminal P in V1.',
    features: ch.sections[2].body.slice(0, 1).map(text => ({ text, leads: ['II', 'V1'] })), mechanism: 'A stretched left atrium takes longer to depolarise, and it is activated after the right atrium, so the second half of the P wave is prolonged.',
    action: 'Look for mitral valve disease, hypertension and LVH. It raises the risk of atrial fibrillation.', patterns: ['lae'], related: ['p-wave', 'rae', 'lvh'], aliases: ['p mitrale', 'atrial enlargement'] },
  { slug: 'rae', title: 'Right atrial enlargement', kind: 'dx', family: 'Chambers', module: 'chambers', summary: 'A tall, peaked P wave of 2.5 mm or more in II, III and aVF.',
    features: ch.sections[2].body.slice(1, 2).map(text => ({ text, leads: ['II', 'III', 'aVF'] })), mechanism: 'A thick or dilated right atrium makes a bigger, earlier atrial force pointing down and to the right.',
    action: 'Think pulmonary hypertension, chronic lung disease, tricuspid disease and congenital heart disease.', patterns: ['rae'], related: ['p-wave', 'lae', 'rvh'], aliases: ['p pulmonale'] },
  { slug: 'early-repol', title: 'Benign early repolarisation', kind: 'dx', family: 'Must-not-miss', module: 'mimics', summary: 'Small concave ST elevation in a young, well person: a normal variant that mimics STEMI.',
    features: mm.sections[2].body.map(text => ({ text })), mechanism: 'Repolarisation starts slightly early in part of the ventricle, lifting the J point.',
    action: 'No treatment. When in doubt, compare with an old ECG and repeat it: early repolarisation does not change, a STEMI evolves.', patterns: ['early_repol'], related: ['pericarditis', 'stemi-or-mimic'], aliases: ['ber', 'j point elevation'] },
  { slug: 'lv-aneurysm', title: 'LV aneurysm', kind: 'dx', family: 'Must-not-miss', module: 'mimics', summary: 'Persistent ST elevation with deep Q waves weeks after an infarct.',
    features: mm.sections[3].body.map(text => ({ text })), mechanism: 'A thin, scarred, bulging segment of ventricle produces a persistent injury-like current.',
    action: 'Compare with old ECGs; an echo confirms it. Watch for heart failure, thrombus and ventricular arrhythmias.', patterns: ['aneurysm'], related: ['old-mi', 'stemi-or-mimic'], aliases: ['aneurysm', 'persistent st elevation'] },
  { slug: 'ischaemia', title: 'Ischaemia without ST elevation', kind: 'dx', family: 'Ischaemia', module: 'acs', summary: 'ST depression or new T inversion: possible NSTEMI or unstable angina.',
    features: ac.sections[3].body.slice(0, 1).map(text => ({ text })), mechanism: 'Ischaemia limited to the inner layer of the ventricle (subendocardium) pulls the ST segment down in the leads facing it. Unlike ST elevation, it does not localise the artery.',
    action: ac.sections[4].body[1], patterns: ['acute_inj', 'isch_t'], related: ['st-segment', 'avr-pattern', 'wellens'], aliases: ['nstemi', 'st depression', 't inversion', 'subendocardial'] },
);

// ---------- compare pages (from the lessons' look-alike tables) ----------
const CMP: [string, string, string, string[]][] = [
  ['narrow-tachycardia', 'Fast narrow rhythms: which one?', 'svt', ['sinus-tachy', 'af', 'flutter', 'svt']],
  ['broad-qrs', 'Broad QRS: why is it broad?', 'bundles', ['rbbb', 'lbbb', 'wpw', 'paced', 'vt']],
  ['ventricular-or-not', 'VT, torsades, VF or not ventricular?', 'ventricular', ['vt', 'tdp', 'vf']],
  ['av-block-lookalikes', 'AV block or look-alike?', 'avblock', ['avb1', 'mobitz1', 'mobitz2', 'chb']],
  ['stemi-or-mimic', 'STEMI or mimic?', 'mimics', ['stemi-ant', 'pericarditis', 'early-repol', 'brugada']],
  ['mi-territories', 'ST elevation: which wall, which artery?', 'acs', ['stemi-inf', 'stemi-ant', 'posterior-mi']],
  ['tall-t', 'Tall T, long QT, U waves: electrolyte or not?', 'metabolic', ['hyperk', 'hypok', 'longqt', 'digoxin']],
  ['chambers-lookalikes', 'Big voltages and odd P waves', 'chambers', ['lvh', 'rvh', 'lae', 'rae']],
];
const COMPARE: Topic[] = CMP.map(([slug, title, mod, related]) => ({
  slug, title, kind: 'compare', family: 'Tell them apart', module: mod, summary: COURSES[mod].rule.compare.title,
  table: COURSES[mod].rule.compare, patterns: [], related, aliases: [],
}));

export const TOPICS: Topic[] = [...BASICS, ...DX, ...COMPARE];
export const topicBy = (slug: string) => TOPICS.find(t => t.slug === slug);

/** Vetted ECG ids: those used in the lessons (pools, worked and guided). Only these are shown as examples. */
const VETTED = new Set(Object.values(COURSES).flatMap(c => [...c.pools.sinus, c.worked.ecg, ...c.guided.map(g => g.ecg)]));
export function examplesFor(t: Topic, max = 6) {
  const real = ECGS.filter(e => t.patterns.includes(e.pattern) && !e.model && VETTED.has(e.id));
  const model = ECGS.filter(e => t.patterns.includes(e.pattern) && e.model && !/-v\d+$/.test(e.id));
  return [...real.slice(0, max - Math.min(1, model.length)), ...model].slice(0, max);
}

/** Search: title, aliases, family and summary; whole-word prefix matches rank first. */
export function search(q: string) {
  const s = q.trim().toLowerCase(); if (!s) return [];
  const score = (t: Topic) => {
    const title = t.title.toLowerCase(), al = t.aliases.join(' ').toLowerCase();
    if (title.startsWith(s)) return 0; if (title.split(/\W+/).some(w => w.startsWith(s))) return 1;
    if (al.includes(s)) return 2; if (`${t.family} ${t.summary}`.toLowerCase().includes(s)) return 3; return 9;
  };
  return TOPICS.map(t => [score(t), t] as const).filter(([n]) => n < 9).sort((a, b) => a[0] - b[0] || a[1].title.localeCompare(b[1].title)).map(([, t]) => t);
}
