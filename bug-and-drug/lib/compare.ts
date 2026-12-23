/* What the drug-vs-drug screen needs for every antibacterial on the matrix, read from the drug pages' data. */
import { loadDrugs } from './content';
import { getDrugPage, type Verdict } from './reference';

export type CompareDrug = {
  id: string; name: string; cls: string; aware: string; routes: string[]; summary: string;
  must: { side: string; label: string; verdict: Verdict }[];
  orgs: Record<string, { short: string; r: string }>;
  dose: string; doseHead: string; freq: string; renal: string; hepatic: string; pregnancy: string;
  tox: string[]; interactions: string[]; monitoring: string[]; quirks: string[];
};

export function compareData(): CompareDrug[] {
  return loadDrugs().flatMap((d) => {
    const p = getDrugPage(d.id);
    if (!p || !p.groups.length) return [];
    const first = p.india[0];
    return [{
      id: d.id, name: d.name, cls: p.className, aware: d.aware, routes: d.routes, summary: d.summary,
      must: p.mustKnow.map((k) => ({ side: k.side, label: k.label, verdict: k.verdict })),
      orgs: Object.fromEntries(p.groups.flatMap((g) => g.items).map((o) => [o.id, { short: o.short, r: o.shown }])),
      dose: first ? first.dose : d.doses[0]?.dose ?? '',
      doseHead: first ? first.uses.slice(0, 2).join(', ') : d.doses[0]?.setting ?? '',
      freq: (d.doses[0]?.dose ?? first?.dose ?? '').match(/once daily|once weekly|every \d+(?:–\d+)? h/)?.[0] ?? '',
      renal: d.renal_adjustment ?? '', hepatic: d.hepatic_adjustment ?? '', pregnancy: d.pregnancy ?? '',
      tox: d.toxicities, interactions: d.interactions, monitoring: d.monitoring, quirks: d.quirks,
    }];
  });
}
