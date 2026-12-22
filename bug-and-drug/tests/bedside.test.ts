import { describe, expect, it } from 'vitest';
import { loadAllDrugs, loadIndiaDoses } from '@/lib/content';

// Every drug gets a Ward mode bedside card; the card's core lines must never be empty.
describe('bedside cards', () => {
  const india = new Set(loadIndiaDoses().map((r) => r.drug));
  for (const d of loadAllDrugs()) {
    it(`${d.id} has a dose, side effects and how to give it`, () => {
      expect(d.doses.length > 0 || india.has(d.id)).toBe(true);
      expect(d.toxicities.length).toBeGreaterThan(0);
      expect(d.administration.length).toBeGreaterThan(0);
    });
  }
});
