'use client';
/* Build-a-Regimen: pick a syndrome, then drag (or tap) drugs onto it. Coverage gaps and overlaps update live. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus, Search, X } from 'lucide-react';
import { cellIndex, shownAt, type CompactMatrix } from '@/lib/compact';
import { checkRegimen } from '@/lib/practice';
import { RATING_META } from '@/lib/ratings';
import type { Syndrome } from '@/lib/schema';
import { CELL_CLASS } from '../Legend';
import { Badge, Button, cx } from '../ui';

const MAX = 4;
const AWARE_TONE: Record<string, 'green' | 'gold' | 'red' | 'muted'> = { Access: 'green', Watch: 'gold', Reserve: 'red' };

export function BuildRegimen({ matrix, syndromes, sources }: { matrix: CompactMatrix; syndromes: Syndrome[]; sources: Record<string, string> }) {
  const [sid, setSid] = useState(syndromes[0].id);
  const [picked, setPicked] = useState<number[]>([]);
  const [query, setQuery] = useState('');
  const [cls, setCls] = useState('');
  const [over, setOver] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const reduce = useReducedMotion();
  const sy = syndromes.find((s) => s.id === sid)!;
  const drugIdx = useMemo(() => new Map(matrix.drugs.map((d, i) => [d.id, i])), [matrix]);
  const orgIdx = useMemo(() => new Map(matrix.orgs.map((o, i) => [o.id, i])), [matrix]);
  const organisms = useMemo(() => sy.organisms.map((o) => ({ oi: orgIdx.get(o.id)!, need: o.need })), [sy, orgIdx]);
  const check = useMemo(() => checkRegimen(matrix, organisms, picked, sy.urinary), [matrix, organisms, picked, sy.urinary]);

  const add = (di: number) => setPicked((p) => (p.includes(di) || p.length >= MAX ? p : [...p, di]));
  const remove = (di: number) => setPicked((p) => p.filter((x) => x !== di));
  const pickSyndrome = (id: string) => { setSid(id); setShowExample(false); };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matrix.drugs.map((d, di) => ({ d, di })).filter(({ d }) => (!cls || d.cls === cls) && (!q || d.name.toLowerCase().includes(q)));
  }, [matrix, query, cls]);

  const mustCount = organisms.filter((o) => o.need === 'must').length;
  const verdict = !picked.length ? null
    : check.gaps.length ? { tone: 'red', text: `${check.gaps.length} must-cover organism${check.gaps.length === 1 ? ' is' : 's are'} not covered.` }
    : check.redundant.length ? { tone: 'gold', text: `Every must-cover organism is covered, but ${check.redundant.map((di) => matrix.drugs[di].name).join(' and ')} add${check.redundant.length === 1 ? 's' : ''} nothing here.` }
    : { tone: 'green', text: `All ${mustCount} must-cover organisms are covered, with no redundant drug.` };

  return (
    <div className="mt-8">
      <label className="block max-w-xl">
        <span className="label !text-[0.75rem] text-muted">Syndrome</span>
        <select value={sid} onChange={(e) => pickSyndrome(e.target.value)} className="mt-1 block min-h-12 w-full border border-ink bg-cream-raised px-3 text-[1.0625rem]">
          {syndromes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <p className="mt-2 max-w-2xl text-ink-soft">{sy.setting}{sy.urinary && ' Drugs that act only in urine count as cover here.'}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="order-1 lg:col-start-1 lg:row-start-1">
          {/* The regimen tray: a drop target on desktop, and a list of chips everywhere */}
          <div
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); const di = Number(e.dataTransfer.getData('text/plain')); if (!Number.isNaN(di)) add(di); }}
            className={cx('min-h-24 border-2 border-dashed p-4 transition-colors', over ? 'border-red bg-red-wash/40' : 'border-ink bg-cream-raised')}
            aria-label="Your regimen"
          >
            <p className="label !text-[0.75rem] text-red">Your regimen · up to {MAX} drugs</p>
            {!picked.length && <p className="mt-2 text-ink-soft">Drag drugs here, or tap <Plus className="inline size-4" aria-label="add" /> in the list.</p>}
            <ul className="mt-2 flex flex-wrap gap-2">
              <AnimatePresence>
                {picked.map((di) => {
                  const d = matrix.drugs[di];
                  return (
                    <motion.li key={di} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                      className={cx('flex min-h-11 items-center gap-2 border bg-cream pl-3', check.redundant.includes(di) ? 'border-red' : 'border-ink')}>
                      <span className="text-[1rem]">{d.name}</span>
                      <Badge tone={AWARE_TONE[d.aware] ?? 'muted'}>{d.aware}</Badge>
                      <button type="button" onClick={() => remove(di)} aria-label={`Remove ${d.name}`} className="flex size-11 items-center justify-center hover:text-red"><X className="size-4" aria-hidden /></button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </div>

          {verdict && (
            <motion.p key={verdict.text} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} role="status"
              className={cx('mt-4 border-l-[3px] px-4 py-2.5 text-[1.0625rem]', verdict.tone === 'red' ? 'border-red bg-red-wash/50' : verdict.tone === 'gold' ? 'border-gold bg-gold-wash/50' : 'border-green bg-green/5')}>
              {verdict.text}
            </motion.p>
          )}

        </div>

        <div className="order-3 lg:col-start-1 lg:row-start-2">
          {/* The coverage board */}
          <div className="mx overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th className="label py-2 pr-3 !text-[0.75rem] font-medium">Organism</th>
                  {picked.map((di) => <th key={di} className="label px-1 py-2 text-center !text-[0.75rem] font-medium" title={matrix.drugs[di].name}><span className="block max-w-16 truncate">{matrix.drugs[di].name}</span></th>)}
                  <th className="label py-2 pl-2 text-right !text-[0.75rem] font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {check.rows.map((r) => {
                  const o = matrix.orgs[r.oi];
                  const gap = r.by.length === 0;
                  const overlap = r.by.length >= 2;
                  return (
                    <tr key={r.oi} className="border-b border-rule">
                      <td className="py-2 pr-3">
                        <Link href={`/reference/organisms/${o.id}`} className="text-[1rem] hover:text-red">{o.short}</Link>
                        <span className={cx('label ml-2 !text-[0.75rem]', r.need === 'must' ? 'text-red' : 'text-muted')}>{r.need === 'must' ? 'Must' : 'Consider'}</span>
                      </td>
                      {picked.map((di) => {
                        const rating = shownAt(matrix, cellIndex(matrix, di, r.oi), true);
                        return (
                          <td key={di} className="px-1 py-2 text-center">
                            <span className={cx('mx-cell mx-auto !cursor-default', CELL_CLASS[rating], overlap && r.by.includes(di) && !reduce && 'animate-[mx-pulse_1.6s_ease-in-out_infinite]')}
                              title={`${matrix.drugs[di].name} · ${RATING_META[rating].label}`}>{RATING_META[rating].symbol}</span>
                          </td>
                        );
                      })}
                      <td className="py-2 pl-2 text-right">
                        {!picked.length ? <span className="label !text-[0.75rem] text-muted">–</span>
                          : gap ? <span className={cx('label !text-[0.75rem]', r.need === 'must' ? 'text-red' : 'text-gold-ink')}>{r.partial.length ? 'Partial' : 'Gap'}</span>
                          : overlap ? <span className="label whitespace-nowrap !text-[0.75rem] text-red">Overlap ×{r.by.length}</span>
                          : <span className="label !text-[0.75rem] text-green">Covered</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {picked.length >= 2 && (
            <div className="mt-6 border border-rule bg-cream-raised p-4">
              <p className="font-display text-xl">What does each extra drug add here?</p>
              <ul className="mt-2 space-y-1.5">
                {check.adds.map((a) => (
                  <li key={a.di} className="text-[1rem]"><strong>{matrix.drugs[a.di].name}:</strong>{' '}
                    {a.orgs.length ? a.orgs.map((oi) => matrix.orgs[oi].short).join(', ') : <span className="text-red">nothing for this syndrome</span>}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6">
            {!showExample ? <Button variant="secondary" onClick={() => setShowExample(true)}>Show an example regimen</Button> : (
              <motion.div initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="border-l-[3px] border-gold bg-gold-wash/40 px-4 py-3">
                <p className="label !text-[0.75rem] text-gold-ink">One reasonable starting point</p>
                <p className="mt-1 font-display text-xl">{sy.example.map((id) => matrix.drugs[drugIdx.get(id)!].name).join(' + ')}</p>
                <p className="mt-1 text-[1rem] leading-snug">{sy.note}</p>
                <p className="label mt-2 !text-[0.75rem] text-muted">Source: {sources[sy.source] ?? sy.source} · Your local antibiogram comes first</p>
                <Button className="mt-3" onClick={() => setPicked(sy.example.map((id) => drugIdx.get(id)!))}>Load it</Button>
              </motion.div>
            )}
          </div>
        </div>

        {/* The drug shelf */}
        <aside className="order-2 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <p className="label !text-[0.75rem] text-muted">Drugs</p>
          <div className="mt-2 flex items-center gap-2 border border-rule-strong bg-cream-raised px-3">
            <Search className="size-4 text-muted" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search drugs" aria-label="Search drugs" className="min-h-11 flex-1 bg-transparent outline-none" />
          </div>
          <select value={cls} onChange={(e) => setCls(e.target.value)} aria-label="Drug class" className="mt-2 block min-h-11 w-full border border-rule-strong bg-cream-raised px-3">
            <option value="">All classes</option>
            {matrix.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <ul data-lenis-prevent className="mt-3 max-h-[16rem] overflow-y-auto border-y border-rule lg:max-h-[28rem]">
            {list.map(({ d, di }) => {
              const on = picked.includes(di);
              return (
                <li key={d.id} draggable={!on} onDragStart={(e) => e.dataTransfer.setData('text/plain', String(di))}
                  className={cx('flex items-center justify-between gap-2 border-b border-rule py-1 pl-2 last:border-b-0', on ? 'opacity-45' : 'cursor-grab')}>
                  <span className="text-[1rem]">{d.name}</span>
                  <span className="flex items-center gap-1">
                    <span className={cx('label !text-[0.75rem]', d.aware === 'Access' ? 'text-green' : d.aware === 'Reserve' ? 'text-red' : 'text-gold-ink')}>{d.aware}</span>
                    <button type="button" disabled={on || picked.length >= MAX} onClick={() => add(di)} aria-label={`Add ${d.name}`} className="flex size-11 items-center justify-center hover:text-red disabled:opacity-30"><Plus className="size-4" aria-hidden /></button>
                  </span>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
