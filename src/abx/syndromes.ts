/* MedWise Antibiotics: the syndromic pathways.
   Each syndrome is split into scenarios (setting and severity). Each scenario follows the same chain:
   who it is → likely organisms → what the regimen must cover → the regimen (India first, then international) → why it works → review.
   Indian regimens and doses are quoted from the NCDC–ICMR National Treatment Guidelines v2.0 (2025) unless marked otherwise. */

import type { OrgId } from './data';
import type { SourceId } from './sources';

export interface Organism { name: string; org?: OrgId; note?: string }
export interface Regimen {
  /** Display name in the coverage grid when the drug list stands in for another (e.g. cefotaxime shown on ceftriaxone's row) */
  name?: string;
  /** What to give, with doses, as the guideline writes it */
  text: string;
  /** Explorer drug ids in this regimen, for the coverage check */
  abx: string[];
}
export interface Scenario {
  id: string;
  label: string;          // short chip label: "OPD, no comorbidity"
  title: string;
  who: string;            // who belongs here
  organisms: Organism[];
  mustCover: OrgId[];
  first: Regimen[];
  alt?: Regimen[];
  /** Additions for a stated reason; `covers` names the groups the addition is for (shown as columns) */
  add?: { when: string; text: string; abx: string[]; covers?: OrgId[] }[];
  duration?: string;
  src: SourceId[];
  intl?: { src: SourceId; points: string[] };
  pearls: string[];
}
export interface Syndrome {
  id: string;
  name: string;
  system: string;
  blurb: string;
  reasoning: string[];    // the logic to learn before the scenarios
  scenarios: Scenario[];
  review: string[];       // what to do at 48–72 h
}

const PNEUMO: Organism = { name: 'Streptococcus pneumoniae', org: 'strep', note: 'The commonest bacterial cause in every setting' };
const HIB: Organism = { name: 'Haemophilus influenzae', note: 'Often beta-lactamase producing: amoxicillin alone may miss it' };
const ATYP: Organism = { name: 'Mycoplasma, Chlamydophila', org: 'atyp', note: 'No cell wall: beta-lactams do not work' };
const LEGION: Organism = { name: 'Legionella', org: 'atyp', note: 'Matters in severe disease: covered by a macrolide or doxycycline' };
const VIRUS: Organism = { name: 'Respiratory viruses', note: 'Influenza, RSV, SARS-CoV-2: no antibacterial covers them' };

