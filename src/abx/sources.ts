/* The guidelines every recommendation in MedWise Antibiotics points back to. */

export type SourceId = 'ntg2025' | 'icmr2019' | 'cap2019' | 'ats2025' | 'ssc2026' | 'idsa2026' | 'merino' | 'aware2023';

export const SOURCES: Record<SourceId, { short: string; full: string; url?: string; note?: string }> = {
  ntg2025: {
    short: 'NCDC–ICMR 2025',
    full: 'National Treatment Guidelines for Antimicrobial Use in Infectious Disease Syndromes, version 2.0. National Centre for Disease Control and Indian Council of Medical Research, MoHFW, Government of India, November 2025.',
    url: 'https://ncdc.mohfw.gov.in/uploads/pdf/amr17.pdf',
    note: 'The main Indian source. Regimens and doses on these pages are quoted from it.',
  },
  icmr2019: {
    short: 'ICMR 2019',
    full: 'Treatment Guidelines for Antimicrobial Use in Common Syndromes, 2nd edition. Indian Council of Medical Research, New Delhi, 2019.',
    url: 'https://www.icmr.gov.in/icmrobject/custom_data/pdf/resource-guidelines/Treatment_Guidelines_2019_Final.pdf',
    note: 'Used where the 2025 national guideline gives a flowchart or refers back to it (acute fever, HAP/VAP details).',
  },
  cap2019: {
    short: 'ATS/IDSA 2019',
    full: 'Metlay JP et al. Diagnosis and Treatment of Adults with Community-acquired Pneumonia. An Official Clinical Practice Guideline of the ATS and IDSA. Am J Respir Crit Care Med 2019;200(7):e45–e67.',
    url: 'https://doi.org/10.1164/rccm.201908-1581ST',
  },
  ats2025: {
    short: 'ATS 2025',
    full: 'Diagnosis and Management of Community-acquired Pneumonia: An Official American Thoracic Society Clinical Practice Guideline, 2025. IDSA did not endorse the final version.',
    note: 'Cited here only for its duration recommendation.',
  },
  ssc2026: {
    short: 'SSC 2026',
    full: 'Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2026. Intensive Care Med 2026;52:863–936 and Crit Care Med 2026.',
    url: 'https://doi.org/10.1007/s00134-026-08361-1',
    note: 'Wording checked against the recommendation table reproduced in a 2026 open-access review of the guideline (PMC13268726).',
  },
  idsa2026: {
    short: 'IDSA 2026 AMR guidance',
    full: 'IDSA 2026 Guidance on the Treatment of Antimicrobial-Resistant Gram-Negative Infections (evidence as of 1 March 2026). Written for the United States.',
    url: 'https://www.idsociety.org/practice-guideline/amr-guidance/',
  },
  merino: {
    short: 'MERINO, JAMA 2018',
    full: 'Harris PNA et al. Effect of piperacillin-tazobactam vs meropenem on 30-day mortality for patients with E coli or Klebsiella pneumoniae bloodstream infection and ceftriaxone resistance. JAMA 2018;320(10):984–994.',
    url: 'https://doi.org/10.1001/jama.2018.12163',
  },
  aware2023: {
    short: 'WHO AWaRe 2023',
    full: 'WHO AWaRe (Access, Watch, Reserve) classification of antibiotics, 2023.',
  },
};
