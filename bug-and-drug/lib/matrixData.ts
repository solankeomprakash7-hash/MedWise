/* Server-side: builds the matrix data from the files, in class order and organism-group order. */
import { loadCoverage, loadDrugClasses, loadDrugs, loadOrganismGroups, loadOrganisms, loadSources } from './content';
import { indexCoverage, type MatrixData } from './matrix';

export function getMatrixData(): MatrixData {
  const classes = loadDrugClasses();
  const groups = loadOrganismGroups();
  const classOrder = new Map(classes.map((c) => [c.id, c.order]));
  const groupOrder = new Map(groups.map((g) => [g.id, g.order]));
  const drugs = loadDrugs()
    .map((d, i) => ({ d, i }))
    .sort((a, b) => (classOrder.get(a.d.class)! - classOrder.get(b.d.class)!) || a.i - b.i)
    .map(({ d }) => ({ id: d.id, name: d.name, classId: d.class, className: classes.find((c) => c.id === d.class)!.name, aware: d.aware }));
  const orgs = loadOrganisms()
    .map((o, i) => ({ o, i }))
    .sort((a, b) => (groupOrder.get(a.o.group)! - groupOrder.get(b.o.group)!) || a.i - b.i)
    .map(({ o }) => ({ id: o.id, short: o.short, name: o.name, groupId: o.group, groupName: groups.find((g) => g.id === o.group)!.name }));
  return { drugs, orgs, cells: indexCoverage(loadCoverage()) };
}

export const sourceShortNames = (): Record<string, string> => Object.fromEntries(loadSources().map((s) => [s.id, s.short]));
