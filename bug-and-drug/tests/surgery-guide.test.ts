import { describe, expect, it } from 'vitest';
import { loadSurgeryGuide, loadSurgeryInfections, loadSurgeryWhy, loadSurgicalProphylaxis } from '../lib/content';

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
    for (const c of ['General & GI', 'Orthopaedics', 'ENT', 'Eye', 'Cardiothoracic', 'Neuro', 'Urology', 'Plastic & breast', 'Transplant', 'GI endoscopy', 'Burns', 'Trauma', 'Operations']) expect(w.groups[c], c).toBeTruthy();
  });
  it('every infection card points to a real Ward mode syndrome', async () => {
    const { loadAmrtg } = await import('../lib/content');
    const keys = new Set(loadAmrtg().map((e) => `${e.chapter_no}.${e.entry_no}`));
    for (const x of loadSurgeryInfections().items.filter((i) => i.ward)) expect(keys.has(x.ward), x.id).toBe(true);
  });
});
