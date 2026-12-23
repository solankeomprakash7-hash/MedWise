import { describe, expect, it } from 'vitest';
import { loadSurgeryGuide, loadSurgeryWhy, loadSurgicalProphylaxis } from '../lib/content';

describe('surgery guide', () => {
  const g = loadSurgeryGuide();
  it('every source tag has a link', () => {
    const tags = [...g.woundSteps, ...g.noAntibiotic, ...g.duration, ...g.escalate, ...g.deescalate, ...g.ssi.steps].map((x) => x.src).filter(Boolean) as string[];
    for (const t of tags) expect(g.sources[t]?.url, t).toBeTruthy();
  });
  it('every give card names a regimen', () => {
    for (const s of loadSurgicalProphylaxis().specialties) for (const r of s.rows) if (r.give) { expect(r.regimen, r.op).toBeTruthy(); }
  });
  it('"no antibiotic" cards give no dose', () => {
    for (const s of loadSurgicalProphylaxis().specialties) for (const r of s.rows) if (!r.give) expect(r.regimen, r.op).not.toMatch(/\d+\s?(mg|g)\b/);
  });
  it('every surgical chip has a rationale (Trauma is Indian-table only)', () => {
    const w = loadSurgeryWhy();
    for (const c of ['General & GI', 'Orthopaedics', 'ENT', 'Eye', 'Cardiothoracic', 'Neuro', 'Urology', 'Plastic & breast', 'Transplant', 'Operations']) expect(w.groups[c], c).toBeTruthy();
  });
});
