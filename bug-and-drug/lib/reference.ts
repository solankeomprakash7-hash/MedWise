/* Server-side data for the drug and organism pages. */
import { cellIndex, drugBreadth, drugsForOrganism, shownAt } from './compact';
import { loadDrugs, loadOrganisms, loadPearls, loadSettings, loadSources } from './content';
import { getCompactMatrix } from './matrixData';
import type { DisplayRating } from './ratings';

const sourceMap = () => new Map(loadSources().map((s) => [s.id, s]));

export function getDrugPage(id: string) {
  const drug = loadDrugs().find((d) => d.id === id);
  if (!drug) return null;
  const m = getCompactMatrix();
  const { showDraftRatings } = loadSettings();
  const di = m.drugs.findIndex((d) => d.id === id);
  const breadth = drugBreadth(m);
  const groups = m.groups.map((g) => ({
    id: g.id,
    name: g.name,
    items: m.orgs
      .map((o, oi) => ({ o, oi }))
      .filter(({ o }) => o.group === g.id)
      .map(({ o, oi }) => {
        const i = cellIndex(m, di, oi);
        return { id: o.id, short: o.short, name: o.name, shown: shownAt(m, i, showDraftRatings) as DisplayRating, reason: m.reasons[m.reason[i]] };
      }),
  }));
  const counts: Partial<Record<DisplayRating, number>> = {};
  groups.forEach((g) => g.items.forEach((x) => { counts[x.shown] = (counts[x.shown] ?? 0) + 1; }));
  const sources = sourceMap();
  return {
    drug,
    className: m.classes.find((c) => c.id === drug.class)?.name ?? drug.class,
    groups,
    counts,
    breadth: breadth[di],
    breadthRank: breadth.filter((b) => b < breadth[di]).length,
    totalOrgs: m.orgs.length,
    pearls: loadPearls().filter((p) => p.drugs.includes(id)).map((p) => ({ ...p, names: p.drugs.map((d) => m.drugs.find((x) => x.id === d)?.name ?? d) })),
    sources: drug.sources.map((s) => sources.get(s)).filter((s) => !!s),
    doseSource: drug.dose_source ? sources.get(drug.dose_source) : undefined,
    sameClass: loadDrugs().filter((d) => d.class === drug.class && d.id !== id).map((d) => ({ id: d.id, name: d.name, aware: d.aware, routes: d.routes, sub: d.routes.join(' · ') })),
    showDrafts: showDraftRatings,
    intrinsic: intrinsicGaps(groups),
    comboNames: Object.fromEntries(m.drugs.map((d) => [d.id, d.name])),
  };
}

/** Organisms this drug never covers by nature, read from the matrix: cells rated not active whose reason says intrinsic.
 *  Grouped by the reason, so 'Gram-negatives keep this drug out' lists all of them once. */
function intrinsicGaps(groups: { items: { id: string; short: string; shown: DisplayRating; reason: string }[] }[]) {
  const byWhy = new Map<string, { id: string; short: string }[]>();
  for (const g of groups) for (const x of g.items) {
    if (x.shown !== 'not_active' || !/intrinsic/i.test(x.reason ?? '')) continue;
    const why = x.reason.replace(/^intrinsic(ally)? resistan(ce|t)\s*[:.]?\s*/i, '').replace(/^\((.*)\)\.?$/, '$1').trim();
    // A bare name such as 'Acinetobacter baumannii' reads better as a sentence
    const key = /[.:]|\s(is|are|has|have|lack|keep|bind|excludes?)\s/i.test(why) ? why.charAt(0).toUpperCase() + why.slice(1) : `Built-in resistance in ${why.replace(/\.$/, '')}.`;
    byWhy.set(key, [...(byWhy.get(key) ?? []), { id: x.id, short: x.short }]);
  }
  return [...byWhy].map(([why, orgs]) => ({ why, orgs })).sort((a, b) => b.orgs.length - a.orgs.length);
}

export function getOrganismPage(id: string) {
  const orgs = loadOrganisms();
  const org = orgs.find((o) => o.id === id);
  if (!org) return null;
  const m = getCompactMatrix();
  const { showDraftRatings } = loadSettings();
  const oi = m.orgs.findIndex((o) => o.id === id);
  const ranked = drugsForOrganism(m, oi, showDraftRatings).map((x) => {
    const i = cellIndex(m, x.di, oi);
    return { id: x.drug.id, name: x.drug.name, aware: x.drug.aware, shown: x.shown, breadth: x.breadth, reason: m.reasons[m.reason[i]], india: m.india[i] };
  });
  const notActive = m.drugs.filter((_, di) => shownAt(m, cellIndex(m, di, oi), showDraftRatings) === 'not_active').map((d) => ({ id: d.id, name: d.name }));
  const parent = org.phenotype_of;
  const related = orgs
    .filter((o) => o.id !== id && ((parent && (o.id === parent || o.phenotype_of === parent)) || o.phenotype_of === id))
    .map((o) => ({ id: o.id, short: o.short }));
  const sources = sourceMap();
  return {
    org,
    groupName: m.groups.find((g) => g.id === org.group)?.name ?? org.group,
    ranked,
    notActive,
    unreviewedCount: m.drugs.filter((_, di) => shownAt(m, cellIndex(m, di, oi), showDraftRatings) === 'unreviewed').length,
    related,
    sources: org.sources.map((s) => sources.get(s)).filter((s) => !!s),
    showDrafts: showDraftRatings,
  };
}

export function getReferenceIndex() {
  const m = getCompactMatrix();
  return {
    classes: m.classes.map((c) => ({ ...c, drugs: m.drugs.filter((d) => d.cls === c.id) })),
    groups: m.groups.map((g) => ({ ...g, orgs: m.orgs.filter((o) => o.group === g.id) })),
  };
}
