/* India's TB drugs, fixed-dose combinations and regimens under NTEP (the National TB Elimination Programme).
   Source: the user's "Bug & Drug: India antibiotic index – TB drugs" sheet, imported into data/tb.json. */
import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9-]+$/);

export const TbEntrySchema = z.object({
  id,
  name: z.string().min(1),
  /** Short code shown on badges: H, Bdq, HRZE, BPaLM… */
  abbr: z.string().min(1),
  kind: z.enum(['drug', 'fdc', 'regimen']),
  type: z.string(),
  group: z.string(),
  use: z.string(),
  brands: z.array(z.string()),
  made_of: z.string().optional(),
  strengths: z.string(),
  dose: z.string(),
  monitoring: z.array(z.string()),
  supply: z.string(),
  /** The full drug page in the Spectrum Matrix, when this TB drug is one of the 96. */
  drug: id.optional(),
  /** Other TB entries this combination or regimen is built from. */
  parts: z.array(id).optional(),
});
export type TbEntry = z.infer<typeof TbEntrySchema>;

export const TB_KIND = {
  drug: { label: 'Single drugs', one: 'Single drug' },
  fdc: { label: 'Fixed-dose combinations', one: 'Fixed-dose combination' },
  regimen: { label: 'Regimens', one: 'Regimen' },
} as const;

/** Colour family for an entry's badge, so first-line, DR-TB and preventive drugs read apart at a glance. */
export function tbTone(e: TbEntry): 'first' | 'dr' | 'tpt' | 'other' {
  const g = e.group.toLowerCase();
  if (g.includes('preventive')) return 'tpt';
  if (g.includes('first-line') || g.includes('ds-tb')) return 'first';
  if (g.includes('who group') || g.includes('dr-tb') || g.includes('nitroimidazole')) return 'dr';
  return 'other';
}

export const TB_TONE = {
  first: { label: 'First-line', chip: 'bg-green text-cream-raised', edge: 'border-green', bento: 'green' },
  dr: { label: 'Drug-resistant TB', chip: 'bg-red text-cream-raised', edge: 'border-red', bento: 'red' },
  tpt: { label: 'Preventive therapy', chip: 'bg-agar-deep text-cream-raised', edge: 'border-agar-deep', bento: undefined },
  other: { label: 'Other', chip: 'bg-ink text-cream-raised', edge: 'border-ink', bento: undefined },
} as const;
