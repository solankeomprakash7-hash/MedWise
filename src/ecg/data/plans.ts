// What Free and Full access include, shared by the Plans page, the Lab and the lesson unlock screens.
import { LAB_MODULES } from './labModules';
import { COURSE_STEPS } from './course';
import { MCQS, FREE_MCQ } from './mcq';
export { PLAN, priceNow } from './pricing';

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const FREE_STEPS = 4;
/** How many steps of a locked lesson anyone can do for free: the teaching part, before the practice. */
export const PREVIEW_STEPS = FREE_STEPS;
const freeN = LAB_MODULES.filter(m => m.tier === 'free').length;

export const FEATS = {
  free: [
    `Modules 1 and 2 in full: waves, intervals and sinus rhythm`,
    `The lesson part of all ${LAB_MODULES.length} modules (${COURSE_STEPS.slice(0, FREE_STEPS).join(', ').toLowerCase()})`,
    'The whole ECG Library, A–Z, with real examples',
    'Placement test, Today\'s ECG and 5 real-ECG reads a week',
    `${FREE_MCQ.size} NEET-PG style ECG questions to try`,
  ],
  full: [
    `All ${LAB_MODULES.length} modules in full: worked examples, guided practice and checkpoints`,
    'Unlimited real 12-lead ECG reads, with spaced review of your mistakes',
    `All ${MCQS.length} NEET-PG and INI-CET style ECG questions, with timed mock tests`,
    `${LAB_MODULES.find(m => m.id === 'cases')?.stations.length ?? 18} interactive clinical cases`,
    'Full emergency rounds and 20-question exam papers',
    'Every new module and ECG added during your 12 months',
  ],
};

/** Rows for the comparison table: [feature, free, full access]; true/false or a short value. */
export const COMPARE: [string, string | boolean, string | boolean][] = [
  ['Lessons with the live heart model', `All ${LAB_MODULES.length}`, `All ${LAB_MODULES.length}`],
  ['Practice and checkpoint in each module', `Modules 1–${freeN}`, `All ${LAB_MODULES.length}`],
  ['ECG Library A–Z', true, true],
  ['Real 12-lead ECG reads', '5 a week', 'Unlimited'],
  ['Spaced review of your mistakes', false, true],
  ['Lab clinical cases', false, true],
  ["Today's ECG and streak", true, true],
  ['Emergency mode (30 s per ECG)', '3-ECG sample', 'Full rounds'],
  ['PG entrance-style ECG MCQs', `${FREE_MCQ.size} to try`, `All ${MCQS.length}, with mock tests`],
  ['Exam papers', '5-question sample', 'Full 20 questions'],
  ['Progress synced across devices', 'With a free account', true],
];
