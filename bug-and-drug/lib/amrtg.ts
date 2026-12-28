/* ICMR AMRTG 2025 rows (data/amrtg-2025/entries.json), the only source of Ward mode regimens. Types are safe to use in client code. */
export type AmrtgOption = { text: string; drugs: string[] };
export type AmrtgEntry = {
  id: string; chapter_no: number; chapter: string; entry_no: number; syndrome: string; type_of_infection: string;
  first_line_raw: string; alternative_raw: string; comments_raw: string;
  first_line: AmrtgOption[]; alternatives: AmrtgOption[]; drugs_mentioned: string[];
  annexure_url: string | null; source_url: string; guideline: 'ICMR AMRTG 2025'; accessed_on: string;
  population: 'adult' | 'paediatric'; parse_confidence: 'high' | 'low';
};
/** What Ward mode needs from a drug page: name, AWaRe group, whether it is a β-lactam, and the sourced renal note. */
export type WardDrug = { name: string; aware?: string; betaLactam: boolean; calc: boolean; renal?: string; renalSource?: string };
export const BETA_LACTAM_CLASSES = ['penicillins', 'cephalosporins', 'carbapenems', 'penems', 'monobactams', 'newer-bl-bli'];
