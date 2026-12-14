import { describe, expect, it } from 'vitest';
import { caseOpen, extendYear, hasFullAccess, isAdminEmail, lessonOpen, planActive, type Viewer } from '@/lib/access';
import { mergeProgress, mergeState } from '@/lib/merge';
import { priceNow } from '@/lib/pricing';
import { loadSettings } from '@/lib/content';
import { freeQuestions, bankQuestions } from '@/lib/practiceData';
import { sanitizeUtm, validSignature } from '@/lib/server/util';
import { createHmac } from 'node:crypto';

const live = { freeLessonsPerModule: 2, previewAllLessons: false };
const pro: Viewer = { uid: 'u', email: 'a@b.c', pro: true, admin: false };
const free: Viewer = { ...pro, pro: false };

describe('Pro unlocking', () => {
  it('opens the first two lessons for everyone and the rest only for Pro', () => {
    expect(lessonOpen(0, live, null)).toBe(true);
    expect(lessonOpen(1, live, null)).toBe(true);
    expect(lessonOpen(2, live, null)).toBe(false);
    expect(lessonOpen(2, live, free)).toBe(false);
    expect(lessonOpen(2, live, pro)).toBe(true);
    expect(lessonOpen(9, { ...live, previewAllLessons: true }, null)).toBe(true);
  });
  it('opens the free case for everyone and the others for Pro', () => {
    expect(caseOpen({ free: true }, live, null)).toBe(true);
    expect(caseOpen({ free: false }, live, free)).toBe(false);
    expect(caseOpen({ free: false }, live, pro)).toBe(true);
    expect(hasFullAccess(live, null)).toBe(false);
    expect(hasFullAccess(live, { ...free, admin: true })).toBe(true);
  });
  it('ships with the launch settings (demo: every lesson open until relocked before launch)', () => {
    const s = JSON.parse(require('node:fs').readFileSync('content/settings.json', 'utf8'));
    // DEMO (14 Dec 2026): lessons are open for showing the site. Launch checklist: set previewAllLessons back to false.
    if (process.env.LAUNCH_CHECK) expect(s.previewAllLessons).toBe(false);
    else expect(s._previewAllLessons_note).toMatch(/Set false before launch/);
    expect(s.showDraftRatings).toBe(false);
  });
  it('counts a plan only until its end date', () => {
    const now = new Date('2026-12-11T00:00:00Z');
    expect(planActive('2027-01-01T00:00:00Z', now)).toBe(true);
    expect(planActive('2026-12-10T00:00:00Z', now)).toBe(false);
    expect(planActive(undefined, now)).toBe(false);
  });
  it('adds a year to the later of today and the current end date', () => {
    const now = new Date('2026-12-11T00:00:00.000Z');
    expect(extendYear(undefined, now)).toBe('2027-12-11T00:00:00.000Z');
    expect(extendYear('2027-03-01T00:00:00.000Z', now)).toBe('2028-03-01T00:00:00.000Z');
    expect(extendYear('2025-03-01T00:00:00.000Z', now)).toBe('2027-12-11T00:00:00.000Z');
  });
  it('recognises admin emails from the hosting setting only', () => {
    expect(isAdminEmail('Doc@Example.com', ' doc@example.com ,x@y.z')).toBe(true);
    expect(isAdminEmail('other@example.com', 'doc@example.com')).toBe(false);
    expect(isAdminEmail('doc@example.com', undefined)).toBe(false);
  });
});

describe('pricing', () => {
  const offer = loadSettings().offer;
  it('charges the founding price for the first members, then the regular price', () => {
    expect(priceNow(offer, 0)).toMatchObject({ rupees: offer.introPrice, founding: true, left: offer.introLimit });
    expect(priceNow(offer, offer.introLimit - 1).left).toBe(1);
    expect(priceNow(offer, offer.introLimit)).toMatchObject({ rupees: offer.regularPrice, founding: false, left: 0 });
  });
});

describe('payment signatures and sign-up sources', () => {
  it('accepts only a correct Razorpay signature', () => {
    const sig = createHmac('sha256', 'secret').update('order_1|pay_1').digest('hex');
    expect(validSignature('order_1|pay_1', sig, 'secret')).toBe(true);
    expect(validSignature('order_1|pay_2', sig, 'secret')).toBe(false);
    expect(validSignature('order_1|pay_1', 'short', 'secret')).toBe(false);
  });
  it('keeps only known UTM fields', () => {
    expect(sanitizeUtm({ utm_source: 'instagram', utm_content: 'reel-42', evil: 'x' })).toEqual({ utm_source: 'instagram', utm_content: 'reel-42' });
    expect(sanitizeUtm(null)).toBeNull();
  });
});

describe('free quiz bank', () => {
  it('holds only questions from the free lessons', () => {
    const all = bankQuestions();
    const f = freeQuestions(all, 2);
    expect(f.length).toBeGreaterThan(50);
    expect(f.length).toBeLessThan(all.length);
    expect(f.every((q) => /:/.test(q.key))).toBe(true);
  });
});

describe('progress sync', () => {
  it('keeps the furthest-along version of everything', () => {
    const a = { v: 1 as const, lessons: { 'm/a': { completedAt: 5, quizScore: 3, quizTotal: 6 }, 'm/b': { visitedAt: 1 } }, last: { module: 'm', lesson: 'a', title: 'A', at: 5 } };
    const b = { v: 1 as const, lessons: { 'm/a': { quizScore: 5, quizTotal: 6, visitedAt: 9 } }, last: { module: 'm', lesson: 'b', title: 'B', at: 9 } };
    const m = mergeProgress(a, b)!;
    expect(m.lessons['m/a']).toEqual({ completedAt: 5, visitedAt: 9, quizScore: 5, quizTotal: 6 });
    expect(m.lessons['m/b']).toEqual({ visitedAt: 1 });
    expect(m.last?.lesson).toBe('b');
    const s = mergeState(
      { cards: { x: { box: 1, due: 1, seen: 2 } }, missed: ['q1'], cases: { c: { best: 60, plays: 1 } }, daily: { last: 10, streak: 3, best: 3, history: { 10: true } } },
      { cards: { x: { box: 3, due: 9, seen: 5 } }, missed: ['q1', 'q2'], cases: { c: { best: 80, plays: 2 } }, daily: { last: 12, streak: 1, best: 4, history: { 12: false } } },
    );
    expect(s.cards!.x.seen).toBe(5);
    expect(s.missed).toEqual(['q1', 'q2']);
    expect(s.cases!.c).toEqual({ best: 80, plays: 2 });
    expect(s.daily).toMatchObject({ last: 12, best: 4, history: { 10: true, 12: false } });
  });
});
