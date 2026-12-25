import type { CompactMatrix } from './compact';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Drugs (generic, other name or Indian brand) and bugs matching what was typed; names that start with it come first. */
export function lookupHits(m: CompactMatrix, words: Record<string, string>, query: string): { drugs: CompactMatrix['drugs']; orgs: CompactMatrix['orgs'] } {
  const q = norm(query);
  if (!q) return { drugs: [], orgs: [] };
  const rank = (name: string, all: string) => (norm(name).startsWith(q) ? 0 : ` ${norm(all)}`.includes(` ${q}`) ? 1 : q.length > 2 && norm(all).includes(q) ? 2 : 9);
  const find = <T,>(list: T[], name: (x: T) => string, all: (x: T) => string) =>
    list.map((x) => ({ x, r: rank(name(x), all(x)) })).filter((h) => h.r < 9).sort((a, b) => a.r - b.r).map((h) => h.x);
  return {
    drugs: find(m.drugs, (d) => d.name, (d) => `${d.name} ${words[d.id] ?? ''}`),
    orgs: find(m.orgs, (o) => o.short, (o) => `${o.name} ${o.short}`),
  };
}
