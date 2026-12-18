import { describe, expect, it } from 'vitest';
import { loadAmrsn } from '@/lib/content';

describe('AMRSN 2025 data', () => {
  const { entries } = loadAmrsn();
  it('copies the report: K. pneumoniae meropenem ICU 26.3%, S. Typhi ceftriaxone West 83.3%', () => {
    const kp = entries.find((e) => e.orgs.includes('klebsiella-pneumoniae'))!;
    expect(kp.rows.find((r) => r.drug === 'meropenem')!.s).toEqual([40.4, 60, 39.6, 26.3]);
    const ty = entries.find((e) => e.axis === 'region')!;
    expect(ty.rows.find((r) => r.drug === 'ceftriaxone')!.s[3]).toBe(83.3);
  });
  it('every % is between 0 and 100', () => {
    for (const e of entries) for (const r of e.rows) for (const v of r.s) if (v != null) expect(v).toBeGreaterThanOrEqual(0), expect(v).toBeLessThanOrEqual(100);
  });
});
