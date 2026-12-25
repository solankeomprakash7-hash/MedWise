import { describe, expect, it } from 'vitest';
import { getCompactMatrix } from '@/lib/matrixData';
import { lookupHits } from '@/lib/lookup';

const m = getCompactMatrix();
const ids = (q: string, w = {}) => { const h = lookupHits(m, w, q); return { d: h.drugs.map((x) => x.id), o: h.orgs.map((x) => x.id) }; };

describe('Look up search', () => {
  it('finds a drug by name and by brand', () => {
    expect(ids('ceftri').d[0]).toBe('ceftriaxone');
    expect(ids('monocef', { ceftriaxone: 'Monocef' }).d).toEqual(['ceftriaxone']);
    expect(ids('pip taz').d).toEqual([]);
    expect(ids('piperacillin tazo').d).toEqual(['piperacillin-tazobactam']);
  });
  it('finds a bug, and nothing for blank or nonsense', () => {
    expect(ids('mrsa').o).toContain('mrsa');
    expect(ids('klebs').o.length).toBeGreaterThan(0);
    expect(ids('  ')).toEqual({ d: [], o: [] });
    expect(ids('zzzz')).toEqual({ d: [], o: [] });
  });
});
