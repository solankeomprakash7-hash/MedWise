'use client';
/* The full Spectrum Matrix: ~95 drugs × ~70 organisms.
   Built for budget phones: cells are plain elements with one shared click handler, and selection
   highlights are drawn with a generated stylesheet, so tapping a cell never re-renders the grid. */
import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, GitCompareArrows, Minus, Plus, RotateCw, SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { RATING_META, type DisplayRating } from '@/lib/ratings';
import { cellIndex, drugBreadth, drugsForOrganism, organismsForDrug, shownAt, visibleIndices, type CompactMatrix } from '@/lib/compact';
import { CELL_CLASS, Legend, RatingSwatch } from './Legend';
import { compareDrugs, findPearls } from '@/lib/redundancy';
import { cx } from './ui';

export type PearlLite = { id: string; drugs: string[]; verdict: 'redundant' | 'complementary' | 'synergy' | 'depends'; title: string; note: string };

type Sel = { kind: 'cell'; di: number; oi: number } | { kind: 'drug'; di: number } | { kind: 'org'; oi: number } | null;
const ZOOM = ['16px', '24px', '32px'];

/* ---------- One organism row (memoised: only re-renders when the visible columns change) ---------- */
const Row = memo(function Row({ m, oi, drugs, showDrafts }: { m: CompactMatrix; oi: number; drugs: number[]; showDrafts: boolean }) {
  const o = m.orgs[oi];
  return (
    <tr data-o={oi}>
      <th scope="row" className="mx-org sticky left-0 z-10 border-b border-r border-rule bg-cream-raised p-0 text-left font-normal">
        <button type="button" data-k={`o:${oi}`} className="block w-full truncate px-2 text-left font-serif text-[0.9375rem] italic leading-[var(--cell)] max-md:text-[0.8125rem] hover:text-red" title={o.name}>
          {o.short}
        </button>
      </th>
      {drugs.map((di) => {
        const shown = shownAt(m, cellIndex(m, di, oi), showDrafts);
        return (
          <td key={di} data-d={di} className="border-b border-rule/60 p-px">
            <span data-k={`c:${di}:${oi}`} className={cx('mx-cell', CELL_CLASS[shown])}>{RATING_META[shown].symbol}</span>
          </td>
        );
      })}
    </tr>
  );
});

