/* npm run review:export  →  REVIEW-SHEET.csv (open in Excel or Google Sheets). */
import fs from 'node:fs';
import { loadCoverage, loadDrugClasses, loadDrugs, loadOrganismGroups, loadOrganisms } from '../lib/content';
import { REVIEW_COLUMNS, ratingLabel, toCsv } from '../lib/review';

const drugs = loadDrugs(), orgs = loadOrganisms(), classes = loadDrugClasses(), groups = loadOrganismGroups();
const D = new Map(drugs.map((d, i) => [d.id, { ...d, i }]));
const O = new Map(orgs.map((o, i) => [o.id, { ...o, i }]));
const C = new Map(classes.map((c) => [c.id, c]));
const G = new Map(groups.map((g) => [g.id, g]));

const cells = loadCoverage().slice().sort((a, b) => {
  const oa = O.get(a.organism)!, ob = O.get(b.organism)!, da = D.get(a.drug)!, db = D.get(b.drug)!;
  return G.get(oa.group)!.order - G.get(ob.group)!.order || oa.i - ob.i || C.get(da.class)!.order - C.get(db.class)!.order || da.i - db.i;
});

const rows = cells.map((c, n) => {
  const d = D.get(c.drug)!, o = O.get(c.organism)!;
  return [n + 1, G.get(o.group)!.name, o.name, o.id, C.get(d.class)!.name, d.name, d.id, d.aware,
    ratingLabel(c.rating), c.reason, c.india_note ?? '', c.source, c.review_note ?? '', c.reviewed ? 'yes' : 'no',
    '', '', '', '', '', '', ''];
});
fs.writeFileSync('REVIEW-SHEET.csv', toCsv([REVIEW_COLUMNS, ...rows]));
const flagged = cells.filter((c) => c.review_note).length;
console.log(`REVIEW-SHEET.csv written: ${rows.length} cells (${cells.filter((c) => !c.reviewed).length} not yet reviewed, ${flagged} flagged with a note).`);
