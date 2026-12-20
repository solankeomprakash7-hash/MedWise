/* Everything the site search can find, shared by the home page and the reference list pages. */
import type { SearchItem } from '@/components/HomeSearch';
import { loadAllDrugs, loadAmrtg, loadDrugClasses, loadOrganismGroups, loadOrganisms, loadPaediatric, loadTb } from './content';

export function searchItems(): SearchItem[] {
  const classNames = new Map(loadDrugClasses().map((c) => [c.id, c.name]));
  const groupNames = new Map(loadOrganismGroups().map((g) => [g.id, g.name]));
  const syndromes = [...new Set(loadAmrtg().map((e) => e.syndrome))].join(' ');
  const paedConditions = loadPaediatric().conditions.map((c) => c.condition).join(' ');
  return [
    ...loadAllDrugs().map((d) => ({ kind: 'drug' as const, id: d.id, name: d.name, sub: classNames.get(d.class) ?? d.class, aka: d.aka, brands: d.brands })),
    ...loadTb().filter((t) => !t.drug).map((t) => ({ kind: 'tb' as const, id: t.id, name: t.name, sub: `TB · ${t.group}`, aka: t.abbr, brands: t.brands })),
    { kind: 'page', id: 'ward', href: '/ward', name: 'Ward mode: what the guidelines recommend', sub: 'ICMR AMRTG 2025, by infection', aka: `ward empiric empirical treatment guideline ICMR ${syndromes}` },
    { kind: 'page', id: 'surgery', href: '/specialties?s=Surgery', name: 'Surgery: antibiotic by operation', sub: 'General, obs & gynae, ortho, ENT, eye', aka: 'surgical prophylaxis pre op preop LSCS caesarean cesarean hernia cholecystectomy appendicectomy hysterectomy TKR THR arthroplasty cataract surgeon' },
    { kind: 'page', id: 'obs', href: '/specialties?s=Obs%20%26%20Gynae', name: 'Obs & Gynae antibiotics', sub: 'Labour GBS, pregnancy infections, breastfeeding', aka: 'obstetrics gynaecology pregnancy pregnant breastfeeding lactation GBS labour' },
    { kind: 'page', id: 'paeds', href: '/specialties?s=Paediatrics', name: 'Paediatric and neonatal doses', sub: 'IAP, ICMR and WHO, by condition or drug', aka: `paediatric pediatric child children neonate newborn peds mg kg dose IAP ${paedConditions}` },
    { kind: 'page', id: 'ix', href: '/reference/interactions', name: 'Drug interaction checker', sub: 'Antibiotic + other medicines', aka: 'interaction interactions clash warfarin statin QT' },
    ...loadOrganisms().map((o) => ({ kind: 'org' as const, id: o.id, name: o.name, sub: groupNames.get(o.group) ?? o.group, aka: o.short !== o.name ? o.short : undefined })),
  ];
}
