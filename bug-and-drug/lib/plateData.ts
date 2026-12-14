/* Data for the agar plate tool: ten organisms that grow on an ordinary plate, twelve discs a ward actually reaches for.
   Only what the matrix itself would show: unreviewed cells never reach the plate. */
import type { PlateData } from '@/components/plate/AgarPlate';
import { loadCoverage, loadDrugs, loadOrganisms, loadSettings } from './content';
import { displayRating } from './ratings';

const PLATE_ORGS = ['esbl-e-coli', 'escherichia-coli', 'esbl-k-pneumoniae', 'pseudomonas-aeruginosa', 'acinetobacter-baumannii', 'mssa', 'mrsa', 'enterococcus-faecalis', 'streptococcus-pneumoniae', 'salmonella-typhi'];
const PLATE_DISCS: [string, string, string][] = [
  ['ampicillin', 'AMP', 'Ampicillin'], ['amoxicillin-clavulanate', 'AMC', 'Amox-clav'], ['ceftriaxone', 'CRO', 'Ceftriaxone'], ['piperacillin-tazobactam', 'TZP', 'Pip-taz'],
  ['meropenem', 'MEM', 'Meropenem'], ['amikacin', 'AK', 'Amikacin'], ['ciprofloxacin', 'CIP', 'Ciprofloxacin'], ['nitrofurantoin', 'NIT', 'Nitrofurantoin'],
  ['vancomycin', 'VA', 'Vancomycin'], ['linezolid', 'LZD', 'Linezolid'], ['doxycycline', 'DO', 'Doxycycline'], ['colistin', 'CL', 'Colistin'],
];

export function plateData(): PlateData {
  const settings = loadSettings();
  const drugs = loadDrugs();
  const orgs = loadOrganisms();
  return {
    drugs: PLATE_DISCS.map(([id, code, short]) => ({ id, code, short, name: drugs.find((d) => d.id === id)!.name })),
    orgs: PLATE_ORGS.map((id) => { const o = orgs.find((x) => x.id === id)!; return { id, short: o.short, name: o.name }; }),
    cells: Object.fromEntries(
      loadCoverage()
        .filter((c) => PLATE_ORGS.includes(c.organism) && PLATE_DISCS.some(([d]) => d === c.drug) && displayRating(c, settings.showDraftRatings) !== 'unreviewed')
        .map((c) => [`${c.drug}|${c.organism}`, { rating: c.rating, reason: c.reason }]),
    ),
  };
}