export const SYNDROMES: Syndrome[] = [
  /* ───────────────────────── Community-acquired pneumonia ───────────────────────── */
  {
    id: 'cap',
    name: 'Community-acquired pneumonia',
    system: 'Lower respiratory tract',
    blurb: 'Pneumonia acquired outside hospital: decide where to treat it, then cover pneumococcus and the atypicals, and add MRSA or Pseudomonas cover only for a reason.',
    reasoning: [
      'Severity decides the setting: outpatient, ward or ICU. Direct ICU admission for shock needing vasopressors or respiratory failure needing ventilation (ATS/IDSA 2019).',
      'S. pneumoniae is the target in every setting. Atypicals (Mycoplasma, Chlamydophila, Legionella) are why a macrolide or doxycycline is added once the patient is sick enough to be admitted.',
      'Beta-lactams kill pneumococcus but not atypicals; macrolides and doxycycline cover atypicals but pneumococcal resistance to macrolides is common. So admitted patients get both.',
      'S. aureus and Gram-negative bacilli rise in the ICU and with comorbidity. MRSA and Pseudomonas are covered only when there is a risk factor, not because the patient is in the ICU.',
      'The national guideline does not list respiratory fluoroquinolones (levofloxacin, moxifloxacin) for CAP. They are also active against TB, so empiric use can mask TB and delay its diagnosis.',
    ],
    scenarios: [
      {
        id: 'opd', label: 'OPD, no comorbidity', title: 'Outpatient, previously healthy',
        who: 'Well enough for home treatment, with no chronic heart, lung, liver or kidney disease, diabetes, alcoholism, malignancy or asplenia.',
        organisms: [PNEUMO, ATYP, HIB, VIRUS],
        mustCover: ['strep'],
        first: [{ text: 'Amoxicillin 1 g q8h for 5–7 days', abx: ['ampicillin'] }],
        alt: [
          { text: 'Azithromycin 500 mg OD or clarithromycin 500 mg BD', abx: ['azithromycin'] },
          { text: 'Doxycycline 100 mg BD, for 5–7 days', abx: ['doxycycline'] },
        ],
        duration: '5–7 days.',
        src: ['ntg2025'],
        intl: { src: 'cap2019', points: [
          'Amoxicillin 1 g three times daily (strong recommendation), or doxycycline 100 mg twice daily.',
          'A macrolide alone only where pneumococcal resistance to macrolides is below 25%.',
          'Amoxicillin is recommended despite not covering atypicals: trials show it works for non-severe CAP.',
        ] },
        pearls: [
          'Amoxicillin does not cover atypicals, and that is accepted here: ATS/IDSA 2019 recommends it on trial evidence of efficacy despite that gap.',
          'The dose is high (1 g, three times a day) to reach pneumococci with reduced penicillin susceptibility.',
        ],
      },
      {
        id: 'opd-comorbid', label: 'OPD, with comorbidity', title: 'Outpatient with comorbidity',
        who: 'Managed at home, but with chronic heart, lung, liver or kidney disease, diabetes, alcoholism, malignancy or asplenia.',
        organisms: [PNEUMO, HIB, { name: 'Moraxella catarrhalis', note: 'Beta-lactamase producing; common in COPD' }, ATYP, { name: 'S. aureus and Gram-negative bacilli', org: 'mssa', note: 'More common with comorbidity such as COPD' }],
        mustCover: ['strep', 'atyp', 'mssa'],
        first: [
          { text: 'Amoxicillin-clavulanate 1 g BD + doxycycline 100 mg BD', abx: ['amox-clav', 'doxycycline'] },
          { text: 'Amoxicillin-clavulanate 1 g BD + azithromycin 500 mg OD', abx: ['amox-clav', 'azithromycin'] },
        ],
        alt: [{ text: 'Cefuroxime 500 mg BD (or cefpodoxime 200 mg BD) + azithromycin 500 mg OD or doxycycline 100 mg BD', abx: ['cefuroxime', 'azithromycin'] }],
        duration: '5–7 days.',
        src: ['ntg2025'],
        intl: { src: 'cap2019', points: [
          'Amoxicillin-clavulanate or a cephalosporin (cefpodoxime or cefuroxime) plus a macrolide or doxycycline.',
          'Or a respiratory fluoroquinolone alone (levofloxacin 750 mg or moxifloxacin 400 mg daily). The Indian guideline does not list this option.',
        ] },
        pearls: [
          'Clavulanate is added because H. influenzae and Moraxella, common with COPD, make beta-lactamase.',
          'A patient who took one antibiotic class recently should get a different class (ATS/IDSA 2019).',
        ],
      },
      {
        id: 'ward', label: 'Ward', title: 'Admitted to the ward (non-severe)',
        who: 'Needs admission but not the ICU, and has no risk factors for MRSA or Pseudomonas.',
        organisms: [PNEUMO, ATYP, LEGION, HIB, VIRUS],
        mustCover: ['strep', 'atyp'],
        first: [
          { text: 'Ceftriaxone 2 g IV OD + azithromycin 500 mg daily', abx: ['ceftriaxone', 'azithromycin'] },
          { text: 'Ceftriaxone 2 g IV OD + doxycycline 100 mg q12h', abx: ['ceftriaxone', 'doxycycline'] },
        ],
        alt: [
          { text: 'Cefotaxime 1–2 g IV TDS + azithromycin or doxycycline', abx: ['ceftriaxone', 'azithromycin'], name: 'Cefotaxime + Azithromycin' },
          { text: 'Amoxicillin-clavulanate 1.2 g IV q8h + azithromycin 500 mg daily or doxycycline 100 mg q12h', abx: ['amox-clav', 'azithromycin'] },
        ],
        duration: '5–7 days; may stop by day 5 once clinically stable (afebrile 48 hours, haemodynamically stable, no abscess or effusion).',
        src: ['ntg2025'],
        intl: { src: 'cap2019', points: [
          'A beta-lactam (ampicillin-sulbactam, cefotaxime, ceftriaxone or ceftaroline) plus a macrolide (strong recommendation, high quality of evidence).',
          'Or a respiratory fluoroquinolone alone. Beta-lactam plus doxycycline is a weaker, conditional option.',
          'Do not add anaerobic cover for suspected aspiration unless lung abscess or empyema is suspected.',
        ] },
        pearls: [
          'Ceftriaxone covers pneumococcus and H. influenzae; azithromycin or doxycycline covers the atypicals. Neither drug alone covers both.',
          'Pneumonia not resolving in 2 weeks: rule out TB (NCDC–ICMR 2025).',
        ],
      },
      {
        id: 'icu', label: 'ICU', title: 'Severe CAP in the ICU',
        who: 'Shock needing vasopressors, respiratory failure needing ventilation, or several IDSA/ATS minor severity criteria. No risk factors for Pseudomonas.',
        organisms: [PNEUMO, { name: 'Staphylococcus aureus', org: 'mssa' }, LEGION, { name: 'Gram-negative bacilli', org: 'ent' }, HIB, VIRUS],
        mustCover: ['strep', 'atyp', 'mssa', 'ent'],
        first: [
          { text: 'Ceftriaxone 2 g IV OD + azithromycin 500 mg daily', abx: ['ceftriaxone', 'azithromycin'] },
          { text: 'Ceftriaxone 2 g IV OD + doxycycline 100 mg q12h', abx: ['ceftriaxone', 'doxycycline'] },
        ],
        alt: [
          { text: 'Cefotaxime 2 g IV TDS + azithromycin or doxycycline', abx: ['ceftriaxone', 'azithromycin'], name: 'Cefotaxime + Azithromycin' },
          { text: 'Piperacillin-tazobactam 4.5 g IV q6h + azithromycin 500 mg daily or doxycycline 100 mg q12h', abx: ['pip-tazo', 'azithromycin'] },
        ],
        add: [{
          when: 'Necrotising pneumonia, or pneumonia after influenza (MRSA risk)',
          text: 'Add vancomycin 25 mg/kg IV stat then 15 mg/kg q8–12h, or teicoplanin 400 mg twice daily for 3 doses then 10 mg/kg OD, or linezolid 600 mg BD (after TB is excluded)',
          abx: ['vancomycin'], covers: ['mrsa'],
        }],
        duration: '5–7 days.',
        src: ['ntg2025'],
        intl: { src: 'cap2019', points: [
          'A beta-lactam plus a macrolide (strong recommendation, moderate quality) or a beta-lactam plus a respiratory fluoroquinolone.',
          'Fluoroquinolone monotherapy and beta-lactam plus doxycycline are not recommended in severe CAP: they are not well studied there.',
          'Observational data link macrolide-containing regimens to lower mortality in critically ill CAP.',
        ] },
        pearls: [
          'In severe CAP the macrolide is preferred over doxycycline internationally, because the evidence for it is stronger.',
          'MRSA cover is added for a reason (necrotising pneumonia, post-influenza, prior MRSA), not because the bed is in the ICU.',
        ],
      },
      {
        id: 'icu-psa', label: 'ICU, Pseudomonas risk', title: 'Severe CAP with Pseudomonas risk factors',
        who: 'Severe CAP plus structural lung disease (e.g. bronchiectasis), healthcare exposure or antibiotics in the last 90 days, or immunosuppression.',
        organisms: [PNEUMO, { name: 'Pseudomonas aeruginosa', org: 'psa' }, { name: 'Staphylococcus aureus', org: 'mssa' }, LEGION, { name: 'Other Gram-negative bacilli', org: 'ent' }],
        mustCover: ['strep', 'atyp', 'psa', 'ent'],
        first: [{ text: 'Piperacillin-tazobactam 4.5 g IV q6h + azithromycin 500 mg daily or doxycycline 100 mg q12h', abx: ['pip-tazo', 'azithromycin'] }],
        alt: [{ text: 'Imipenem or meropenem + azithromycin 500 mg daily or doxycycline 100 mg q12h', abx: ['meropenem', 'azithromycin'], name: 'Carbapenem + Azithromycin' }],
        add: [{
          when: 'Necrotising pneumonia, or pneumonia after influenza (MRSA risk)',
          text: 'Add an MRSA agent as above (vancomycin, teicoplanin or linezolid)',
          abx: ['vancomycin'], covers: ['mrsa'],
        }],
        duration: '7 days.',
        src: ['ntg2025'],
        intl: { src: 'cap2019', points: [
          'Cover MRSA or Pseudomonas only if locally validated risk factors are present. The strongest are prior isolation of the organism (especially from the respiratory tract) and recent hospitalisation with IV antibiotics in the last 90 days.',
          'Anti-pseudomonal options: piperacillin-tazobactam 4.5 g q6h, cefepime 2 g q8h, ceftazidime 2 g q8h, aztreonam 2 g q8h, meropenem 1 g q8h or imipenem 500 mg q6h.',
          'Send blood and sputum cultures, and de-escalate at 48 hours if they do not grow MRSA or Pseudomonas.',
        ] },
        pearls: [
          'Ceftriaxone has no Pseudomonas activity: this is the one CAP scenario where it is replaced.',
          'The old "healthcare-associated pneumonia" label is abandoned: it led to broad antibiotics without benefit (ATS/IDSA 2019).',
        ],
      },
    ],
    review: [
      'Check cultures and the clinical response at 48–72 hours. If no MRSA or Pseudomonas grows, drop that cover.',
      'Switch IV to oral once the patient can swallow, is improving and is haemodynamically stable.',
      'Stop at 5 days if clinically stable. ATS 2025 suggests under 5 days once stable, and a minimum of 3 days for non-severe pneumonia improving by day 3.',
      'Longer courses for bacteraemic or S. aureus pneumonia, Legionella, lung abscess or empyema (NCDC–ICMR 2025).',
    ],
  },

  /* ───────────────────────── HAP / VAP ───────────────────────── */
  {
    id: 'hap-vap',
    name: 'Hospital-acquired and ventilator-associated pneumonia',
    system: 'Lower respiratory tract',
    blurb: 'Pneumonia 48 hours or more after admission (HAP) or after 48 hours of ventilation (VAP): the organisms are the ICU’s own, so the antibiogram decides.',
    reasoning: [
      'HAP develops 48 hours or more after admission; VAP after more than 48 hours of mechanical ventilation (ICMR 2019).',
      'The organisms change completely: Klebsiella, Acinetobacter, Pseudomonas, E. coli and S. aureus, from the hospital, often resistant. Pneumococcus and atypicals no longer drive the choice.',
      'The key question is prior exposure: a patient who has already had a beta-lactam/beta-lactamase inhibitor or a carbapenem is likely to carry organisms resistant to it.',
      'Your own ICU antibiogram outranks any national table. These regimens are for units without one.',
    ],
    scenarios: [
      {
        id: 'standard', label: 'No recent broad antibiotics', title: 'HAP or VAP without recent BL-BLI or carbapenem exposure',
        who: 'Hospital or ventilator pneumonia in a patient who has not recently received piperacillin-tazobactam, cefoperazone-sulbactam or a carbapenem.',
        organisms: [
          { name: 'Klebsiella pneumoniae', org: 'ent', note: 'Often ESBL-producing in Indian ICUs' },
          { name: 'Pseudomonas aeruginosa', org: 'psa' },
          { name: 'Acinetobacter baumannii', org: 'acb' },
          { name: 'E. coli and other Enterobacterales', org: 'ent' },
          { name: 'Staphylococcus aureus', org: 'mssa' },
        ],
        mustCover: ['ent', 'esbl', 'psa', 'mssa'],
        first: [
          { text: 'Piperacillin-tazobactam 4.5 g IV q6h', abx: ['pip-tazo'] },
          { text: 'Cefoperazone-sulbactam 3 g IV q12h', abx: ['cefop-sulb'] },
        ],
        alt: [
          { text: 'Meropenem 1 g IV q8h', abx: ['meropenem'] },
          { text: 'Imipenem 500 mg IV q6h', abx: ['imipenem'] },
        ],
        add: [
          { when: 'As a second anti-pseudomonal agent (ICMR 2019)', text: 'Amikacin 15–20 mg/kg IV q24h, or levofloxacin 750 mg IV q24h', abx: ['amikacin'] },
          { when: 'MRSA prevalence in the unit above 10–20% (ICMR 2019)', text: 'Linezolid 600 mg IV q12h, or vancomycin 15 mg/kg q8–12h, or teicoplanin', abx: ['linezolid'], covers: ['mrsa'] },
        ],
        duration: '7 days.',
        src: ['ntg2025', 'icmr2019'],
        intl: { src: 'idsa2026', points: [
          'For ESBL producers outside the urinary tract, carbapenems are preferred; meropenem or imipenem when critically ill.',
          'Piperacillin-tazobactam is not suggested for ESBL infection outside the urinary tract, even when the isolate tests susceptible (consistent with the MERINO trial).',
          'For Pseudomonas susceptible to both, traditional beta-lactams (cefepime, ceftazidime, piperacillin-tazobactam) are preferred over carbapenems.',
        ] },
        pearls: [
          'Piperacillin-tazobactam is the empiric start, but if the culture shows an ESBL producer and the patient is bacteraemic or very sick, change to a carbapenem.',
          'Faropenem is not a step-down for carbapenem-susceptible VAP; tigecycline is not recommended routinely for VAP (ICMR 2019).',
        ],
      },
      {
        id: 'mdr', label: 'Recent BL-BLI or carbapenem', title: 'VAP after recent BL-BLI or carbapenem exposure',
        who: 'Hospital or ventilator pneumonia in a patient recently treated with a beta-lactam/beta-lactamase inhibitor or a carbapenem, where carbapenem-resistant organisms are likely.',
        organisms: [
          { name: 'Carbapenem-resistant Acinetobacter baumannii', org: 'acb' },
          { name: 'Carbapenem-resistant Klebsiella (CRE)', org: 'cre', note: 'In India mostly NDM and OXA-48 types' },
          { name: 'Pseudomonas aeruginosa', org: 'psa' },
        ],
        mustCover: ['esbl', 'cre', 'psa', 'acb'],
        first: [
          { text: 'Meropenem 1 g IV q8h (or imipenem 1 g stat then 500 mg IV q6h) + polymyxin B 15–20 lakh units IV stat, then 7.5–10 lakh units q12h', abx: ['meropenem', 'colistin'], name: 'Meropenem + Polymyxin B' },
          { text: 'Meropenem or imipenem as above + colistin 9 MU IV stat, then 4.5 MU q12h', abx: ['meropenem', 'colistin'], name: 'Meropenem + Colistin' },
        ],
        alt: [{ text: 'Add-on to the first-line regimen, by the local antibiogram: fosfomycin 4 g IV q6h, or tigecycline 200 mg stat then 100 mg IV BD, or minocycline 200 mg IV BD', abx: ['tigecycline'], name: 'Tigecycline (add-on)' }],
        duration: '7 days; switch to targeted therapy as soon as the respiratory culture reports.',
        src: ['ntg2025'],
        intl: { src: 'idsa2026', points: [
          'For carbapenem-resistant Acinetobacter: sulbactam-durlobactam with imipenem or meropenem is preferred; high-dose ampicillin-sulbactam plus a second agent is a bridge where it is not available.',
          'For NDM producers: aztreonam-avibactam or cefiderocol; ceftazidime-avibactam plus aztreonam if aztreonam-avibactam is not available.',
          'For OXA-48 producers: ceftazidime-avibactam is preferred.',
        ] },
        pearls: [
          'Ceftazidime-avibactam with aztreonam is discouraged as empiric therapy in India: resistance is reported in E. coli and Pseudomonas, and Acinetobacter is intrinsically resistant (NCDC–ICMR 2025). Keep it for a culture-proven, susceptible CRE.',
          'Polymyxin B is preferred over colistin unless the urine is the source (colistin reaches the urine; polymyxin B does not).',
        ],
      },
    ],
    review: [
      'De-escalate as soon as the lower respiratory culture and susceptibility report: this is where most unnecessary carbapenem and colistin days are saved.',
      'Stop at 7 days with a good clinical response; longer only for empyema, lung abscess, cavitation or immunodeficiency (ICMR 2019).',
      'If the patient is in septic shock and deteriorating, empiric cover for MRSA and carbapenem-resistant Gram-negatives can be added to the anti-pseudomonal beta-lactam (ICMR 2019).',
    ],
  },

  /* ───────────────────────── Intra-abdominal ───────────────────────── */
  {
    id: 'iai',
    name: 'Intra-abdominal infections',
    system: 'Abdomen',
    blurb: 'Biliary sepsis, appendicitis, diverticulitis and peritonitis: Gram-negative bacilli plus anaerobes, with severity deciding how broad. Source control matters as much as the drug.',
    reasoning: [
      'Below the diaphragm, the targets are Enterobacterales (E. coli, Klebsiella) and anaerobes (B. fragilis), with enterococci and streptococci in the mix.',
      'Anaerobic cover comes either from metronidazole added to a cephalosporin, or from a drug that already has it (piperacillin-tazobactam, cefoperazone-sulbactam, carbapenems). Do not add metronidazole to those.',
      'Severity decides the breadth: without sepsis, a narrower regimen; with sepsis or shock, a broad beta-lactam/inhibitor or a carbapenem, because ESBL producers are common in India.',
      'Drainage, decompression or surgery is the treatment; antibiotics support it. Short courses (5–7 days) are enough once the source is controlled.',
    ],
    scenarios: [
      {
        id: 'biliary', label: 'Cholangitis, no sepsis', title: 'Cholecystitis and cholangitis without sepsis',
        who: 'Biliary infection without features of sepsis.',
        organisms: [
          { name: 'E. coli (25–50%)', org: 'ent' }, { name: 'Klebsiella (15–20%)', org: 'ent' }, { name: 'Enterobacter (5–10%)', org: 'ent' },
          { name: 'Enterococcus', org: 'efs' },
          { name: 'Anaerobes (B. fragilis, C. perfringens)', org: 'anae', note: 'Mainly after biliary surgery and in the elderly' },
        ],
        mustCover: ['ent'],
        first: [{ text: 'Amoxicillin-clavulanate 1 g BD', abx: ['amox-clav'] }],
        alt: [{ text: 'Cefixime 400 mg BD, or ceftriaxone 2 g IV OD', abx: ['cefixime'] }],
        duration: '5–7 days.',
        src: ['ntg2025'],
        pearls: ['Relieving the obstruction (ERCP or drainage) is the treatment; the antibiotic buys time.'],
      },
      {
        id: 'biliary-sepsis', label: 'Cholangitis, sepsis', title: 'Cholecystitis and cholangitis with sepsis',
        who: 'Biliary infection with organ dysfunction or septic shock.',
        organisms: [
          { name: 'E. coli and Klebsiella, often ESBL', org: 'esbl' }, { name: 'Enterobacter', org: 'ent' }, { name: 'Pseudomonas', org: 'psa' },
          { name: 'Enterococcus', org: 'efs' }, { name: 'Anaerobes', org: 'anae' },
        ],
        mustCover: ['ent', 'esbl', 'anae'],
        first: [
          { text: 'Piperacillin-tazobactam 4.5 g IV q6h', abx: ['pip-tazo'] },
          { text: 'Cefoperazone-sulbactam 3 g IV q12h', abx: ['cefop-sulb'] },
        ],
        alt: [
          { text: 'Meropenem 1 g IV q8h', abx: ['meropenem'] },
          { text: 'Imipenem-cilastatin 0.5 g IV q6h', abx: ['imipenem'] },
        ],
        duration: '5–7 days if drainage is done and there is no liver abscess or other complication.',
        src: ['ntg2025'],
        pearls: ['Urgent biliary drainage is of utmost importance (NCDC–ICMR 2025).'],
      },
      {
        id: 'appendix', label: 'Appendicitis', title: 'Appendicitis without abscess',
        who: 'Uncomplicated appendicitis, managed with surgery or, if conservative, antibiotics alone.',
        organisms: [{ name: 'E. coli and other Enterobacterales', org: 'ent' }, { name: 'Bacteroides fragilis', org: 'anae' }, { name: 'Fusobacterium, streptococci' }],
        mustCover: ['ent', 'anae'],
        first: [{ text: 'Amoxicillin-clavulanate 1.2 g IV q8h for 5 days', abx: ['amox-clav'] }],
        alt: [{ text: 'Ceftriaxone 2 g IV OD + metronidazole 500 mg IV q8h', abx: ['ceftriaxone', 'metronidazole'] }],
        duration: '5 days if managed conservatively.',
        src: ['ntg2025'],
        pearls: ['Early appendicitis is mainly aerobic; anaerobes join as it progresses, so cover both.'],
      },
      {
        id: 'appendix-complicated', label: 'Complicated appendicitis', title: 'Complicated appendicitis (high severity or abscess)',
        who: 'Perforated appendix, appendicular abscess or high severity.',
        organisms: [{ name: 'E. coli and Klebsiella, including ESBL', org: 'esbl' }, { name: 'Bacteroides fragilis', org: 'anae' }, { name: 'Streptococci', org: 'strep' }],
        mustCover: ['ent', 'esbl', 'anae'],
        first: [
          { text: 'Piperacillin-tazobactam 4.5 g IV q6h', abx: ['pip-tazo'] },
          { text: 'Cefoperazone-sulbactam 3 g IV q12h, for 7–10 days', abx: ['cefop-sulb'] },
        ],
        alt: [
          { text: 'Imipenem-cilastatin 500 mg IV q6h', abx: ['imipenem'] },
          { text: 'Meropenem 1 g IV q8h, for 5 days', abx: ['meropenem'] },
        ],
        src: ['ntg2025'],
        pearls: ['Surgery is the primary treatment.'],
      },
      {
        id: 'divert', label: 'Diverticulitis', title: 'Diverticulitis without sepsis',
        who: 'Diverticulitis without features of sepsis.',
        organisms: [{ name: 'Enterobacterales', org: 'ent' }, { name: 'Anaerobes (Clostridium, Bacteroides)', org: 'anae' }],
        mustCover: ['ent', 'anae'],
        first: [
          { text: 'Ceftriaxone 2 g IV q24h + metronidazole 500 mg IV q8h', abx: ['ceftriaxone', 'metronidazole'] },
          { text: 'Cefixime 400 mg BD + metronidazole 400 mg TDS (oral)', abx: ['cefixime', 'metronidazole'] },
        ],
        alt: [
          { text: 'Piperacillin-tazobactam 4.5 g IV q6h', abx: ['pip-tazo'] },
          { text: 'Cefoperazone-sulbactam 3 g IV q12h', abx: ['cefop-sulb'] },
          { text: 'Ertapenem 1 g IV q24h', abx: ['ertapenem'] },
        ],
        duration: '5–7 days; switch ceftriaxone to oral cefixime once afebrile.',
        src: ['ntg2025'],
        pearls: ['BL-BLIs and carbapenems already cover anaerobes well: do not add metronidazole to them.'],
      },
      {
        id: 'divert-sepsis', label: 'Diverticulitis, sepsis', title: 'Diverticulitis with sepsis',
        who: 'Diverticulitis with organ dysfunction or septic shock.',
        organisms: [{ name: 'Enterobacterales, including ESBL', org: 'esbl' }, { name: 'Anaerobes', org: 'anae' }],
        mustCover: ['ent', 'esbl', 'anae'],
        first: [
          { text: 'Meropenem 1 g IV q8h', abx: ['meropenem'] },
          { text: 'Imipenem-cilastatin 500 mg IV q6h', abx: ['imipenem'] },
        ],
        duration: '5–7 days.',
        src: ['ntg2025'],
        pearls: ['Septic diverticulitis goes straight to a carbapenem in the national guideline: ESBL producers are too common to risk a miss.'],
      },
      {
        id: 'peritonitis', label: 'Secondary peritonitis', title: 'Secondary peritonitis (perforation)',
        who: 'Peritonitis from a perforated or leaking viscus.',
        organisms: [{ name: 'Gram-negative bacilli, particularly E. coli', org: 'ent' }, { name: 'Bacteroides fragilis', org: 'anae' }, { name: 'Enterococci', org: 'efs' }],
        mustCover: ['ent', 'esbl', 'anae'],
        first: [
          { text: 'Piperacillin-tazobactam 4.5 g IV q6h', abx: ['pip-tazo'] },
          { text: 'Cefoperazone-sulbactam 3 g IV q12h', abx: ['cefop-sulb'] },
          { text: 'Ertapenem 1 g IV q24h', abx: ['ertapenem'] },
        ],
        alt: [
          { text: 'Meropenem 1 g IV q8h', abx: ['meropenem'] },
          { text: 'Imipenem-cilastatin 500 mg IV q6h', abx: ['imipenem'] },
        ],
        duration: '5–7 days after surgical drainage, if no persistent collection.',
        src: ['ntg2025'],
        intl: { src: 'ssc2026', points: [
          'With sepsis or septic shock, an intra-abdominal source is a named risk factor for anaerobic infection: use a regimen that includes anaerobic cover.',
          'Intra-abdominal source is also listed among the risk factors for fungal infection; empiric antifungals are considered case by case.',
        ] },
        pearls: ['Surgical drainage is required.'],
      },
      {
        id: 'sbp', label: 'SBP', title: 'Spontaneous bacterial peritonitis',
        who: 'Cirrhosis with ascites and an ascitic neutrophil count suggesting infection, without a surgical source.',
        organisms: [{ name: 'E. coli', org: 'ent' }, { name: 'Streptococci, including pneumococci', org: 'strep' }, { name: 'Enterococci', org: 'efs' }],
        mustCover: ['ent', 'strep'],
        first: [{ text: 'Piperacillin-tazobactam 4.5 g IV q6h, for 7–10 days', abx: ['pip-tazo'] }],
        alt: [{ text: 'Cefoperazone-sulbactam 3 g IV q12h', abx: ['cefop-sulb'] }],
        duration: '7–10 days; optimise to the culture.',
        src: ['ntg2025'],
        pearls: ['SBP is usually a single organism from the gut, unlike the mixed flora of secondary peritonitis.'],
      },
      {
        id: 'liver-abscess', label: 'Liver abscess', title: 'Liver abscess',
        who: 'Liver abscess. Without biliary disease or immunosuppression it is usually amoebic; with them, pyogenic.',
        organisms: [{ name: 'Entamoeba histolytica', note: 'Most abscesses without hepatobiliary disease' }, { name: 'E. coli, Klebsiella', org: 'ent' }, { name: 'Streptococci, S. aureus, Enterococcus', org: 'strep' }],
        mustCover: ['ent', 'anae'],
        first: [
          { text: 'No hepatobiliary abnormality, not immunocompromised: metronidazole 750 mg q8h (IV or oral) for 10 days, then diloxanide furoate 500 mg TDS for 10 days', abx: ['metronidazole'] },
          { text: 'With hepatobiliary abnormality or immunosuppression: ceftriaxone 2 g IV OD + metronidazole 750 mg q8h', abx: ['ceftriaxone', 'metronidazole'] },
        ],
        alt: [{ text: 'Pyogenic: piperacillin-tazobactam 4.5 g IV q6h, or meropenem 1 g IV q8h, or cefoperazone-sulbactam 3 g IV q12h, each + metronidazole 750 mg q8h', abx: ['pip-tazo', 'metronidazole'], name: 'Pip-tazo (or meropenem) + Metronidazole' }],
        duration: 'Amoebic: 10 days. Pyogenic: 3–4 weeks.',
        src: ['ntg2025'],
        pearls: [
          'Metronidazole is in every regimen because it covers the amoeba as well as anaerobes.',
          'Aspirate if no response after 72 hours of anti-amoebic therapy, more than two abscesses, or a single abscess over 5 cm.',
        ],
      },
    ],
    review: [
      'Was the source controlled? A persistent collection, not the antibiotic, is the usual reason for failure.',
      'De-escalate to the culture; stop at 5–7 days after source control when there are no complications.',
      'Infected pancreatic necrosis: piperacillin-tazobactam or a carbapenem, stopped 5–7 days after source control begins. Sterile pancreatitis needs no antibiotics (NCDC–ICMR 2025).',
    ],
  },

  /* ───────────────────────── UTI ───────────────────────── */
  {
    id: 'uti',
    name: 'Urinary tract infections',
    system: 'Urinary tract',
    blurb: 'Cystitis needs a drug that concentrates in urine; pyelonephritis needs one that reaches the kidney and blood. ESBL rates in India shape both.',
    reasoning: [
      'E. coli causes most UTIs, then Klebsiella, Proteus and Enterococcus.',
      'Cystitis drugs (nitrofurantoin, oral fosfomycin) concentrate in the bladder but not in the kidney or blood: never use them for pyelonephritis.',
      'In India up to 75% of E. coli and Klebsiella resist third-generation cephalosporins, mostly through ESBLs, so empiric therapy for pyelonephritis should be active against ESBL producers (ICMR 2019). The national guideline starts it on piperacillin-tazobactam, not ceftriaxone.',
      'Send urine (and blood, for pyelonephritis) for culture before the first dose, then narrow.',
    ],
    scenarios: [
      {
        id: 'cystitis', label: 'Cystitis', title: 'Uncomplicated cystitis',
        who: 'Dysuria, frequency and urgency without fever or chills.',
        organisms: [{ name: 'E. coli, including ESBL producers', org: 'ent' }, { name: 'Klebsiella', org: 'ent' }, { name: 'Staphylococcus saprophyticus', note: 'Younger women' }, { name: 'Enterococcus', org: 'efs' }],
        mustCover: ['ent', 'esbl'],
        first: [{ text: 'Nitrofurantoin 100 mg q12h for 5 days', abx: ['nitrofurantoin'] }],
        alt: [{ text: 'Co-trimoxazole 960 mg BD for 5 days', abx: ['cotrimoxazole'] }],
        duration: '5 days.',
        src: ['ntg2025'],
        intl: { src: 'idsa2026', points: [
          'For ESBL cystitis, preferred options include nitrofurantoin, TMP-SMX and a single dose of an aminoglycoside; oral fosfomycin is an alternative for ESBL E. coli.',
        ] },
        pearls: ['IDSA 2026 lists nitrofurantoin among the preferred drugs for ESBL cystitis: it usually stays active against ESBL E. coli.'],
      },
      {
        id: 'pyelo', label: 'Pyelonephritis', title: 'Acute pyelonephritis',
        who: 'Fever, flank pain or systemic features with a urinary source.',
        organisms: [{ name: 'E. coli, often ESBL', org: 'esbl' }, { name: 'Klebsiella', org: 'ent' }, { name: 'Proteus, Citrobacter', org: 'ent' }, { name: 'Pseudomonas', org: 'psa' }, { name: 'Enterococcus', org: 'efs' }],
        mustCover: ['ent', 'esbl'],
        first: [{ text: 'Piperacillin-tazobactam 4.5 g IV q6h for 7–10 days', abx: ['pip-tazo'] }],
        alt: [
          { text: 'Ertapenem 1 g IV/IM q24h for 7–10 days', abx: ['ertapenem'] },
          { text: 'Cefoperazone-sulbactam 3 g IV BD', abx: ['cefop-sulb'] },
          { text: 'Amikacin 15 mg/kg IV OD', abx: ['amikacin'] },
        ],
        duration: '7–10 days.',
        src: ['ntg2025'],
        intl: { src: 'idsa2026', points: [
          'For complicated UTI from ESBL producers: TMP-SMX, ciprofloxacin or levofloxacin when susceptible; otherwise a carbapenem.',
          'Piperacillin-tazobactam is an alternative for ESBL cUTI in patients who are not critically ill and not bacteraemic.',
        ] },
        pearls: ['Once the culture reports, step down to an oral drug the organism is susceptible to (for example co-trimoxazole or a fluoroquinolone).'],
      },
    ],
    review: [
      'Narrow to the culture result; switch to oral once afebrile.',
    ],
  },

  /* ───────────────────────── Sepsis without a source ───────────────────────── */
  {
    id: 'sepsis',
    name: 'Sepsis without a clear source',
    system: 'Systemic',
    blurb: 'When no focus is found, cover the likely organisms by where the infection was acquired and how sick the patient is, then search for the source.',
    reasoning: [
      'Timing (SSC 2026): septic shock, or probable or definite sepsis, gets antimicrobials immediately, ideally within 1 hour. Possible sepsis without shock gets rapid investigation and, if concern persists, antimicrobials within 3 hours.',
      'Community-acquired sepsis in India: Gram-negatives (E. coli, Klebsiella, often ESBL), S. aureus, and in endemic areas scrub typhus, which no beta-lactam treats.',
      'MDR cover is for high-risk patients only (SSC 2026): colonisation or previous infection with the organism, prolonged broad-spectrum antibiotics, or a long stay in a unit where it is common.',
      'Anaerobic cover only with a reason (SSC 2026): intra-abdominal or deep pelvic source, necrotising soft-tissue infection, head and neck infection, CNS abscess or empyema. Antifungals are not given routinely.',
    ],
    scenarios: [
      {
        id: 'ca-sepsis', label: 'Community, no shock', title: 'Community-acquired sepsis, no focus, no shock',
        who: 'Sepsis from the community without shock and without a localising source.',
        organisms: [{ name: 'E. coli, Klebsiella, including ESBL', org: 'esbl' }, { name: 'Staphylococcus aureus', org: 'mssa' }, { name: 'Pseudomonas', org: 'psa' }, { name: 'Orientia (scrub typhus) in endemic areas', org: 'rick' }],
        mustCover: ['ent', 'esbl', 'mssa'],
        first: [{ text: 'Piperacillin-tazobactam 4.5 g IV q6h', abx: ['pip-tazo'] }],
        alt: [{ text: 'Cefoperazone-sulbactam 3 g IV q12h', abx: ['cefop-sulb'] }],
        add: [{ when: 'From an area endemic for rickettsial infection', text: 'Add doxycycline 100 mg IV q12h', abx: ['doxycycline'], covers: ['rick'] }],
        duration: 'Depends on the focus found, the organism identified and the clinical course.',
        src: ['ntg2025'],
        intl: { src: 'ssc2026', points: [
          'Antimicrobials immediately, ideally within 1 hour, for probable or definite sepsis.',
          'Against routine MDR or MRSA cover when the risk of that organism is low.',
          'De-escalate once the organism and its susceptibilities are known.',
        ] },
        pearls: ['Doxycycline is added for geography, not severity: scrub typhus is a common cause of undifferentiated sepsis across much of India.'],
      },
      {
        id: 'ca-shock', label: 'Community, shock', title: 'Community-acquired septic shock, no focus',
        who: 'Septic shock from the community without a localising source.',
        organisms: [{ name: 'ESBL Enterobacterales', org: 'esbl' }, { name: 'Staphylococcus aureus, including MRSA', org: 'mrsa' }, { name: 'Pseudomonas', org: 'psa' }, { name: 'Orientia (scrub typhus) in endemic areas', org: 'rick' }],
        mustCover: ['esbl', 'psa', 'mrsa'],
        first: [{ text: 'Meropenem 1 g IV q8h + teicoplanin 400 mg IV q12h for 3 doses, then 6–12 mg/kg q24h', abx: ['meropenem', 'teicoplanin'] }],
        alt: [{ text: 'Imipenem-cilastatin 1 g stat, then 500 mg IV q6h + vancomycin 25 mg/kg IV stat, then 15 mg/kg q8–12h', abx: ['imipenem', 'vancomycin'] }],
        add: [{ when: 'From an area endemic for rickettsial infection', text: 'Add doxycycline 100 mg IV q12h', abx: ['doxycycline'], covers: ['rick'] }],
        duration: 'If blood cultures are negative at 48 hours and the patient is improving, de-escalate.',
        src: ['ntg2025'],
        intl: { src: 'ssc2026', points: [
          'Antimicrobials immediately, ideally within 1 hour, for possible, probable or definite septic shock (strong recommendation).',
          'If the ambulance or transfer delay exceeds 60 minutes, give antimicrobials before hospital arrival.',
          'Two Gram-negative agents only for high MDR risk; otherwise one.',
        ] },
        pearls: ['The glycopeptide is there because, with shock and no source, a missed S. aureus is not survivable. Stop it at 48 hours if cultures do not support it.'],
      },
      {
        id: 'ha-sepsis', label: 'Hospital-acquired', title: 'Hospital-acquired sepsis',
        who: 'Sepsis starting in hospital, where no organ- or device-specific source is identified.',
        organisms: [{ name: 'Klebsiella, E. coli (ESBL, CRE)', org: 'cre' }, { name: 'Pseudomonas', org: 'psa' }, { name: 'Acinetobacter', org: 'acb' }, { name: 'S. aureus, coagulase-negative staphylococci', org: 'mrsa' }, { name: 'Enterococcus', org: 'efs' }, { name: 'Candida', note: 'Antifungals only with risk factors' }],
        mustCover: ['esbl', 'psa'],
        first: [
          { text: 'Meropenem 1 g IV q8h', abx: ['meropenem'] },
          { text: 'Imipenem-cilastatin 1 g stat, then 500 mg IV q6h', abx: ['imipenem'] },
        ],
        alt: [{ text: 'Meropenem 1 g IV q8h + polymyxin B 15–20 lakh units stat, then 7.5–10 lakh q12h (or colistin 9 MU stat, then 4.5 MU q12h)', abx: ['meropenem', 'colistin'], name: 'Meropenem + Polymyxin B' }],
        add: [
          { when: 'MRSA risk, for example a suspected central-line infection', text: 'Add vancomycin or teicoplanin', abx: ['vancomycin'], covers: ['mrsa'] },
          { when: 'Carbapenem-resistant organism risk: carbapenem use or a carbapenem-resistant culture in the last 3 months', text: 'Add colistin or polymyxin B (prefer polymyxin B unless urine is the source; monitor renal function)', abx: ['colistin'], covers: ['cre', 'acb'] },
        ],
        src: ['ntg2025'],
        intl: { src: 'ssc2026', points: [
          'High risk of MRSA: empiric MRSA cover. High risk of MDR organisms: two Gram-negative agents.',
          'Empiric antifungals case by case only, with risk factors: immunosuppression, prolonged antibiotics, prolonged hospitalisation, intra-abdominal source.',
          'Therapeutic drug monitoring case by case, where available.',
        ] },
        pearls: ['Ceftazidime-avibactam with or without aztreonam is a reserve drug for culture-proven, susceptible carbapenem-resistant Klebsiella, not an empiric choice (NCDC–ICMR 2025).'],
      },
    ],
    review: [
      'Search for the source every day; once found, switch to that syndrome’s regimen.',
      'Blood cultures negative at 48 hours and the patient improving: de-escalate (NCDC–ICMR 2025).',
      'Narrow to the organism and its susceptibilities as soon as they are known (SSC 2026, strong recommendation).',
    ],
  },

  /* ───────────────────────── Fever ───────────────────────── */
  {
    id: 'fever',
    name: 'Acute febrile illness and enteric fever',
    system: 'Systemic',
    blurb: 'Most acute fever is viral and needs no antibiotic. Test by the day of fever, treat what you find, and know when doxycycline or azithromycin is the drug.',
    reasoning: [
      'Day 1–2 of fever: defer tests and antibiotics. Day 3–4: blood count, malaria smear and rapid test, dengue test. Beyond 5 days: add blood cultures and scrub typhus, leptospirosis and chikungunya serology (NCDC–ICMR 2025).',
      'No antibiotics are needed for most acute fever without a clinical diagnosis (ICMR 2019).',
      'Scrub typhus and other rickettsiae live inside cells: beta-lactams do not reach them. Doxycycline is the drug; azithromycin is the alternative.',
      'Enteric fever: avoid empiric fluoroquinolones and empiric carbapenems (NCDC–ICMR 2025).',
    ],
    scenarios: [
      {
        id: 'scrub', label: 'Rickettsial', title: 'Scrub typhus and rickettsial fever',
        who: 'Acute fever with suspected rickettsial infection (eschar, endemic area, positive serology), or undifferentiated fever with negative malaria and dengue tests.',
        organisms: [{ name: 'Orientia tsutsugamushi', org: 'rick' }, { name: 'Rickettsia conorii, R. typhi', org: 'rick' }],
        mustCover: ['rick'],
        first: [{ text: 'Doxycycline 100 mg PO or IV BD for 7 days', abx: ['doxycycline'] }],
        alt: [{ text: 'Azithromycin 500 mg PO or IV OD', abx: ['azithromycin'] }],
        duration: '7 days.',
        src: ['icmr2019'],
        pearls: [
          'Empirical doxycycline for undifferentiated fever with negative malaria and dengue tests is an option (ICMR 2019).',
          'Leptospirosis: penicillin G or doxycycline, ceftriaxone as the alternative, for 7 days (ICMR 2019). Doxycycline covers both scrub typhus and leptospirosis.',
        ],
      },
      {
        id: 'enteric', label: 'Enteric fever', title: 'Enteric fever, uncomplicated (OPD)',
        who: 'Typhoid or paratyphoid fever without severe dehydration, weakness, GI bleeding or encephalopathy.',
        organisms: [{ name: 'Salmonella Typhi', note: 'Not in the spectrum table: see the regimen' }, { name: 'Salmonella Paratyphi A' }],
        mustCover: [],
        first: [
          { text: 'Azithromycin 20 mg/kg/day for 7 days (maximum 1 g a day)', abx: ['azithromycin'] },
          { text: 'Co-trimoxazole 960 mg BD for 2 weeks', abx: ['cotrimoxazole'] },
        ],
        alt: [{ text: 'Cefixime 20 mg/kg/day for 10–14 days', abx: ['cefixime'] }],
        src: ['ntg2025'],
        pearls: [
          'Blood culture is the gold standard; do not use the Widal test for diagnosis.',
          'Fever can take 4–5 days to settle: persistent fever alone is not a reason to switch antibiotics.',
        ],
      },
      {
        id: 'enteric-complicated', label: 'Enteric, complicated', title: 'Enteric fever, complicated (inpatient)',
        who: 'Persistent high fever or any complication of enteric fever.',
        organisms: [{ name: 'Salmonella Typhi' }, { name: 'Salmonella Paratyphi A' }],
        mustCover: [],
        first: [{ text: 'Ceftriaxone 2 g IV OD for 10–14 days, and/or azithromycin 20 mg/kg/day for 7 days', abx: ['ceftriaxone', 'azithromycin'] }],
        duration: '10–14 days in total; switch to oral cefixime or co-trimoxazole once improving.',
        src: ['ntg2025'],
        pearls: ['Empiric carbapenems should be avoided in enteric fever (NCDC–ICMR 2025).'],
      },
    ],
    review: [
      'Reassess within 48 hours against the test results; stop antibiotics when results do not support continuing (ICMR 2019).',
      'Pyrexia of unknown origin: no empiric antibiotics unless the patient has sepsis, because they delay the diagnosis (NCDC–ICMR 2025).',
    ],
  },
];

export const findScenario = (sid: string, cid?: string) => {
  const s = SYNDROMES.find(x => x.id === sid);
  return { s, c: s ? s.scenarios.find(x => x.id === cid) ?? s.scenarios[0] : undefined };
};
