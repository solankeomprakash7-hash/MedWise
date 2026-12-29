import { expect, it } from 'vitest';
import { answerData } from '@/lib/answerData';
import { ORG_WORDS, smartAnswer } from '@/lib/smartAnswer';
import { loadCoverage } from '@/lib/content';

const d = answerData();
const ask = (q: string) => smartAnswer(q, d);
const cover = (q: string) => { const a = ask(q)[0]; return a?.kind === 'cover' ? a : undefined; };

it('every bug nickname points at real organisms', () => { const ids = new Set(d.orgs.map((o) => o.id)); for (const [w, list] of ORG_WORDS) for (const id of list) expect(ids.has(id), `${w} → ${id}`).toBe(true); });
it.each([['ertapenem pseudomonas', 'ertapenem', 'pseudomonas-aeruginosa', 'not_active'], ['Does meropenem cover MRSA?', 'meropenem', 'mrsa', 'not_active'], ['vanco mrsa', 'vancomycin', 'mrsa', 'preferred'], ['is pip-taz ok for esbl e. coli', 'piperacillin-tazobactam', 'esbl-e-coli', null]])('%s', (q, drug, org, rating) => {
  const a = cover(q); expect(a?.drug.id).toBe(drug);
  const row = a!.rows.find((r) => r.id === org); expect(row).toBeTruthy(); if (rating) expect(row!.rating).toBe(rating);
});
it('says exactly what the matrix says, for every pair', () => {
  const real = new Map(loadCoverage().filter((c) => c.reviewed).map((c) => [`${c.drug}|${c.organism}`, c]));
  let checked = 0;
  for (const x of d.drugs.filter((y) => y.col >= 0)) for (const o of d.orgs) {
    const r = cover(`${x.name} ${o.short}`)?.rows.find((y) => y.id === o.id), c = real.get(`${x.id}|${o.id}`);
    if (r && c) { expect(r.rating, `${x.id} ${o.id}`).toBe(c.rating); expect(r.reason).toBe(c.reason); checked++; }
  }
  expect(checked).toBeGreaterThan(6500);
});
it('a combination is never read as its first drug', () => expect(cover('ceftazidime-avibactam cre')?.drug.id).toBe('ceftazidime-avibactam'));
it('shows the resistant form beside a common bug', () => expect(cover('ceftriaxone e coli')?.rows.map((r) => r.id)).toEqual(['escherichia-coli', 'esbl-e-coli']));
it('links, never restates, doses', () => {
  expect(ask('meropenem kidney dose')).toEqual([{ kind: 'topic', drug: { id: 'meropenem', name: 'Meropenem' }, topic: 'kidney dose', href: '/reference/drugs/meropenem#adjust' }]);
  expect(ask('doxycycline in pregnancy')[0]).toMatchObject({ kind: 'topic', topic: 'pregnancy and breastfeeding' });
});
it('infections, comparisons and drugs of choice', () => {
  expect(ask('UTI treatment')[0]).toMatchObject({ kind: 'infection' });
  const sepsis = ask('sepsis')[0]; expect(sepsis.kind === 'infection' && sepsis.list[0].key).toBe('3.4');
  expect(ask('typhoid').map((a) => a.kind)).toEqual(['choice', 'infection']);
  expect(ask('meropenem vs ertapenem')[0]).toMatchObject({ kind: 'compare' });
  expect(ask('best drug for scrub typhus')[0]).toMatchObject({ kind: 'choice', drugs: [{ id: 'doxycycline', name: 'Doxycycline' }] });
});
it('stays quiet when it does not know', () => { for (const q of ['', 'x', 'my patient is 60 with fever what should i give', 'paracetamol', 'meropenem', 'asdf qwer']) expect(ask(q).filter((a) => a.kind === 'cover' || a.kind === 'choice'), q).toEqual([]); });
