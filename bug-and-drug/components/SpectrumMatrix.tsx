'use client';
/* The full Spectrum Matrix: ~95 drugs × ~70 organisms.
   Built for budget phones: cells are plain elements with one shared click handler, and selection
   highlights are drawn with a generated stylesheet, so tapping a cell never re-renders the grid. */
import { memo, useCallback, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, RotateCw, Search, X } from 'lucide-react';
import { RATING_META, type DisplayRating } from '@/lib/ratings';
import { cellIndex, drugBreadth, drugsForOrganism, organismsForDrug, shownAt, visibleIndices, type CompactMatrix } from '@/lib/compact';
import { CELL_CLASS, Legend, RatingSwatch } from './Legend';
import { cx } from './ui';

type Sel = { kind: 'cell'; di: number; oi: number } | { kind: 'drug'; di: number } | { kind: 'org'; oi: number } | null;
const ZOOM = ['16px', '24px', '32px'];

/* ---------- One organism row (memoised: only re-renders when the visible columns change) ---------- */
const Row = memo(function Row({ m, oi, drugs, showDrafts }: { m: CompactMatrix; oi: number; drugs: number[]; showDrafts: boolean }) {
  const o = m.orgs[oi];
  return (
    <tr data-o={oi}>
      <th scope="row" className="mx-org sticky left-0 z-10 border-b border-r border-rule bg-cream-raised p-0 text-left font-normal">
        <button type="button" data-k={`o:${oi}`} className="block w-full truncate px-2 text-left font-serif text-[0.92rem] italic leading-[var(--cell)] max-md:text-[0.82rem] hover:text-red" title={o.name}>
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

export function SpectrumMatrix({ m, showDrafts }: { m: CompactMatrix; showDrafts: boolean }) {
  const [query, setQuery] = useState('');
  const [cls, setCls] = useState('');
  const [accessOnly, setAccessOnly] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [sel, setSel] = useState<Sel>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const theadRef = useRef<HTMLTableSectionElement>(null);

  const vis = useMemo(() => visibleIndices(m, { query, cls, accessOnly }), [m, query, cls, accessOnly]);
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
    else if (t === 'd') setSel({ kind: 'drug', di: +a });
    else if (t === 'o') setSel({ kind: 'org', oi: +a });
  }, []);

  const jumpTo = (groupId: string) => {
    const row = scrollRef.current?.querySelector<HTMLElement>(`[data-group="${groupId}"]`);
    if (row && scrollRef.current) scrollRef.current.scrollTo({ top: row.offsetTop - (theadRef.current?.offsetHeight ?? 0), behavior: 'smooth' });
  };

  // Selection highlight as a tiny stylesheet: no grid re-render on tap.
  const hl = 'background-color: rgb(168 34 27 / 0.12)';
  const css = !sel ? '' : sel.kind === 'cell'
    ? `.mx td[data-d="${sel.di}"],.mx tr[data-o="${sel.oi}"]>td{${hl}} .mx [data-k="c:${sel.di}:${sel.oi}"]{outline:2px solid var(--color-ink);outline-offset:1px} .mx th[data-dh="${sel.di}"] button,.mx tr[data-o="${sel.oi}"] th button{color:var(--color-red)}`
    : sel.kind === 'drug'
      ? `.mx td[data-d="${sel.di}"]{${hl}} .mx th[data-dh="${sel.di}"] button{color:var(--color-red)}`
      : `.mx tr[data-o="${sel.oi}"]>td{${hl}} .mx tr[data-o="${sel.oi}"] th button{color:var(--color-red)}`;

  let lastGroup = '';
  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block lg:w-80">
          <span className="sr-only">Search drugs and organisms</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a drug or organism"
            className="min-h-11 w-full border border-rule-strong bg-cream-raised pl-9 pr-9 font-mono text-[0.8rem] placeholder:text-muted focus:border-ink"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center text-muted">
              <X className="size-4" />
            </button>
          )}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="mx-class">Drug class</label>
          <select id="mx-class" value={cls} onChange={(e) => setCls(e.target.value)} className="label min-h-11 border border-rule-strong bg-cream-raised px-3 !text-[0.65rem]">
            <option value="">All classes</option>
            {m.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button
            type="button"
            aria-pressed={accessOnly}
            onClick={() => setAccessOnly((v) => !v)}
            className={cx('label min-h-11 border px-3 !text-[0.65rem] transition-colors', accessOnly ? 'border-green bg-green text-cream' : 'border-rule-strong text-ink-soft hover:border-ink')}
          >
            AWaRe: Access only
          </button>
          <div className="flex items-center border border-rule-strong" role="group" aria-label="Zoom">
            <button type="button" aria-label="Zoom out" disabled={zoom === 0} onClick={() => setZoom((z) => z - 1)} className="flex size-11 items-center justify-center disabled:opacity-30"><Minus className="size-4" /></button>
            <span className="label w-8 text-center !text-[0.6rem] text-muted">{['S', 'M', 'L'][zoom]}</span>
            <button type="button" aria-label="Zoom in" disabled={zoom === 2} onClick={() => setZoom((z) => z + 1)} className="flex size-11 items-center justify-center disabled:opacity-30"><Plus className="size-4" /></button>
          </div>
        </div>
      </div>

      {/* Organism group chips */}
      <div className="-mx-5 mt-3 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <div className="flex gap-2 pb-1">
          {groupsShown.map((g) => (
            <button key={g.id} type="button" onClick={() => jumpTo(g.id)} className="label min-h-9 shrink-0 rounded-full border border-rule-strong px-3 !text-[0.6rem] text-ink-soft hover:border-red hover:text-red">
              {g.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4"><Legend compact /></div>
      <p className="label mt-3 hidden items-center gap-2 !text-[0.6rem] text-muted max-md:portrait:flex">
        <RotateCw className="size-3.5" aria-hidden /> Turn your phone sideways to see more drugs at once
      </p>

      {vis.noMatch && <p className="mt-4 text-ink-soft">Nothing matches “{query}”.</p>}

      {/* The grid */}
      <div
        ref={scrollRef}
        onClick={onClick}
        data-zoom={zoom}
        className="mx relative mt-3 overflow-auto overscroll-contain border border-ink bg-cream-raised"
        style={{ '--cell': ZOOM[zoom], height: 'clamp(420px, calc(100dvh - 9rem), 920px)' } as CSSProperties}
      >
        <style>{css}</style>
        <table className="border-separate border-spacing-0">
          <thead ref={theadRef}>
            <tr>
              <th rowSpan={2} scope="col" className="mx-org sticky left-0 top-0 z-30 border-b border-r border-ink bg-cream-raised p-2 text-left align-bottom">
                <span className="label block !text-[0.55rem] leading-tight text-muted">Organism ↓<br />Drug →</span>
                <span className="label mt-1 block !text-[0.55rem] text-ink">{vis.drugs.length} × {vis.orgs.length}</span>
              </th>
              {classSpans.map((s, i) => (
                <th key={`${s.id}-${i}`} colSpan={s.n} scope="colgroup" className="sticky top-0 z-20 h-7 max-w-0 border-b border-l border-rule bg-paper px-1 text-left">
                  <span className="label block truncate !text-[0.55rem] !tracking-[0.06em] text-red" title={s.name}>{s.name}</span>
                </th>
              ))}
            </tr>
            <tr>
              {vis.drugs.map((di) => (
                <th key={di} data-dh={di} scope="col" className="sticky top-7 z-20 h-28 border-b md:h-36 border-ink bg-cream-raised p-0 align-bottom">
                  <button type="button" data-k={`d:${di}`} className="mx-auto flex h-full w-[var(--cell)] items-end justify-center pb-1.5 hover:text-red" title={m.drugs[di].name}>
                    <span className="label max-h-[6.25rem] rotate-180 truncate !text-[0.6rem] md:max-h-[8.25rem] !tracking-[0.03em] [writing-mode:vertical-rl]">{m.drugs[di].name}</span>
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
                      <span className="label block truncate !text-[0.55rem] text-red">{m.groups.find((x) => x.id === g)?.name}</span>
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

      <DetailPanel m={m} sel={sel} setSel={setSel} showDrafts={showDrafts} />
    </div>
  );
}

/* ---------- Detail panel: bottom sheet on phones, side panel on large screens ---------- */
const AWARE_TONE: Record<string, string> = { Access: 'border-green text-green', Watch: 'border-gold text-gold-ink', Reserve: 'border-red text-red', 'Not classified': 'border-rule-strong text-muted' };
const Aware = ({ g }: { g: string }) => <span className={cx('label inline-flex h-6 items-center border px-2 !text-[0.6rem]', AWARE_TONE[g])}>AWaRe {g}</span>;

function DetailPanel({ m, sel, setSel, showDrafts }: { m: CompactMatrix; sel: Sel; setSel: (s: Sel) => void; showDrafts: boolean }) {
  const reduce = useReducedMotion();
  const breadth = useMemo(() => drugBreadth(m), [m]);
  return (
    <AnimatePresence>
      {sel && (
        <motion.aside
          key="panel"
          role="dialog"
          aria-label="Details"
          initial={reduce ? false : { y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? undefined : { y: 40, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[62dvh] overflow-y-auto border-t-2 border-ink bg-cream-raised px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-4 shadow-[0_-12px_40px_rgb(0_0_0/0.18)] lg:inset-x-auto lg:bottom-6 lg:right-6 lg:top-auto lg:max-h-[75dvh] lg:w-[26rem] lg:border-2"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">{panelBody(m, sel, setSel, showDrafts, breadth)}</div>
            <button type="button" onClick={() => setSel(null)} aria-label="Close" className="-mr-2 -mt-1 flex size-11 shrink-0 items-center justify-center text-muted hover:text-ink">
              <X className="size-5" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function panelBody(m: CompactMatrix, sel: NonNullable<Sel>, setSel: (s: Sel) => void, showDrafts: boolean, breadth: number[]) {
  const link = (label: string, s: Sel) => (
    <button type="button" onClick={() => setSel(s)} className="label min-h-9 border border-rule-strong px-3 !text-[0.6rem] text-ink hover:border-ink">{label}</button>
  );

  if (sel.kind === 'cell') {
    const d = m.drugs[sel.di], o = m.orgs[sel.oi];
    const i = cellIndex(m, sel.di, sel.oi);
    const shown = shownAt(m, i, showDrafts);
    const reviewed = m.reviewed[i] === '1';
    const src = m.sources[m.source[i]];
    return (
      <div>
        <p className="label !text-[0.6rem] text-muted">{d.name} × <span className="normal-case italic">{o.short}</span></p>
        <div className="mt-2 flex items-center gap-3">
          <RatingSwatch rating={shown} className="!size-8 text-base" />
          <div>
            <p className="font-display text-2xl leading-tight">{RATING_META[shown].label}</p>
            <p className="label !text-[0.58rem] text-muted">{reviewed ? 'Reviewed by specialists' : showDrafts ? 'Draft · awaiting specialist review' : 'Awaiting specialist review'}</p>
          </div>
        </div>
        {shown !== 'unreviewed' && <p className="mt-3 text-[1.05rem] leading-snug text-ink">{m.reasons[m.reason[i]]}</p>}
        {shown !== 'unreviewed' && m.india[i] && (
          <p className="mt-3 border-l-2 border-gold pl-3 text-[1rem] leading-snug"><span className="label mr-1 !text-[0.58rem] text-gold-ink">India</span>{m.india[i]}</p>
        )}
        {!m.india[i] && o.india && (
          <p className="mt-3 border-l-2 border-gold pl-3 text-[0.98rem] leading-snug text-ink-soft"><span className="label mr-1 !text-[0.58rem] text-gold-ink">India context</span>{o.india}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Aware g={d.aware} />
          <span className="label !text-[0.58rem] text-muted">{m.classes.find((c) => c.id === d.cls)?.name}</span>
        </div>
        {src && (
          <p className="mt-3 text-[0.9rem] leading-snug text-muted">
            <span className="label mr-1 !text-[0.58rem] text-ink">Source</span>
            {src.url ? <a href={src.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{src.full}</a> : src.full}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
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
            <button type="button" onClick={() => setSel({ kind: 'cell', di: sel.di, oi })} className="inline-flex min-h-8 items-center gap-1.5 border border-rule px-2 text-[0.92rem] italic hover:border-ink">
              <RatingSwatch rating={shown} className="!size-4 !text-[0.55rem]" />{m.orgs[oi].short}
            </button>
          </li>
        ))}
      </ul>
    );
    return (
      <div>
        <p className="label !text-[0.6rem] text-muted">{m.classes.find((c) => c.id === d.cls)?.name}</p>
        <p className="mt-1 font-display text-2xl leading-tight">{d.name}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2"><Aware g={d.aware} /><span className="label !text-[0.58rem] text-muted">Reliably covers {breadth[sel.di]} of {m.orgs.length}</span></div>
        {cov.preferred.length + cov.active.length === 0 && cov.conditional.length === 0 && <p className="mt-3 text-ink-soft">{showDrafts ? 'No reliable cover among these organisms.' : 'Ratings for this drug are awaiting review.'}</p>}
        {cov.preferred.length > 0 && <><p className="label mt-4 !text-[0.6rem] text-ink">First-line choice for</p>{chips(cov.preferred)}</>}
        {cov.active.length > 0 && <><p className="label mt-4 !text-[0.6rem] text-ink">Also reliably covers</p>{chips(cov.active)}</>}
        {cov.conditional.length > 0 && <><p className="label mt-4 !text-[0.6rem] text-ink">Only in urine, in combination, or depending on susceptibility</p>{chips(cov.conditional)}</>}
        <p className="label mt-5 !text-[0.58rem] text-muted">Full drug page arrives in Phase 3</p>
      </div>
    );
  }

  const o = m.orgs[sel.oi];
  const list = drugsForOrganism(m, sel.oi, showDrafts);
  return (
    <div>
      <p className="label !text-[0.6rem] text-muted">{m.groups.find((g) => g.id === o.group)?.name}</p>
      <p className="mt-1 font-display text-2xl italic leading-tight">{o.name}</p>
      {o.india && <p className="mt-2 border-l-2 border-gold pl-3 text-[0.98rem] leading-snug text-ink-soft"><span className="label mr-1 !text-[0.58rem] text-gold-ink">India</span>{o.india}</p>}
      <p className="label mt-4 !text-[0.6rem] text-ink">Drugs that cover it, narrowest first</p>
      {list.length === 0 && <p className="mt-2 text-ink-soft">{showDrafts ? 'No drug in the matrix reliably covers it.' : 'Ratings are awaiting review.'}</p>}
      <ul className="mt-2 divide-y divide-rule border-y border-rule">
        {list.map((x) => (
          <li key={x.di}>
            <button type="button" onClick={() => setSel({ kind: 'cell', di: x.di, oi: sel.oi })} className="flex min-h-11 w-full items-center gap-3 text-left hover:bg-paper/60">
              <RatingSwatch rating={x.shown} className="!size-5 !text-[0.6rem]" />
              <span className="flex-1 text-[1rem]">{x.drug.name}</span>
              <span className="label !text-[0.55rem] text-muted">{RATING_META[x.shown].label} · covers {x.breadth}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="label mt-5 !text-[0.58rem] text-muted">Full organism page arrives in Phase 3</p>
    </div>
  );
}
