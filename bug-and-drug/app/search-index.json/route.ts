/* The search index, built once at build time and fetched only when someone opens search (keeps every page light). */
import { loadDrugClasses, loadDrugs, loadModules, loadOrganismGroups, loadOrganisms, read } from '@/lib/content';
import type { SearchItem } from '@/lib/search';

export const dynamic = 'force-static';

export function GET() {
  const aliases = read('data/search-aliases.json') as Record<string, string[] | string>;
  const alias = (id: string) => (Array.isArray(aliases[id]) ? (aliases[id] as string[]) : []);
  const classes = Object.fromEntries(loadDrugClasses().map((c) => [c.id, c.name]));
  const groups = Object.fromEntries(loadOrganismGroups().map((g) => [g.id, g.name]));
  const items: SearchItem[] = [
    ...loadDrugs().map((d) => ({ t: 'drug' as const, title: d.name, sub: `${classes[d.class] ?? d.class} · ${d.aware}`, href: `/reference/drugs/${d.id}`, keys: [d.name, d.name.replace(/-/g, ' '), ...alias(d.id)] })),
    ...loadOrganisms().map((o) => ({ t: 'bug' as const, title: o.name, sub: `${groups[o.group] ?? o.group}`, href: `/reference/organisms/${o.id}`, keys: [o.name, o.short, ...alias(o.id)] })),
    ...loadModules().flatMap((m) => m.lessons.map((l) => ({ t: 'lesson' as const, title: l.title, sub: m.title, href: `/learn/${m.id}/${l.slug}`, keys: [l.title, l.subtitle ?? ''] }))),
  ];
  return Response.json(items);
}
