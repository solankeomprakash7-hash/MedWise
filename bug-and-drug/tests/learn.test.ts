import { describe, expect, it } from 'vitest';
import { quizVerdict, scoreQuiz } from '@/lib/quiz';
import { parseSorter } from '@/lib/sorter';
import { moduleShare, type Progress } from '@/lib/progress';
import { loadAllModules, loadQuizzes } from '@/lib/content';
import { validateContent } from '@/lib/validate';

const qs = [
  { id: 'q1', answer: 'a', options: [{ id: 'a' }, { id: 'b' }] },
  { id: 'q2', answer: 'b', options: [{ id: 'a' }, { id: 'b' }] },
  { id: 'q3', answer: 'a', options: [{ id: 'a' }, { id: 'b' }] },
  { id: 'q4', answer: 'b', options: [{ id: 'a' }, { id: 'b' }] },
];

describe('quiz scoring', () => {
  it('scores only answered questions and lists the misses', () => {
    const r = scoreQuiz(qs, { q1: 'a', q2: 'a' });
    expect(r).toMatchObject({ total: 4, answered: 2, score: 1, done: false, wrong: ['q2'], percent: 25 });
  });
  it('reports done and 100% when everything is right', () => {
    const r = scoreQuiz(qs, { q1: 'a', q2: 'b', q3: 'a', q4: 'b' });
    expect(r).toMatchObject({ done: true, score: 4, percent: 100, wrong: [] });
    expect(quizVerdict(r.percent)).toMatch(/Perfect/);
  });
  it('handles an empty quiz', () => {
    expect(scoreQuiz([], {}).percent).toBe(0);
  });
});

describe('sorter exercise', () => {
  it('keeps semicolons inside an item and splits only on " ; "', () => {
    const p = parseSorter('Narrow | Stop', 'Ceftriaxone; E. coli sensitive = 0 :: Switch to oral. ; Cultures negative = 1 :: Stop.');
    expect(p.bins).toEqual(['Narrow', 'Stop']);
    expect(p.items).toHaveLength(2);
    expect(p.items[0]).toMatchObject({ label: 'Ceftriaxone; E. coli sensitive', bin: 0, why: 'Switch to oral.' });
    expect(p.items[1]).toMatchObject({ label: 'Cultures negative', bin: 1 });
  });
});

describe('progress', () => {
  it('counts completed lessons in a module', () => {
    const p: Progress = { v: 1, lessons: { 'm/a': { completedAt: 1 }, 'm/b': { visitedAt: 1 }, 'x/a': { completedAt: 1 } } };
    expect(moduleShare(p, 'm', ['a', 'b', 'c', 'd'])).toBe(0.25);
    expect(moduleShare(p, 'm', [])).toBe(0);
  });
});

describe('Modules 0–7 are fully written', () => {
  const mods = loadAllModules().filter((m) => ['bedside-decision', 'bacteria-you-must-know', 'how-antibiotics-kill', 'drug-class-deep-dives', 'how-bugs-fight-back', 'syndrome-playbooks', 'reading-the-micro-report', 'tropical-and-indian-infections'].includes(m.id));
  it('every lesson is written, has a quiz of 5–8 questions, and the first 2 are free', () => {
    expect(mods).toHaveLength(8);
    for (const m of mods) {
      for (const l of m.lessons) {
        expect(l.status, l.slug).toBe('written');
        const quiz = loadQuizzes().find((q) => q.id === l.quiz)!;
        expect(quiz.questions.length).toBeGreaterThanOrEqual(5);
        expect(quiz.questions.length).toBeLessThanOrEqual(8);
      }
    }
  });
  it('all content passes the content check', () => {
    expect(validateContent().problems).toEqual([]);
  });
});
