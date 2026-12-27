import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { clip } from '@/lib/seo';
import { lessonLinks } from '@/lib/lesson';
import { loadCases, loadModules } from '@/lib/content';
import { lessonPublic } from '@/lib/publicPages';

describe('search engines', () => {
  const urls = sitemap().map((x) => x.url);
  it('lists each page once, and never a locked lesson, locked case or private page', () => {
    expect(new Set(urls).size).toBe(urls.length);
    for (const m of loadModules()) m.lessons.forEach((l, i) => expect(urls.some((u) => u.endsWith(`/learn/${m.id}/${l.slug}`))).toBe(lessonPublic(m, i)));
    for (const c of loadCases()) expect(urls.some((u) => u.endsWith(`/case-simulator/${c.id}`))).toBe(c.free);
    expect(urls.filter((u) => /\/(admin|me|account|login|design|waitlist|links|ward\/drugs)\b/.test(u))).toEqual([]);
  });
  it('cuts descriptions at a word', () => {
    expect(clip('short text')).toBe('short text');
    const c = clip('ceftriaxone '.repeat(40));
    expect(c.length).toBeLessThanOrEqual(158);
    expect(c.endsWith('ceftriaxone…')).toBe(true);
  });
  it('links a lesson to the drugs and bugs it names', () => {
    const hrefs = lessonLinks('how-bugs-fight-back', 'l03-esbl').map((l) => l.href);
    expect(hrefs).toContain('/reference/drugs/meropenem');
    expect(hrefs).toContain('/reference/organisms/esbl-e-coli');
  });
});
