/* Fuzzy search over drugs, bugs and lessons. Tolerant of shorthand and spelling slips ("pip taz", "kleb", "cipro"). */
import Fuse from 'fuse.js';

export type SearchKind = 'drug' | 'bug' | 'infection' | 'lesson';
export type SearchItem = { t: SearchKind; title: string; sub: string; href: string; keys: string[] };
export const KIND_LABEL: Record<SearchKind, string> = { drug: 'Drugs', bug: 'Bugs', infection: 'Infections', lesson: 'Lessons' };
const ORDER: SearchKind[] = ['drug', 'bug', 'infection', 'lesson'];

const norm = (s: string) => s.toLowerCase().replace(/[-/.,()]/g, ' ').replace(/\s+/g, ' ').trim();

export function makeSearcher(items: SearchItem[]) {
  const fuse = new Fuse(items.map((it) => ({ ...it, nkeys: it.keys.map(norm) })), {
    keys: [{ name: 'nkeys', weight: 1 }],
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.34,
    minMatchCharLength: 2,
  });
  return (query: string, perGroup = 4) => {
    const q = norm(query);
    if (q.length < 2) return { best: null as SearchItem | null, groups: [] as { kind: SearchKind; items: SearchItem[] }[], total: 0 };
    const hits = fuse.search(q, { limit: 40 });
    // An exact start-of-word match beats a fuzzy one ("cef" should not rank cefiderocol above cefazolin by accident).
    const ranked = hits
      .map((h) => ({ it: h.item, s: (h.score ?? 1) - (h.item.nkeys.some((k) => k.startsWith(q) || k.split(' ').some((w) => w.startsWith(q))) ? 0.3 : 0) - (h.item.nkeys.includes(q) ? 0.5 : 0) }))
      .sort((a, b) => a.s - b.s);
    // When something starts with what was typed, drop the loose fuzzy noise ("kleb" should not offer relebactam).
    const prefix = (it: (typeof hits)[number]['item']) => it.nkeys.some((k) => k.startsWith(q) || k.split(' ').some((w) => w.startsWith(q)));
    const strong = ranked.filter((r) => prefix(r.it) || r.s < 0.08);
    const kept = strong.length ? strong : ranked;
    // Groups in order, but the group holding the best match comes first.
    const order = kept.length ? [kept[0].it.t, ...ORDER.filter((k) => k !== kept[0].it.t)] : ORDER;
    const groups = order.map((kind) => ({ kind, items: kept.filter((r) => r.it.t === kind).slice(0, perGroup).map((r) => r.it as SearchItem) })).filter((g) => g.items.length);
    return { best: (kept[0]?.it as SearchItem) ?? null, groups, total: kept.length };
  };
}

/** "Did you mean" for an empty result: the closest title by a looser search. */
export function didYouMean(items: SearchItem[], query: string): SearchItem | null {
  const loose = new Fuse(items, { keys: ['title', 'keys'], threshold: 0.6, ignoreLocation: true });
  return loose.search(norm(query), { limit: 1 })[0]?.item ?? null;
}
