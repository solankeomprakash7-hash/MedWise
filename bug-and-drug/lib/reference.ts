/* Server-side data for the drug and organism pages. */
import { cellIndex, drugsForOrganism, shownAt } from './compact';
import { loadAllDrugs, loadAmrtg, loadIndiaDoses, loadOrganisms, loadPearls, loadSettings, loadSources } from './content';
import { getCompactMatrix } from './matrixData';
import type { DisplayRating } from './ratings';

const sourceMap = () => new Map(loadSources().map((s) => [s.id, s]));

/** The real class of each drug filed under "Others", so its page never says just "Others" or calls unrelated drugs its class. */
export const FAMILY: Record<string, string> = {
  metronidazole: 'Nitroimidazoles', ornidazole: 'Nitroimidazoles', tinidazole: 'Nitroimidazoles', secnidazole: 'Nitroimidazoles',
  'co-trimoxazole': 'Folate inhibitors', trimethoprim: 'Folate inhibitors', sulfadiazine: 'Folate inhibitors',
  rifampicin: 'Rifamycins', rifaximin: 'Rifamycins', 'fosfomycin-oral': 'Phosphonics', 'fosfomycin-iv': 'Phosphonics',
  methenamine: 'Urinary antiseptic', nitrofurantoin: 'Nitrofurans', spectinomycin: 'Aminocyclitols', 'quinupristin-dalfopristin': 'Streptogramins',
  chloramphenicol: 'Amphenicols', fidaxomicin: 'Macrocyclic antibiotic', 'fusidic-acid': 'Fusidane (steroid antibacterial)', daptomycin: 'Lipopeptides', lefamulin: 'Pleuromutilins',
};

export function getDrugPage(id: string) {
  const drug = loadAllDrugs().find((d) => d.id === id);
  if (!drug) return null;
  const m = getCompactMatrix();
  const { showDraftRatings } = loadSettings();
  const di = m.drugs.findIndex((d) => d.id === id);
  // Drugs off the matrix (antivirals, antifungals, eye drops) have no coverage cells.
  const groups = di < 0 ? [] : m.groups.map((g) => ({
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
  const sources = sourceMap();
  return {
    drug,
    className: FAMILY[drug.id] ?? m.classes.find((c) => c.id === drug.class)?.name ?? drug.class,
    groups,
    mustKnow: mustKnow(groups),
    india: indiaDoses(id),
    indiaSource: sources.get('ncdc-icmr-2025'),
    pearls: loadPearls().filter((p) => p.drugs.includes(id)).map((p) => ({ ...p, names: p.drugs.map((d) => m.drugs.find((x) => x.id === d)?.name ?? d) })),
    sources: drug.sources.map((s) => sources.get(s)).filter((s) => !!s),
    icmr: [...new Map(loadAmrtg().filter((e) => e.drugs_mentioned.includes(id)).map((e) => [`${e.chapter_no}.${e.entry_no}`, { key: `${e.chapter_no}.${e.entry_no}`, name: e.syndrome.replace(/\s*\(.*\)$/, '') }])).values()],
    doseSource: drug.dose_source ? sources.get(drug.dose_source) : undefined,
    sameClass: loadAllDrugs().filter((d) => d.class === drug.class && FAMILY[d.id] === FAMILY[id] && d.id !== id).map((d) => ({ id: d.id, name: d.name, aware: d.aware, routes: d.routes, sub: d.routes.join(' · ') })),
    showDrafts: showDraftRatings,
    intrinsic: intrinsicGaps(groups),
    comboNames: Object.fromEntries(m.drugs.map((d) => [d.id, d.name])),
  };
}

/** The drug's doses in the Indian national guideline, one entry per distinct dose with every condition it is given for;
 *  the dose used for the most conditions comes first. */
export function indiaDoses(id: string) {
  const byDose = new Map<string, string[]>();
  for (const r of loadIndiaDoses()) if (r.drug === id) byDose.set(r.dose, [...(byDose.get(r.dose) ?? []), r.use]);
  // the data keeps the guideline chapter, "(1.1)", for checking; readers do not need it
  return [...byDose].map(([dose, uses]) => ({ dose, uses: [...new Set(uses.map((u) => u.replace(/\s*\(\d+\.\d+(?:, \d+\.\d+)*\)$/, '')))] })).sort((a, b) => b.uses.length - a.uses.length);
}

/* The coverage questions a ward doctor actually asks, each answered from the matrix ratings of the organisms that stand for it. */
const MUST_KNOW: { side: string; label: string; orgs: string[] }[] = [
  { side: 'Gram-positive', label: 'Streptococci', orgs: ['streptococcus-pyogenes', 'streptococcus-pneumoniae'] },
  { side: 'Gram-positive', label: 'MSSA', orgs: ['mssa'] },
  { side: 'Gram-positive', label: 'MRSA', orgs: ['mrsa'] },
  { side: 'Gram-positive', label: 'Enterococcus', orgs: ['enterococcus-faecalis'] },
  { side: 'Gram-negative', label: 'E. coli and Klebsiella', orgs: ['escherichia-coli', 'klebsiella-pneumoniae'] },
  { side: 'Gram-negative', label: 'ESBL producers', orgs: ['esbl-e-coli', 'esbl-k-pneumoniae'] },
  { side: 'Gram-negative', label: 'Carbapenem-resistant (CRE)', orgs: ['cre-kpc', 'cre-oxa-48', 'cre-ndm'] },
  { side: 'Gram-negative', label: 'Pseudomonas', orgs: ['pseudomonas-aeruginosa'] },
  { side: 'Gram-negative', label: 'Acinetobacter', orgs: ['acinetobacter-baumannii'] },
  { side: 'Others', label: 'Gut anaerobes (B. fragilis)', orgs: ['bacteroides-fragilis'] },
  { side: 'Others', label: 'Atypicals', orgs: ['mycoplasma-pneumoniae', 'legionella-pneumophila', 'chlamydia-pneumoniae'] },
];
export type Verdict = 'yes' | 'partly' | 'no' | 'unknown';

/** yes: every organism that stands for the group is reliably covered; no: none is covered at all; partly: anything between. */
export function verdictOf(ratings: DisplayRating[]): Verdict {
  const known = ratings.filter((r) => r !== 'unreviewed');
  if (!known.length) return 'unknown';
  if (known.length === ratings.length && known.every((r) => r === 'preferred' || r === 'active')) return 'yes';
  return known.every((r) => r === 'not_active') ? 'no' : 'partly';
}

function mustKnow(groups: { items: { id: string; short: string; shown: DisplayRating; reason: string }[] }[]) {
  const all = new Map(groups.flatMap((g) => g.items).map((x) => [x.id, x]));
  return MUST_KNOW.map((k) => {
    const orgs = k.orgs.map((id) => all.get(id)).filter((x) => !!x);
    return { ...k, orgs, verdict: verdictOf(orgs.map((o) => o.shown)) };
  });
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
