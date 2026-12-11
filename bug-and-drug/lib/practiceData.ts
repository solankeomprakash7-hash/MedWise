/* Server-side data for the Practice pages. */
import { loadAllModules, loadChallenges, loadDrugs, loadOrganisms, loadQuizzes } from './content';
import { sourceShortNames } from './matrixData';
import type { BankQuestion } from '@/components/practice/QuestionCard';

/** Every quiz question from every lesson, plus the hand-written daily challenges. */
export function bankQuestions(): BankQuestion[] {
  const qs: BankQuestion[] = [];
  for (const qz of loadQuizzes()) {
    for (const q of qz.questions) {
      qs.push({ key: `${qz.id}:${q.id}`, stem: q.stem, options: q.options, answer: q.answer, explanation: q.explanation, why_not: q.why_not, level: q.level, drugs: q.drugs, organisms: q.organisms, module: qz.module, lesson: qz.lesson, source: q.source });
    }
  }
  return qs;
}

/** Questions from each module's free lessons (by lesson position). */
export function freeQuestions(qs: BankQuestion[], freePerModule: number): BankQuestion[] {
  const free = new Set(loadAllModules().flatMap((m) => m.lessons.slice(0, freePerModule).map((l) => `${m.id}/${l.slug}`)));
  return qs.filter((q) => q.module && q.lesson && free.has(`${q.module}/${q.lesson}`));
}

export function challengePool(): BankQuestion[] {
  const own: BankQuestion[] = loadChallenges().map((c) => ({ key: `challenge:${c.id}`, ...c.question }));
  return [...own, ...bankQuestions()].map(({ key, stem, options, answer, explanation, why_not, level, drugs, organisms, module, lesson, source }) => ({ key, stem, options, answer, explanation, why_not, level, drugs, organisms, module, lesson, source }));
}

export function bankFilters() {
  const qs = bankQuestions();
  const usedDrugs = new Set(qs.flatMap((q) => q.drugs));
  const usedOrgs = new Set(qs.flatMap((q) => q.organisms));
  const counts = (key: (q: BankQuestion) => string | undefined) => qs.reduce<Record<string, number>>((a, q) => { const k = key(q); if (k) a[k] = (a[k] ?? 0) + 1; return a; }, {});
  const perModule = counts((q) => q.module);
  return {
    modules: loadAllModules().filter((m) => perModule[m.id]).map((m) => ({ id: m.id, name: `${m.number}. ${m.title}`, count: perModule[m.id] })),
    drugs: loadDrugs().filter((d) => usedDrugs.has(d.id)).map((d) => ({ id: d.id, name: d.name })).sort((a, b) => a.name.localeCompare(b.name)),
    organisms: loadOrganisms().filter((o) => usedOrgs.has(o.id)).map((o) => ({ id: o.id, name: o.short })).sort((a, b) => a.name.localeCompare(b.name)),
    sources: sourceShortNames(),
  };
}
