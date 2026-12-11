import { describe, expect, it } from 'vitest';
import { buildReport, campaignOf, dayRange, sourceOf } from '@/lib/adminReport';
import { parseEvent, questionKey, sourceLabel } from '@/lib/server/analytics';
import { bankQuestions } from '@/lib/practiceData';
import { drugCard, lessonCard, organismCard } from '@/lib/ogCards';
import { loadModules } from '@/lib/content';

const base = { today: '2026-12-11', days: 7, totalUsers: 0, paidUsers: 0, payments: [], daily: [], lessonsDone: {}, seen: {}, missed: {}, questions: new Map(), foundingSold: 0 };

describe('Admin report', () => {
  it('counts sign-ups by India day and ignores older ones', () => {
    const r = buildReport({ ...base, recentUsers: [
      { joined: '2026-12-10T20:00:00Z' }, // 11 Dec in India
      { joined: '2026-12-11T05:00:00Z' },
      { joined: '2026-11-01T05:00:00Z' },
    ] });
    expect(r.range).toEqual(dayRange('2026-12-11', 7));
    expect(r.signups.at(-1)).toMatchObject({ day: '2026-12-11', signups: 2 });
    expect(r.signups30).toBe(2);
  });

  it('credits sign-ups, payments and revenue to their first-touch source and Reel', () => {
    const ig = { utm_source: 'Instagram', utm_campaign: 'reel-esbl' };
    const r = buildReport({ ...base,
      recentUsers: [{ joined: '2026-12-11T05:00:00Z', utm: ig }, { joined: '2026-12-11T05:00:00Z', utm: { ref: 'www.whatsapp.com' } }, { joined: '2026-12-11T05:00:00Z' }],
      payments: [{ amount: 49_900, paidAt: '2026-12-11T06:00:00Z', utm: ig }, { amount: 99_900, paidAt: '2025-01-01T00:00:00Z' }],
      daily: [{ id: '2026-12-11', visits: 10, src: { instagram: 7, direct: 3 } }],
    });
    const igRow = r.sources.find((s) => s.source === 'instagram')!;
    expect(igRow).toMatchObject({ visits: 7, signups: 1, payments: 1, revenue: 499 });
    expect(r.sources.find((s) => s.source === 'whatsapp.com')?.signups).toBe(1);
    expect(r.revenue).toBe(1498);
    expect(r.revenue30).toBe(499);
    expect(r.campaigns[0]).toMatchObject({ campaign: 'reel-esbl', signups: 1, payments: 1 });
    expect(sourceOf(undefined)).toBe('direct');
    expect(campaignOf({ utm_campaign: 'a', utm_content: 'b' })).toBe('a / b');
  });

  it('ranks the most-missed questions', () => {
    const r = buildReport({ ...base, recentUsers: [], seen: { a: 10, b: 4 }, missed: { a: 3, b: 4 } });
    expect(r.mostMissed.map((q) => q.key)).toEqual(['b', 'a']);
    expect(r.mostMissed[0].rate).toBe(1);
  });
});

describe('Anonymous counters', () => {
  const q = bankQuestions().find((x) => x.module && x.lesson)!;
  it('accepts real lessons and questions only', () => {
    const m = loadModules()[0];
    expect(parseEvent({ e: 'lesson', key: `${m.id}/${m.lessons[0].slug}` })).not.toBeNull();
    expect(parseEvent({ e: 'lesson', key: 'nope/nope' })).toBeNull();
    expect(parseEvent({ e: 'answer', q: q.key, right: false })).toEqual({ e: 'answer', q: q.key, right: false });
    expect(parseEvent({ e: 'answer', q: 'made-up', right: true })).toBeNull();
    expect(parseEvent({ e: 'hack' })).toBeNull();
  });
  it('maps a lesson-page question to its quiz-bank key', () => {
    expect(questionKey(`${q.module}/${q.lesson}#${q.key.split(':')[1]}`)).toBe(q.key);
  });
  it('cleans visit sources', () => {
    expect(sourceLabel('Instagram')).toBe('instagram');
    expect(sourceLabel('www.Google.com')).toBe('google-com');
    expect(sourceLabel('<script>')).toBe('-script-');
  });
});

describe('Link previews', () => {
  it('has text for every page type', () => {
    const m = loadModules()[0];
    expect(lessonCard(m.id, m.lessons[0].slug)?.title).toBe(m.lessons[0].title);
    expect(drugCard('meropenem')?.strip?.length).toBeGreaterThan(40);
    expect(organismCard('streptococcus-pyogenes')?.list?.length).toBeGreaterThan(0);
    expect(organismCard('klebsiella-pneumoniae')?.list).toEqual([]);
  });
});
