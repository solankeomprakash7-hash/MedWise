import { describe, expect, it } from 'vitest';
import { caseMeters, checkRegimen, currentStreak, dailyIndex, EMPTY_STREAK, istDay, playDaily, reviewCard, stewardScore, SRS_DAYS } from '@/lib/practice';
import { loadCases, loadSyndromes } from '@/lib/content';
import { getLiteMatrix } from '@/lib/matrixData';
import { buildFlashcards } from '@/lib/flashcards';
import { bankQuestions, challengePool } from '@/lib/practiceData';

const DAY = 86_400_000;

describe('case scoring', () => {
  const a = { scores: { outcome: 90, spectrum: 40, collateral: 40, cost: 20, toxicity: 20 }, ideal: true };
  const b = { scores: { outcome: 50, spectrum: 100, collateral: 100, cost: 100, toxicity: 100 }, ideal: false };
  it('averages the meters across decisions', () => {
    expect(caseMeters([a, b])).toEqual({ outcome: 70, spectrum: 70, collateral: 70, cost: 60, toxicity: 60 });
    expect(caseMeters([]).outcome).toBe(0);
  });
  it('rewards outcome and restraint', () => {
    expect(stewardScore(caseMeters([a]))).toBe(Math.round(45 + (100 - 30) * 0.5));
    expect(stewardScore(caseMeters([a]))).toBeGreaterThan(stewardScore(caseMeters([b])));
  });
  it('in every case, the ideal choice has the best steward score at its step', () => {
    for (const c of loadCases()) for (const s of c.steps) {
      const ideal = s.choices.find((x) => x.ideal)!;
      for (const other of s.choices.filter((x) => !x.ideal)) {
        expect(stewardScore(caseMeters([ideal])), `${c.id} day ${s.day}: ${other.label}`).toBeGreaterThan(stewardScore(caseMeters([other])));
      }
    }
  });
  it('has the six v2 cases, one free', () => {
    const cases = loadCases();
    expect(cases).toHaveLength(6);
    expect(cases.filter((c) => c.free)).toHaveLength(1);
  });
});

describe('flashcards: spaced repetition', () => {
  it('moves through 1, 3, 7 and 14 days, and "Again" starts over', () => {
    let s = reviewCard(undefined, true, 0);
    const days = [s.due / DAY];
    for (let i = 0; i < 4; i++) { s = reviewCard(s, true, 0); days.push(s.due / DAY); }
    expect(days).toEqual([1, 3, 7, 14, 14]);
    const again = reviewCard(s, false, 5);
    expect(again.due).toBe(5);
    expect(reviewCard(again, true, 0).due / DAY).toBe(SRS_DAYS[0]);
  });
  it('builds cards for every deck from the data files', () => {
    const cards = buildFlashcards();
    for (const deck of ['spectrum', 'toxicity', 'dose', 'mechanism', 'resistance']) expect(cards.some((c) => c.deck === deck)).toBe(true);
    expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
  });
});

describe('daily challenge', () => {
  it('changes at midnight in India', () => {
    expect(istDay(new Date('2026-12-11T18:29:00Z'))).toBe(istDay(new Date('2026-12-11T00:00:00Z')));
    expect(istDay(new Date('2026-12-11T18:31:00Z'))).toBe(istDay(new Date('2026-12-11T00:00:00Z')) + 1);
  });
  it('visits every question once before repeating', () => {
    const n = challengePool().length;
    const seen = new Set(Array.from({ length: n }, (_, d) => dailyIndex(20000 + d, n)));
    expect(seen.size).toBe(n);
  });
  it('keeps a streak on consecutive days and resets after a gap', () => {
    let s = playDaily(EMPTY_STREAK, 100, true);
    s = playDaily(s, 101, false);
    s = playDaily(s, 101, true); // second answer the same day is ignored
    expect(s.streak).toBe(2);
    expect(s.history[101]).toBe(false);
    expect(currentStreak(s, 102)).toBe(2);
    expect(currentStreak(s, 103)).toBe(0);
    s = playDaily(s, 104, true);
    expect(s.streak).toBe(1);
    expect(s.best).toBe(2);
  });
});

describe('quiz bank', () => {
  it('collects every lesson question with a unique key', () => {
    const qs = bankQuestions();
    expect(qs.length).toBeGreaterThan(400);
    expect(new Set(qs.map((q) => q.key)).size).toBe(qs.length);
  });
});

describe('Build-a-Regimen', () => {
  const m = getLiteMatrix();
  const di = (id: string) => m.drugs.findIndex((d) => d.id === id);
  const orgs = (sid: string) => loadSyndromes().find((s) => s.id === sid)!.organisms.map((o) => ({ oi: m.orgs.findIndex((x) => x.id === o.id), need: o.need }));
  it('every example regimen covers every must-cover organism', () => {
    for (const s of loadSyndromes()) {
      const r = checkRegimen(m, orgs(s.id), s.example.map(di), s.urinary);
      expect(r.gaps.map((oi) => m.orgs[oi].id), s.id).toEqual([]);
    }
  });
  it('flags metronidazole added to piperacillin-tazobactam as redundant', () => {
    const r = checkRegimen(m, orgs('intra-abdominal-community'), [di('piperacillin-tazobactam'), di('metronidazole')], false);
    expect(r.gaps).toEqual([]);
    expect(r.redundant).toContain(di('metronidazole'));
    expect(r.overlaps.length).toBeGreaterThan(0);
  });
  it('counts urinary-only drugs only in a urinary syndrome', () => {
    const nitro = [di('nitrofurantoin')];
    expect(checkRegimen(m, orgs('cystitis'), nitro, true).gaps).toEqual([]);
    expect(checkRegimen(m, orgs('pyelonephritis'), nitro, false).gaps.length).toBeGreaterThan(0);
  });
});
