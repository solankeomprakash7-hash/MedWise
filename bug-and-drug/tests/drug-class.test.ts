import { expect, it } from 'vitest';
import who from './fixtures/who-aware-2025.json';
import { loadAllDrugs, loadDrugClasses } from '@/lib/content';
import { BETA_LACTAM_CLASSES } from '@/lib/amrtg';
import { FAMILY } from '@/lib/reference';

/* Every drug's class and AWaRe group against WHO's own 2025 table (who.int B09489), so a misfiled drug fails here. */
const OK: Record<string, RegExp> = {
  penicillins: /^Penicillins$|^Beta-lactam\/beta-lactamase-inhibitor/, cephalosporins: /cephalosporins$/, carbapenems: /^Carbapenems$/, penems: /^Penems$/, monobactams: /^Monobactams$/,
  'newer-bl-bli': /cephalosporins$|^Carbapenems$|^Monobactam\/beta/, aminoglycosides: /^Aminoglycosides$/, fluoroquinolones: /uinolones$/, macrolides: /^(Macrolides|Lincosamides)$/,
  tetracyclines: /^(Tetracyclines|Glycylcyclines)$/, glycopeptides: /^Glycopeptides$/, oxazolidinones: /^Oxazolidinones$/, polymyxins: /^Polymyxins$/,
  others: /^(Imidazoles|Aminocyclitols|Streptogramins|Nitrofuran-derivatives|Phosphonics|Sulfonamide|Trimethoprim|Amphenicols|Rifamycins|Macrolides|Steroid|Lipopeptides|Pleuromutilin)/,
};
// Not in WHO's table; each says so on its page.
const NOT_IN_WHO = ['cefoperazone-sulbactam', 'sulbactam-durlobactam', 'cefepime-enmetazobactam', 'cefepime-zidebactam', 'methenamine', 'gatifloxacin', 'besifloxacin'];
const antibacterial = new Set(loadDrugClasses().filter((c) => c.domain === 'antibacterial').map((c) => c.id));
const drugs = loadAllDrugs().filter((d) => antibacterial.has(d.class));

it.each(drugs.map((d) => [d.id, d] as const))('%s: class and AWaRe group match WHO', (id, d) => {
  const row = (who as Record<string, string[]>)[id];
  if (!row) {
    expect(NOT_IN_WHO).toContain(id);
    expect(d.aware).toBe('Not classified');
    expect(d.aware_note).toBeTruthy();
    return;
  }
  expect(row[0]).toMatch(OK[d.class]);
  expect(d.aware).toBe(row[1]);
});

it('every drug under "Others" shows its real class', () => {
  expect(drugs.filter((d) => d.class === 'others' && !FAMILY[d.id]).map((d) => d.id)).toEqual([]);
});

it('penems still count as β-lactams for the allergy warning', () => expect(BETA_LACTAM_CLASSES).toContain('penems'));