export function SpectrumMatrix({ m, showDrafts, pearls = [], only, mark }: { m: CompactMatrix; showDrafts: boolean; pearls?: PearlLite[];
  /** Search hits from the box above: show just these when any are in this grid. */ only?: { drugs: string[]; orgs: string[] };
  /** The bug picked above: its row is scrolled to and marked. */ mark?: string | null }) {
  const [cls, setCls] = useState('');
  const [accessOnly, setAccessOnly] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [sel, setSel] = useState<Sel>(null);
  const [compare, setCompare] = useState(false);
  const [tools, setTools] = useState(false); // phones: filters stay folded so the grid is in view
  const [picked, setPicked] = useState<number[]>([]);
  const [onlyPicked, setOnlyPicked] = useState(false);
  const [notice, setNotice] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const theadRef = useRef<HTMLTableSectionElement>(null);

  const vis = useMemo(() => {
    const all = visibleIndices(m, { query: '', cls, accessOnly });
    const drugs = all.drugs.filter((i) => only?.drugs.includes(m.drugs[i].id)), orgs = all.orgs.filter((i) => only?.orgs.includes(m.orgs[i].id));
    const v = { drugs: drugs.length ? drugs : all.drugs, orgs: orgs.length ? orgs : all.orgs };
    if (compare && onlyPicked && picked.length) return { ...v, drugs: m.drugs.map((_, i) => i).filter((i) => picked.includes(i)) };
    return v;
  }, [m, only, cls, accessOnly, compare, onlyPicked, picked]);
  const cmp = useMemo(() => (picked.length >= 2 ? compareDrugs(m, picked, showDrafts) : null), [m, picked, showDrafts]);

  const togglePick = useCallback((di: number) => {
    setPicked((p) => {
      if (p.includes(di)) return p.filter((x) => x !== di);
      if (p.length >= 3) { setNotice('Compare up to 3 drugs at a time. Remove one first.'); return p; }
      setNotice('');
      return [...p, di];
    });
  }, []);
  const classSpans = useMemo(() => {
    const spans: { id: string; name: string; n: number }[] = [];
    for (const di of vis.drugs) {
      const c = m.drugs[di].cls;
      if (spans.length && spans[spans.length - 1].id === c) spans[spans.length - 1].n++;
      else spans.push({ id: c, name: m.classes.find((x) => x.id === c)?.name ?? c, n: 1 });
    }
    return spans;
  }, [m, vis.drugs]);
  const groupsShown = useMemo(() => m.groups.filter((g) => vis.orgs.some((oi) => m.orgs[oi].group === g.id)), [m, vis.orgs]);

  const onClick = useCallback((e: React.MouseEvent) => {
    const k = (e.target as HTMLElement).closest('[data-k]')?.getAttribute('data-k');
    if (!k) return;
    const [t, a, b] = k.split(':');
    if (t === 'c') setSel({ kind: 'cell', di: +a, oi: +b });
    else if (t === 'd') { if (compare) togglePick(+a); else setSel({ kind: 'drug', di: +a }); }
    else if (t === 'o') setSel({ kind: 'org', oi: +a });
  }, [compare, togglePick]);

  const jumpTo = (groupId: string) => {
    const row = scrollRef.current?.querySelector<HTMLElement>(`[data-group="${groupId}"]`);
    if (row && scrollRef.current) scrollRef.current.scrollTo({ top: row.offsetTop - (theadRef.current?.offsetHeight ?? 0), behavior: 'smooth' });
  };

  // Deep links from drug and organism pages: ?drug=, ?organism=, ?compare=a,b
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const di = (id: string | null) => (id ? m.drugs.findIndex((d) => d.id === id) : -1);
    const box = scrollRef.current;
    const cmpIds = q.get('compare')?.split(',').map((x) => di(x.trim())).filter((x) => x >= 0).slice(0, 3);
    if (cmpIds?.length) { setCompare(true); setPicked(cmpIds); }
    const d = di(q.get('drug'));
    const o = m.orgs.findIndex((x) => x.id === q.get('organism'));
    if (d >= 0) setSel({ kind: 'drug', di: d });
    if (o >= 0) setSel({ kind: 'org', oi: o });
    const focusDrug = d >= 0 ? d : cmpIds?.[0];
    requestAnimationFrame(() => {
      if (!box) return;
      if (d >= 0 || o >= 0 || cmpIds?.length) box.scrollIntoView({ block: 'start' });
      if (focusDrug !== undefined && focusDrug >= 0) {
        const th = box.querySelector<HTMLElement>(`th[data-dh="${focusDrug}"]`);
        if (th) box.scrollLeft = th.offsetLeft - box.clientWidth / 2;
      }
      if (o >= 0) {
        const tr = box.querySelector<HTMLElement>(`tr[data-o="${o}"]`);
        if (tr) box.scrollTop = tr.offsetTop - (theadRef.current?.offsetHeight ?? 0) - 40;
      }
    });
  }, [m]);

  const markOi = mark ? m.orgs.findIndex((o) => o.id === mark) : -1;
  useEffect(() => {
    const box = scrollRef.current;
    const tr = markOi >= 0 ? box?.querySelector<HTMLElement>(`tr[data-o="${markOi}"]`) : null;
    if (box && tr) box.scrollTo({ top: tr.offsetTop - (theadRef.current?.offsetHeight ?? 0) - 40 });
  }, [markOi]);
  const markCss = markOi < 0 ? '' : `.mx tr[data-o="${markOi}"]>td{background-color:rgb(167 150 255 / 0.28)} .mx tr[data-o="${markOi}"] th button{color:var(--color-agar-deep);font-weight:700}`;

  // Selection highlight as a tiny stylesheet: no grid re-render on tap.
  const hl = 'background-color: rgb(176 32 46 / 0.12)';
  const css = !sel ? '' : sel.kind === 'cell'
    ? `.mx td[data-d="${sel.di}"],.mx tr[data-o="${sel.oi}"]>td{${hl}} .mx [data-k="c:${sel.di}:${sel.oi}"]{outline:2px solid var(--color-ink);outline-offset:1px} .mx th[data-dh="${sel.di}"] button,.mx tr[data-o="${sel.oi}"] th button{color:var(--color-red)}`
    : sel.kind === 'drug'
      ? `.mx td[data-d="${sel.di}"]{${hl}} .mx th[data-dh="${sel.di}"] button{color:var(--color-red)}`
      : `.mx tr[data-o="${sel.oi}"]>td{${hl}} .mx tr[data-o="${sel.oi}"] th button{color:var(--color-red)}`;
  // Compare mode: picked columns in gold; cells where two or more picked drugs overlap pulse red.
  const cmpCss = !compare ? '' : [
    picked.map((di) => `.mx td[data-d="${di}"],.mx th[data-dh="${di}"]{background-color:var(--color-gold-wash)} .mx th[data-dh="${di}"] button{color:var(--color-red)}`).join(' '),
    cmp ? cmp.overlap.map((oi) => picked.map((di) => `.mx [data-k="c:${di}:${oi}"]`).join(',')).join(',') + '{animation:mx-pulse 1.6s ease-in-out infinite;box-shadow:0 0 0 2px var(--color-red)}' : '',
    cmp ? cmp.overlap.map((oi) => `.mx tr[data-o="${oi}"] th button`).join(',') + '{color:var(--color-red);font-style:normal}' : '',
    `.mx th[data-dh] button{cursor:copy}`,
  ].join(' ');

  let lastGroup = '';
  return (
    <div>
      {/* Controls */}
      <button type="button" aria-expanded={tools} onClick={() => setTools((v) => !v)} className="label inline-flex min-h-11 items-center gap-2 rounded-[8px] border border-rule-strong bg-cream-raised px-3 !text-[0.75rem] lg:hidden">
        <SlidersHorizontal className="size-4" aria-hidden /> Filter, compare, zoom
      </button>
      <div className={cx('max-lg:mt-3 lg:block', !tools && 'hidden')}>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="mx-class">Drug class</label>
          <select id="mx-class" value={cls} onChange={(e) => setCls(e.target.value)} className="label min-h-11 rounded-[8px] border border-rule-strong bg-cream-raised px-3 !text-[0.75rem]">
            <option value="">All classes</option>
            {m.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button
            type="button"
            aria-pressed={accessOnly}
            onClick={() => setAccessOnly((v) => !v)}
            className={cx('label min-h-11 border px-3 !text-[0.75rem] transition-colors', accessOnly ? 'border-green bg-green text-cream' : 'border-rule-strong text-ink-soft hover:border-ink')}
          >
            AWaRe: Access only
          </button>
          <button
            type="button"
            aria-pressed={compare}
            onClick={() => { setCompare((v) => !v); setSel(null); setNotice(''); }}
            className={cx('label inline-flex min-h-11 items-center gap-2 border px-3 !text-[0.75rem] transition-colors', compare ? 'border-red bg-red text-cream-raised' : 'border-ink text-ink hover:border-red hover:text-red')}
          >
            <GitCompareArrows className="size-4" aria-hidden /> Compare
          </button>
          <div className="flex items-center border border-rule-strong" role="group" aria-label="Zoom">
            <button type="button" aria-label="Zoom out" disabled={zoom === 0} onClick={() => setZoom((z) => z - 1)} className="flex size-11 items-center justify-center disabled:opacity-30"><Minus className="size-4" /></button>
            <span className="label w-8 text-center !text-[0.6875rem] text-muted">{['S', 'M', 'L'][zoom]}</span>
            <button type="button" aria-label="Zoom in" disabled={zoom === 2} onClick={() => setZoom((z) => z + 1)} className="flex size-11 items-center justify-center disabled:opacity-30"><Plus className="size-4" /></button>
          </div>
        </div>
      </div>

      {/* Organism group chips */}
      <div className="-mx-5 mt-3 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <div className="flex gap-2 pb-1">
          {groupsShown.map((g) => (
            <button key={g.id} type="button" onClick={() => jumpTo(g.id)} className="label min-h-9 shrink-0 rounded-full border border-rule-strong px-3 !text-[0.6875rem] text-ink-soft hover:border-red hover:text-red">
              {g.name}
            </button>
          ))}
        </div>
      </div>

      </div>

      {compare && (
        <p className="mt-3 border-l-2 border-red bg-red-wash/60 px-3 py-2 text-[1rem]">
          <strong>Compare mode.</strong> Tap 2 or 3 drug names at the top of the grid. Rows that both drugs cover will pulse red.
        </p>
      )}

      {/* The grid */}
      <div
        ref={scrollRef}
        onClick={onClick}
        data-zoom={zoom}
        data-lenis-prevent className="mx relative mt-3 scroll-mt-24 overflow-auto overscroll-contain rounded-[8px] border border-ink bg-cream-raised"
        style={{ '--cell': ZOOM[zoom], maxHeight: 'clamp(420px, calc(100dvh - 9rem), 920px)' } as CSSProperties}
      >
        <style>{markCss + css + cmpCss}</style>
        <table className="border-separate border-spacing-0">
          <thead ref={theadRef}>
            <tr>
              <th rowSpan={2} scope="col" className="mx-org sticky left-0 top-0 z-30 border-b border-r border-ink bg-cream-raised p-2 text-left align-bottom">
                <span className="label block !text-[0.6875rem] leading-tight text-muted">Organism ↓<br />Drug →</span>
                <span className="label mt-1 block !text-[0.6875rem] text-ink">{vis.drugs.length} × {vis.orgs.length}</span>
              </th>
              {classSpans.map((s, i) => (
                <th key={`${s.id}-${i}`} colSpan={s.n} scope="colgroup" className="sticky top-0 z-20 h-7 max-w-0 border-b border-l border-rule bg-paper px-1 text-left">
                  <span className="label block truncate !text-[0.6875rem] !tracking-[0.06em] text-red" title={s.name}>{s.name}</span>
                </th>
              ))}
            </tr>
            <tr>
              {vis.drugs.map((di) => (
                <th key={di} data-dh={di} scope="col" className="sticky top-7 z-20 h-28 border-b md:h-36 border-ink bg-cream-raised p-0 align-bottom">
                  <button type="button" data-k={`d:${di}`} className="mx-auto flex h-full w-[var(--cell)] items-end justify-center pb-1.5 hover:text-red" title={m.drugs[di].name}>
                    <span className="label max-h-[6.25rem] rotate-180 truncate !text-[0.6875rem] md:max-h-[8.25rem] !tracking-[0.03em] [writing-mode:vertical-rl]">{m.drugs[di].name}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vis.orgs.map((oi) => {
              const g = m.orgs[oi].group;
              const header = g !== lastGroup;
              lastGroup = g;
              return [
                header && (
                  <tr key={`g-${g}`} data-group={g}>
                    <th scope="colgroup" className="mx-org sticky left-0 z-10 border-b border-rule bg-paper px-2 py-1 text-left">
                      <span className="label block truncate !text-[0.6875rem] text-red">{m.groups.find((x) => x.id === g)?.name}</span>
                    </th>
                    <td colSpan={vis.drugs.length} className="border-b border-rule bg-paper" />
                  </tr>
                ),
                <Row key={oi} m={m} oi={oi} drugs={vis.drugs} showDrafts={showDrafts} />,
              ];
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3"><Legend compact /></div>
      <p className="label mt-3 hidden items-center gap-2 !text-[0.6875rem] text-muted max-md:portrait:flex">
        <RotateCw className="size-3.5" aria-hidden /> Turn your phone sideways to see more drugs at once
      </p>

      {compare && (
        <CompareTray
          m={m} picked={picked} cmp={cmp} notice={notice} pearls={pearls}
          onlyPicked={onlyPicked} setOnlyPicked={setOnlyPicked}
          remove={togglePick} clear={() => { setPicked([]); setNotice(''); }} close={() => { setCompare(false); setOnlyPicked(false); }}
        />
      )}
      <DetailPanel m={m} sel={sel} setSel={setSel} showDrafts={showDrafts} />
    </div>
  );
}

/* ---------- Compare tray: the Redundancy Detector ---------- */
const VERDICT_TONE: Record<PearlLite['verdict'], [string, string]> = {
  redundant: ['Redundant', 'text-red'],
  depends: ['It depends', 'text-gold-ink'],
  complementary: ['Complementary', 'text-green'],
  synergy: ['Synergy', 'text-green'],
};

function CompareTray({ m, picked, cmp, notice, pearls, onlyPicked, setOnlyPicked, remove, clear, close }: {
  m: CompactMatrix; picked: number[]; cmp: ReturnType<typeof compareDrugs> | null; notice: string; pearls: PearlLite[];
  onlyPicked: boolean; setOnlyPicked: (v: boolean) => void; remove: (di: number) => void; clear: () => void; close: () => void;
}) {
  const reduce = useReducedMotion();
  // Folded on phones so the pulsing grid stays visible; one tap unfolds the details.
  const [open, setOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= 768);
  const names = picked.map((di) => m.drugs[di].name);
  const matched = findPearls(pearls, picked.map((di) => m.drugs[di].id));
  const orgChips = (list: number[]) => (
    <ul className="mt-1.5 flex flex-wrap gap-1">
      {list.map((oi) => <li key={oi} className="border border-rule bg-cream px-1.5 text-[0.9375rem] italic">{m.orgs[oi].short}</li>)}
    </ul>
  );
  const question = picked.length >= 2 ? `What does ${names[1]} add?` : '';

  return (
    <motion.section
      aria-label="Compare drugs"
      initial={reduce ? false : { y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 bottom-[calc(3.5rem+1px+env(safe-area-inset-bottom))] lg:bottom-0 z-40 border-t-2 border-red bg-cream-raised shadow-[0_-10px_30px_rgb(0_0_0/0.14)] md:bottom-0 md:pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mr-1 hidden !text-[0.6875rem] text-red sm:inline">Redundancy Detector</span>
          {picked.map((di, k) => (
            <button key={di} type="button" onClick={() => remove(di)} className="label inline-flex min-h-9 max-w-[46vw] items-center gap-1.5 border border-ink bg-gold-wash pl-2 pr-1 !text-[0.6875rem] sm:max-w-none" aria-label={`Remove ${m.drugs[di].name}`}>
              <span className="text-muted">{k + 1}</span><span className="truncate">{m.drugs[di].name}</span><X className="size-3.5 shrink-0" aria-hidden />
            </button>
          ))}
          {picked.length < 3 && <span className="label !text-[0.6875rem] text-muted">{picked.length === 0 ? 'Tap drug names in the grid' : 'Add another drug'}</span>}
          <span className="ml-auto flex items-center gap-1">
            {picked.length > 0 && (
              <button type="button" onClick={() => setOnlyPicked(!onlyPicked)} aria-pressed={onlyPicked} className={cx('label min-h-9 border px-2 !text-[0.6875rem]', onlyPicked ? 'border-ink bg-ink text-cream' : 'border-rule-strong text-ink-soft')}>
                Only these
              </button>
            )}
            {picked.length > 0 && <button type="button" onClick={clear} className="label min-h-9 px-2 !text-[0.6875rem] text-muted hover:text-ink">Clear</button>}
            {cmp && (
              <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Hide details' : 'Show details'} className="flex size-9 items-center justify-center text-ink">
                <ChevronDown className={cx('size-5 transition-transform', !open && 'rotate-180')} />
              </button>
            )}
            <button type="button" onClick={close} aria-label="Leave compare mode" className="flex size-9 items-center justify-center text-muted hover:text-ink"><X className="size-5" /></button>
          </span>
        </div>
        {notice && <p className="mt-1 text-[0.9375rem] text-red">{notice}</p>}

        {cmp && (
          <>
            <button type="button" onClick={() => setOpen(!open)} className="mt-2 block text-left font-display text-xl leading-tight sm:text-2xl">
              <span className="text-red">{cmp.overlap.length}</span> organism{cmp.overlap.length === 1 ? '' : 's'} covered twice.{' '}
              <span className="italic underline decoration-rule-strong underline-offset-4 md:no-underline">{question}</span>
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reduce ? undefined : { height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div data-lenis-prevent className="mt-3 grid max-h-[42dvh] gap-4 md:max-h-[34dvh] overflow-y-auto pb-1 md:grid-cols-2">
                    <div className="space-y-3">
                      {cmp.adds.map((a) => (
                        <div key={a.di}>
                          {a.orgs.length === 0 ? (
                            <p className="text-[1.0625rem] leading-snug"><strong className="text-red">{m.drugs[a.di].name} adds nothing</strong> that {picked.slice(0, picked.indexOf(a.di)).map((di) => m.drugs[di].name).join(' and ')} {picked.indexOf(a.di) > 1 ? 'do' : 'does'} not already cover.</p>
                          ) : (
                            <>
                              <p className="text-[1.0625rem] leading-snug"><strong>{m.drugs[a.di].name} adds</strong> {a.orgs.length} organism{a.orgs.length === 1 ? '' : 's'}:</p>
                              {orgChips(a.orgs)}
                            </>
                          )}
                        </div>
                      ))}
                      {cmp.overlap.length > 0 && (
                        <div>
                          <p className="label !text-[0.6875rem] text-red">Covered twice</p>
                          {orgChips(cmp.overlap)}
                        </div>
                      )}
                    </div>
                    <div className="space-y-3">
                      {matched.map((pl) => (
                        <div key={pl.id} className="border border-rule bg-cream p-3">
                          <p className={cx('label !text-[0.6875rem]', VERDICT_TONE[pl.verdict][1])}>{VERDICT_TONE[pl.verdict][0]} · {pl.title}</p>
                          <p className="mt-1 text-[1rem] leading-snug">{pl.note}</p>
                        </div>
                      ))}
                      <p className="text-[0.875rem] leading-snug text-muted">
                        Coverage counts only Preferred and Active ratings. Overlap is not always wrong: synergy (for example, ampicillin with gentamicin for enterococcal endocarditis) is deliberate.
                      </p>
                      <p className="flex flex-wrap gap-x-4">
                        {picked.map((di) => <Link key={di} href={`/reference/drugs/${m.drugs[di].id}`} className="label inline-flex min-h-9 items-center !text-[0.6875rem] text-red hover:underline">{m.drugs[di].name} page →</Link>)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </motion.section>
  );
}

/* ---------- Detail panel: bottom sheet on phones, side panel on large screens ---------- */
const AWARE_TONE: Record<string, string> = { Access: 'border-green text-green', Watch: 'border-gold text-gold-ink', Reserve: 'border-red text-red', 'Not classified': 'border-rule-strong text-muted' };
const Aware = ({ g }: { g: string }) => <span className={cx('label inline-flex h-6 items-center border px-2 !text-[0.6875rem]', AWARE_TONE[g])}>AWaRe {g}</span>;

function DetailPanel({ m, sel, setSel, showDrafts }: { m: CompactMatrix; sel: Sel; setSel: (s: Sel) => void; showDrafts: boolean }) {
  const reduce = useReducedMotion();
  const breadth = useMemo(() => drugBreadth(m), [m]);
  return (
    <AnimatePresence>
      {/* On phones a tap outside the sheet closes it; on a laptop the grid stays live beside it. */}
      {sel && <button key="shade" type="button" aria-hidden tabIndex={-1} onClick={() => setSel(null)} className="fixed inset-0 z-[45] bg-ink/40 lg:hidden" />}
      {sel && (
        <motion.aside
          key="panel"
          role="dialog"
          aria-label="Details"
          initial={reduce ? false : { y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? undefined : { y: 40, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          data-lenis-prevent className="fixed inset-x-0 bottom-0 z-50 max-h-[76dvh] overflow-y-auto overscroll-contain rounded-t-[22px] border-t border-rule-strong bg-cream-raised px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_40px_rgb(0_0_0/0.25)] lg:inset-x-auto lg:bottom-6 lg:right-6 lg:top-auto lg:max-h-[75dvh] lg:w-[26rem] lg:rounded-[18px] lg:border"
        >
          <span aria-hidden className="mx-auto mb-2 block h-1 w-10 rounded-full bg-rule-strong lg:hidden" />
          <div className="relative">
            <button type="button" onClick={() => setSel(null)} aria-label="Close" className="absolute -right-2 -top-1 z-10 grid size-11 place-items-center rounded-full bg-cream-raised text-ink-soft hover:text-ink">
              <X className="size-5" />
            </button>
            <div className="[&>div>p:first-child]:pr-11">{panelBody(m, sel, setSel, showDrafts, breadth)}</div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function panelBody(m: CompactMatrix, sel: NonNullable<Sel>, setSel: (s: Sel) => void, showDrafts: boolean, breadth: number[]) {
  const link = (label: string, s: Sel) => (
    <button type="button" onClick={() => setSel(s)} className="min-h-11 rounded-full border border-rule-strong px-4 text-left text-[0.9375rem] font-semibold text-ink hover:border-ink">{label}</button>
  );

  if (sel.kind === 'cell') {
    const d = m.drugs[sel.di], o = m.orgs[sel.oi];
    const i = cellIndex(m, sel.di, sel.oi);
    const shown = shownAt(m, i, showDrafts);
    const reviewed = m.reviewed[i] === '1';
    const src = m.sources[m.source[i]];
    // What to look at next: up to four other drugs that reliably cover this bug, first choices before the rest.
    const cover = drugsForOrganism(m, sel.oi, showDrafts).filter((x) => x.di !== sel.di && (x.shown === 'preferred' || x.shown === 'active'))
      .sort((x, y) => Number(y.shown === 'preferred') - Number(x.shown === 'preferred')).slice(0, 4);
    return (
      <div>
        <p className="label !text-[0.6875rem] text-muted">{d.name} × <span className="normal-case italic">{o.short}</span></p>
        <div className="mt-2 flex items-center gap-3">
          <RatingSwatch rating={shown} className="!size-8 text-base" />
          <div>
            <p className="font-display text-2xl leading-tight">{RATING_META[shown].label}</p>
            
          </div>
        </div>
        {shown !== 'unreviewed' && <p className="mt-3 text-[1.0625rem] leading-snug text-ink">{m.reasons[m.reason[i]]}</p>}
        {shown !== 'unreviewed' && m.india[i] && (
          <p className="mt-3 border-l-2 border-gold pl-3 text-[1rem] leading-snug"><span className="label mr-1 !text-[0.6875rem] text-gold-ink">India</span>{m.india[i]}</p>
        )}
        {!m.india[i] && o.india && (
          <p className="mt-3 border-l-2 border-gold pl-3 text-[1rem] leading-snug text-ink-soft"><span className="label mr-1 !text-[0.6875rem] text-gold-ink">India context</span>{o.india}</p>
        )}
        {cover.length > 0 && (
          <div className="mt-4 rounded-[12px] bg-paper/70 p-3">
            <p className="text-[0.9375rem] font-bold">{shown === 'preferred' || shown === 'active' ? `Also cover ${o.short} in this chart` : `These cover ${o.short} in this chart`}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {cover.map((x) => (
                <li key={x.di}><button type="button" onClick={() => setSel({ kind: 'cell', di: x.di, oi: sel.oi })} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-rule-strong bg-cream-raised px-3 text-[0.9375rem] font-semibold hover:border-ink"><RatingSwatch rating={x.shown} className="!size-4 !text-[0.6875rem]" />{x.drug.name}</button></li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Aware g={d.aware} />
          <span className="label !text-[0.6875rem] text-muted">{m.classes.find((c) => c.id === d.cls)?.name}</span>
        </div>
        {src && (
          <p className="mt-3 text-[0.9375rem] leading-snug text-muted">
            <span className="label mr-1 !text-[0.6875rem] text-ink">Source</span>
            {src.url ? <a href={src.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{src.full}</a> : src.full}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/reference/drugs/${d.id}`} className="inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-[0.9375rem] font-semibold text-cream hover:bg-red">{d.name}: dose and details</Link>
          {link(`Everything ${d.name} covers`, { kind: 'drug', di: sel.di })}
          {link(`Drugs for ${o.short}`, { kind: 'org', oi: sel.oi })}
        </div>
      </div>
    );
  }

  if (sel.kind === 'drug') {
    const d = m.drugs[sel.di];
    const cov = organismsForDrug(m, sel.di, showDrafts);
    const chips = (list: { oi: number; shown: DisplayRating }[]) => (
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {list.map(({ oi, shown }) => (
          <li key={oi}>
            <button type="button" onClick={() => setSel({ kind: 'cell', di: sel.di, oi })} className="inline-flex min-h-8 items-center gap-1.5 border border-rule px-2 text-[0.9375rem] italic hover:border-ink">
              <RatingSwatch rating={shown} className="!size-4 !text-[0.6875rem]" />{m.orgs[oi].short}
            </button>
          </li>
        ))}
      </ul>
    );
    return (
      <div>
        <p className="label !text-[0.6875rem] text-muted">{m.classes.find((c) => c.id === d.cls)?.name}</p>
        <p className="mt-1 font-display text-2xl leading-tight">{d.name}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2"><Aware g={d.aware} /><span className="label !text-[0.6875rem] text-muted">Reliably covers {breadth[sel.di]} of {m.orgs.length}</span></div>
        {cov.preferred.length + cov.active.length === 0 && cov.conditional.length === 0 && <p className="mt-3 text-ink-soft">{showDrafts ? 'No reliable cover among these organisms.' : 'Ratings for this drug are awaiting review.'}</p>}
        {cov.preferred.length > 0 && <><p className="label mt-4 !text-[0.6875rem] text-ink">First-line choice for</p>{chips(cov.preferred)}</>}
        {cov.active.length > 0 && <><p className="label mt-4 !text-[0.6875rem] text-ink">Also reliably covers</p>{chips(cov.active)}</>}
        {cov.conditional.length > 0 && <><p className="label mt-4 !text-[0.6875rem] text-ink">Only in urine, in combination, or depending on susceptibility</p>{chips(cov.conditional)}</>}
        <Link href={`/reference/drugs/${d.id}`} className="label mt-5 inline-flex min-h-11 items-center bg-ink px-4 !text-[0.75rem] text-cream hover:bg-red">Open the {d.name} page →</Link>
      </div>
    );
  }

  const o = m.orgs[sel.oi];
  const list = drugsForOrganism(m, sel.oi, showDrafts);
  return (
    <div>
      <p className="label !text-[0.6875rem] text-muted">{m.groups.find((g) => g.id === o.group)?.name}</p>
      <p className="mt-1 font-display text-2xl italic leading-tight">{o.name}</p>
      {o.india && <p className="mt-2 border-l-2 border-gold pl-3 text-[1rem] leading-snug text-ink-soft"><span className="label mr-1 !text-[0.6875rem] text-gold-ink">India</span>{o.india}</p>}
      <p className="label mt-4 !text-[0.6875rem] text-ink">Drugs that cover it · Access first, then narrowest</p>
      {list.length === 0 && <p className="mt-2 text-ink-soft">{showDrafts ? 'No drug in the matrix reliably covers it.' : 'Ratings are awaiting review.'}</p>}
      <ul className="mt-2 divide-y divide-rule border-y border-rule">
        {list.map((x) => (
          <li key={x.di}>
            <button type="button" onClick={() => setSel({ kind: 'cell', di: x.di, oi: sel.oi })} className="flex min-h-11 w-full items-center gap-3 text-left hover:bg-paper/60">
              <RatingSwatch rating={x.shown} className="!size-5 !text-[0.6875rem]" />
              <span className="flex-1 text-[1rem]">{x.drug.name}</span>
              <span className="label !text-[0.6875rem] text-muted">{RATING_META[x.shown].label} · covers {x.breadth}</span>
            </button>
          </li>
        ))}
      </ul>
      <Link href={`/reference/organisms/${o.id}`} className="label mt-5 inline-flex min-h-11 items-center bg-ink px-4 !text-[0.75rem] text-cream hover:bg-red">Open the {o.short} page →</Link>
    </div>
  );
}
