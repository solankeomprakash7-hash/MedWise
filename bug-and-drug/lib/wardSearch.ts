/* Ward search: short forms people actually type, mapped to ICMR entry numbers and drug ids. Names only, no advice. */
export type FinderDrug = { id: string; name: string; aka?: string; brands: string[]; cls: string };

export const DRUG_SHORT: Record<string, string> = {
  'pip-taz': 'piperacillin-tazobactam', piptaz: 'piperacillin-tazobactam', tazo: 'piperacillin-tazobactam', mero: 'meropenem',
  vanco: 'vancomycin', 'amox-clav': 'amoxicillin-clavulanate', coamox: 'amoxicillin-clavulanate', augmentin: 'amoxicillin-clavulanate',
  metro: 'metronidazole', genta: 'gentamicin',
  cipro: 'ciprofloxacin', levo: 'levofloxacin', moxi: 'moxifloxacin', azithro: 'azithromycin', doxy: 'doxycycline',
  clinda: 'clindamycin', linez: 'linezolid', teico: 'teicoplanin', cefoperazone: 'cefoperazone-sulbactam', ceftaz: 'ceftazidime',
};

/** Other names for an ICMR entry (chapter.entry). */
export const SYNDROME_ALIAS: Record<string, string> = {
  '1.1': 'ie heart valve', '2.3': 'bacterial meningitis abm', '3.1': 'auf fever undifferentiated', '3.2': 'typhoid paratyphoid', '3.4': 'septic shock',
  '4.2': 'diarrhoea diarrhea dysentery loose motions age', '4.4': 'biliary cholecystitis cholangitis liver abscess gallbladder', '4.7': 'sbp', '5.1': 'uti urinary lower dysuria', '5.2': 'uti urinary upper urosepsis kidney infection',
  '6.6': 'pid', '7.2': 'sore throat pharyngitis urti', '7.4': 'aom ear infection', '7.5': 'ear infection', '7.6': 'quinsy peritonsillar', '9.3': 'ssti skin', '9.4': 'nsti ssti', '9.6': 'boil furuncle', '9.7': 'dfi diabetic ulcer',
  '10.1': 'bone infection', '10.4': 'joint infection', '10.6': 'pji prosthetic joint', '12.3': 'aecopd copd asthma', '12.5': 'cap pneumonia lrti', '12.7': 'empyema effusion', '13.4': 'tss', '14.1': 'dog bite rabies', '17.1': 'fn neutropenic fever',
  '18.3': 'hap vap hospital pneumonia', '18.4': 'crbsi line sepsis central line', '18.5': 'cdi c diff clostridioides difficile aad', '18.6': 'uti catheter', '19.1': 'neonatal sepsis newborn',
};

/** Every word typed must start a word of the entry's name, types or other names ("cap" finds pneumonia, not "capsule"). */
export function matchSyndrome(q: string, key: string, text: string): boolean {
  const hay = ` ${text} ${SYNDROME_ALIAS[key] ?? ''}`.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const words = q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean);
  return words.length > 0 && words.every((w) => hay.includes(` ${w}`));
}

export function findDrugs(q: string, drugs: FinderDrug[]): FinderDrug[] {
  const w = q.trim().toLowerCase();
  if (w.length < 2) return [];
  const short = Object.entries(DRUG_SHORT).filter(([k]) => k.startsWith(w)).map(([, id]) => id);
  const score = (d: FinderDrug) => {
    const n = d.name.toLowerCase();
    if (short.includes(d.id) || n.startsWith(w) || d.brands.some((b) => b.toLowerCase() === w)) return 3;
    if (n.includes(w) || (d.aka ?? '').toLowerCase().includes(w)) return 2;
    return d.brands.some((b) => b.toLowerCase().includes(w)) ? 1 : 0;
  };
  return drugs.map((d) => [d, score(d)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name)).slice(0, 8).map(([d]) => d);
}
