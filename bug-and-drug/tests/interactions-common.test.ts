import { expect, it } from 'vitest';
import { COMMON_CHECKS, matches } from '@/components/interactions/InteractionChecker';
import { loadDrugs, loadInteractions } from '@/lib/content';

it('every one-tap common check finds a recorded interaction', () => {
  for (const [a, b] of COMMON_CHECKS) {
    const d = loadDrugs().find((x) => x.name === a);
    expect(d, a).toBeTruthy();
    expect(loadInteractions().some((r) => r.abx.includes(d!.id) && matches(r, b)), `${a} + ${b}`).toBe(true);
  }
});

it('finds interactions under the names used in India', () => {
  const rows = loadInteractions();
  const hit = (abx: string, med: string) => rows.some((r) => r.abx.includes(abx) && matches(r, med));
  for (const [abx, med] of [
    ['meropenem', 'Sodium valproate'], ['imipenem-cilastatin', 'valproate'], ['ertapenem', 'sodium valproate'], ['co-trimoxazole', 'Ciclosporin'], ['clarithromycin', 'ciclosporin'],
    ['doxycycline', 'phenobarbitone'], ['rifampicin', 'glibenclamide'], ['linezolid', 'adrenaline'], ['linezolid', 'noradrenaline'], ['linezolid', 'selegiline'], ['linezolid', 'tramadol'],
    ['ciprofloxacin', 'aminophylline'], ['gentamicin', 'vecuronium'], ['amikacin', 'suxamethonium'], ['rifampicin', 'oral contraceptive pill'], ['doxycycline', 'contraceptive'],
    ['levofloxacin', 'ondansetron'], ['ciprofloxacin', 'metformin'], ['rifampicin', 'midazolam'], ['minocycline', 'ergotamine'], ['rifampicin', 'acenocoumarol'], ['doxycycline', 'ferrous sulphate'],
  ]) expect(hit(abx, med), `${abx} + ${med}`).toBe(true);
  // and does not invent one from a few shared letters
  expect(hit('doxycycline', 'spironolactone')).toBe(false);
  expect(hit('ciprofloxacin', 'aspirin')).toBe(false); // the label excludes aspirin from its NSAID warning
});
