/* Server side of the anonymous counters (see lib/track.ts) and the readers for the admin page. */
import { FieldValue } from 'firebase-admin/firestore';
import { loadModules } from '../content';
import { bankQuestions, challengePool } from '../practiceData';
import { admin } from './firebaseAdmin';

export const DAILY = 'bdDaily';
export const LESSONS = 'bdStats/lessons';
export const ANSWERS = 'bdStats/answers';

/** India day, YYYY-MM-DD. */
export const dayIST = (d = new Date()) => new Date(d.getTime() + 330 * 60_000).toISOString().slice(0, 10);

let lessonKeys: Set<string> | undefined;
let questionKeys: Set<string> | undefined;
let lessonQuestion: Map<string, string> | undefined;

function keys() {
  if (!lessonKeys) {
    lessonKeys = new Set(loadModules().flatMap((m) => m.lessons.map((l) => `${m.id}/${l.slug}`)));
    const pool = challengePool();
    questionKeys = new Set(pool.map((q) => q.key));
    lessonQuestion = new Map(bankQuestions().filter((q) => q.module && q.lesson).map((q) => [`${q.module}/${q.lesson}#${q.key.split(':')[1]}`, q.key]));
  }
  return { lessonKeys: lessonKeys!, questionKeys: questionKeys!, lessonQuestion: lessonQuestion! };
}

/** Turns either key form into the quiz-bank key, or null if it names no real question. */
export function questionKey(raw: string): string | null {
  const k = keys();
  if (k.questionKeys.has(raw)) return raw;
  return k.lessonQuestion.get(raw) ?? null;
}
export const validLesson = (key: string) => keys().lessonKeys.has(key);

/** Visit sources become short, safe labels ("instagram", "ig", "direct"). */
export const sourceLabel = (s: string) => s.toLowerCase().replace(/^www\./, '').replace(/[^a-z0-9_-]+/g, '-').slice(0, 40) || 'direct';

export type TrackEvent = { e: 'audience_toggle'; v: 'student' | 'clinician' } | { e: 'visit'; src: string } | { e: 'lesson'; key: string } | { e: 'answer'; q: string; right: boolean };

export function parseEvent(raw: unknown): TrackEvent | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.e === 'audience_toggle' && (r.v === 'student' || r.v === 'clinician')) return { e: 'audience_toggle', v: r.v };
  if (r.e === 'visit' && typeof r.src === 'string') return { e: 'visit', src: sourceLabel(r.src) };
  if (r.e === 'lesson' && typeof r.key === 'string' && validLesson(r.key)) return { e: 'lesson', key: r.key };
  if (r.e === 'answer' && typeof r.q === 'string' && typeof r.right === 'boolean') {
    const q = questionKey(r.q);
    return q ? { e: 'answer', q, right: r.right } : null;
  }
  return null;
}

export async function recordEvent(ev: TrackEvent) {
  const { db } = admin();
  const inc = FieldValue.increment(1);
  const day = db.doc(`${DAILY}/${dayIST()}`);
  if (ev.e === 'audience_toggle') return day.set({ audience: { [ev.v]: inc } }, { merge: true });
  if (ev.e === 'visit') return day.set({ visits: inc, src: { [ev.src]: inc } }, { merge: true });
  if (ev.e === 'lesson') {
    await day.set({ completions: inc }, { merge: true });
    return db.doc(LESSONS).set({ done: { [ev.key]: inc } }, { merge: true });
  }
  return db.doc(ANSWERS).set({ seen: { [ev.q]: inc }, ...(!ev.right && { missed: { [ev.q]: inc } }) }, { merge: true });
}
