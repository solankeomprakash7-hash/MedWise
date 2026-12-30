import { describe, expect, it } from 'vitest';
import { doseLines, doseMarks, doseTiles, notePoints } from '@/lib/doseParts';
import { loadAmrtg } from '@/lib/content';
import { specialtyItems } from '@/lib/specialties';

const bare = (s: string) => s.replace(/[\s•▪*]|(?<=\s|^)-/g, '');
const texts = [
  ...loadAmrtg().flatMap((r) => [r.first_line_raw, r.alternative_raw, ...r.first_line.map((o) => o.text), ...r.alternatives.map((o) => o.text)]),
  ...specialtyItems().flatMap((i) => ('regimen' in i ? [i.regimen] : 'rows' in i ? i.rows.map((r) => r.dose) : [])),
].filter((t) => t?.trim());

describe('dose charts never change the guideline text', () => {
  it('keeps every character, in order, when cutting a regimen up', () => {
    expect(texts.length).toBeGreaterThan(400);
    for (const t of texts) {
      expect(doseLines(t).map((l) => l.join + l.words + l.parts.map((p) => p.s).join('')).join('').replace(/\s/g, ''), t).toBe(t.replace(/\s/g, ''));
      expect(doseMarks(t).map((p) => p.s).join('')).toBe(t);
      const c = doseTiles(t);
      if (c) expect((c.lines.map((l) => l.join + l.words + l.parts.map((p) => p.s).join('')).join('') + (c.whole ?? '') + (c.note ?? '')).replace(/\s/g, ''), t).toBe(t.replace(/\s/g, ''));
    }
  });
  it('keeps every ICMR comment, as points', () => {
    for (const r of loadAmrtg()) expect(bare(notePoints(r.comments_raw).join(' ')), r.id).toBe(bare(r.comments_raw));
  });
  it('does not pin a shared duration to the last drug, and leaves unclear text as a sentence', () => {
    const t = doseTiles('Clindamycin 600mg IV q8h + Gentamicin 5 mg/kg daily IV for 7-10 days');
    expect(t?.whole).toBe('for 7-10 days');
    expect(t?.lines.map((l) => l.words)).toEqual(['Clindamycin', 'Gentamicin']);
    for (const x of ['Clindamycin 600 IV q8h + Gentamicin 5 mg/kg daily IV', 'Gentamicin 1mg/kg IM or IV 8 hrly', 'Vancomycin 15mg/kg IV 12 hrly (maximum 1g 12 h) + Meropenem 1g IV q8h', 'Cefotaxime 1 g or cefazolin 2 g + ampicillin 2 g']) expect(doseTiles(x), x).toBeNull();
  });
});
