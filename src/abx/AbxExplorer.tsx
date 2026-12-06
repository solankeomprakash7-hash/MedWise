import * as React from 'react';
import { Search, X } from 'lucide-react';
import { CLASSES, DRUGS, ORGS, SOURCES, rating, type Aware, type Drug, type Rating } from './data';

/* MedWise antibiotic explorer (/antibiotics): which drug usually covers which organism group.
   A free reference, no sign-in. Design: DESIGN.md (clinical tools: dense, table-like, built for scanning). */

const LABEL: Record<Rating, string> = { 2: 'Usually active', 1: 'Variable', 0: 'Not active' };
const MAX_COMBINE = 3;

function Dot({ r, org }: { r: Rating; org?: string }) {
  const label = org ? `${org}: ${LABEL[r]}` : LABEL[r];
  return <span className={`abx-dot abx-dot--${r}`} role="img" aria-label={label} title={label} />;
}

function AwareChip({ a }: { a: Aware }) {
  return <span className={`abx-aware abx-aware--${a.toLowerCase()}`}>{a}</span>;
}

export default function AbxExplorer() {
  const [q, setQ] = React.useState('');
  const [cls, setCls] = React.useState<string>('All');
  const [aware, setAware] = React.useState<Aware | 'All'>('All');
  const [oral, setOral] = React.useState(false);
  const [must, setMust] = React.useState<number[]>([]);
  const [variableOk, setVariableOk] = React.useState(false);
  const [open, setOpen] = React.useState<string | null>(null);
  const [combo, setCombo] = React.useState<string[]>([]);

  const min = variableOk ? 1 : 2;
  const query = q.trim().toLowerCase();
  const shown = DRUGS.filter(d =>
    (!query || `${d.name} ${d.aka ?? ''} ${d.cls}`.toLowerCase().includes(query)) &&
    (cls === 'All' || d.cls === cls) &&
    (aware === 'All' || d.aware === aware) &&
    (!oral || d.routes.includes('Oral')) &&
    must.every(i => rating(d, i) >= min));
  const groups = CLASSES.map(c => [c, shown.filter(d => d.cls === c)] as const).filter(([, ds]) => ds.length);

  const toggleMust = (i: number) => setMust(m => (m.includes(i) ? m.filter(x => x !== i) : [...m, i]));
  const toggleCombo = (id: string) => setCombo(c => (c.includes(id) ? c.filter(x => x !== id) : c.length < MAX_COMBINE ? [...c, id] : c));
  const filtered = !!query || cls !== 'All' || aware !== 'All' || oral || must.length > 0;
  const reset = () => { setQ(''); setCls('All'); setAware('All'); setOral(false); setMust([]); setVariableOk(false); };

  const comboDrugs = combo.map(id => DRUGS.find(d => d.id === id)!);
  const comboBest = ORGS.map((_, i) => Math.max(0, ...comboDrugs.map(d => rating(d, i))) as Rating);
  const gaps = ORGS.filter((_, i) => comboBest[i] === 0).map(o => o.name);
  const weak = ORGS.filter((_, i) => comboBest[i] === 1).map(o => o.name);

  return (
    <div className="min-h-screen bg-surface pb-40">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 btn-secondary z-50">Skip to content</a>
      <header className="bg-card border-b border-line">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <a href="/" className="flex items-center gap-2 h-11 shrink-0" aria-label="MedWise home">
              <img src="/brand/logo-mark.png" alt="" width={32} height={32} className="h-8 w-8" />
              <img src="/brand/logo-word.png" alt="MedWise" height={20} className="h-5 w-auto hidden sm:block" />
            </a>
            <span className="h-6 w-px bg-line hidden sm:block" />
            <span className="text-base font-medium text-ink truncate">Antibiotic explorer</span>
          </div>
          <a href="/ecg" className="text-sm font-medium text-muted hover:text-ink">MedWise ECG</a>
        </div>
      </header>

      <main id="main" className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        <p className="eyebrow eyebrow-dot">Free reference</p>
        <h1 className="mt-3 text-[30px] sm:text-[40px] leading-[1.1]">Which antibiotic covers what</h1>
        <p className="mt-3 max-w-[62ch] text-muted">
          The usual activity of {DRUGS.length} antibiotics against the organism groups that decide an empiric choice, in adults and before local resistance.
          Pick the organisms a regimen must cover, or tick up to three drugs to see what they cover together.
        </p>
        <div className="mt-5 max-w-[72ch] rounded-md border border-line bg-card px-4 py-3 text-sm text-ink" role="note">
          <b className="font-medium">Check your hospital antibiogram and the culture.</b>{' '}
          Resistance in India is high and varies between hospitals, and these ratings are awaiting review by a second clinician.
        </div>

        {/* Filters */}
        <section className="card mt-8 p-4 sm:p-5" aria-label="Filters">
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div>
              <label htmlFor="abx-q" className="label">Search</label>
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden />
                <input id="abx-q" type="search" className="input pl-10" placeholder="Drug or class, for example meropenem" value={q} onChange={e => setQ(e.target.value)} autoComplete="off" />
              </div>
            </div>
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label htmlFor="abx-cls" className="label">Class</label>
                <select id="abx-cls" className="input pr-8" value={cls} onChange={e => setCls(e.target.value)}>
                  <option>All</option>
                  {CLASSES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="abx-aware" className="label">WHO AWaRe</label>
                <select id="abx-aware" className="input pr-8" value={aware} onChange={e => setAware(e.target.value as Aware | 'All')}>
                  <option>All</option><option>Access</option><option>Watch</option><option>Reserve</option>
                </select>
              </div>
              <label className="flex items-center gap-2 h-11 text-sm font-medium text-ink cursor-pointer select-none">
                <input type="checkbox" className="abx-check" checked={oral} onChange={e => setOral(e.target.checked)} /> Oral available
              </label>
            </div>
          </div>

          <fieldset className="mt-5">
            <legend className="label">Must cover</legend>
            <div className="flex flex-wrap gap-2">
              {ORGS.map((o, i) => (
                <button key={o.id} type="button" className="abx-toggle" aria-pressed={must.includes(i)} onClick={() => toggleMust(i)} title={o.detail}>{o.name}</button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer select-none">
                <input type="checkbox" className="abx-check" checked={variableOk} onChange={e => setVariableOk(e.target.checked)} /> Count variable activity as cover
              </label>
              {filtered && <button type="button" className="link text-sm" onClick={reset}>Clear filters</button>}
            </div>
          </fieldset>
        </section>

        {/* Legend and count */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite"><span className="font-mono text-ink">{shown.length}</span> of {DRUGS.length} antibiotics</p>
          <ul className="flex flex-wrap gap-4 text-sm text-muted" aria-label="Legend">
            {([2, 1, 0] as Rating[]).map(r => <li key={r} className="flex items-center gap-2"><Dot r={r} /> {LABEL[r]}</li>)}
          </ul>
        </div>

        {/* The table */}
        <div className="card mt-3 overflow-x-auto abx-scroll" tabIndex={0} aria-label="Antibiotic spectrum table, scrolls sideways">
          {shown.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-medium">No antibiotic in this list covers all of that on its own.</p>
              <p className="mt-1 text-sm text-muted">Remove an organism, count variable activity, or tick drugs below to build a combination.</p>
              <button type="button" className="btn-secondary mt-4" onClick={reset}>Clear filters</button>
            </div>
          ) : (
            <table className="abx-table">
              <caption className="sr-only">Usual activity of each antibiotic against each organism group</caption>
              <thead>
                <tr>
                  <th scope="col" className="abx-drug-col text-left">Antibiotic</th>
                  {ORGS.map((o, i) => (
                    <th key={o.id} scope="col" className={must.includes(i) ? 'is-must' : undefined}>
                      <button type="button" className="abx-colhead" aria-pressed={must.includes(i)} onClick={() => toggleMust(i)} title={`${o.detail}. Select to require cover.`}>
                        {o.short}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map(([c, ds]) => (
                <tbody key={c}>
                  <tr className="abx-group"><th scope="rowgroup" colSpan={ORGS.length + 1}><span>{c}</span></th></tr>
                  {ds.map(d => <DrugRow key={d.id} d={d} open={open === d.id} onOpen={() => setOpen(open === d.id ? null : d.id)}
                    inCombo={combo.includes(d.id)} comboFull={combo.length >= MAX_COMBINE} onCombo={() => toggleCombo(d.id)} must={must} />)}
                </tbody>
              ))}
            </table>
          )}
        </div>
        <p className="mt-2 text-sm text-muted md:hidden">Scroll the table sideways to see every organism.</p>

        {/* Sources */}
        <section className="mt-10 max-w-[72ch]" aria-labelledby="abx-src">
          <h2 id="abx-src" className="text-[18px]">Sources and limits</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted list-disc pl-5">
            {SOURCES.map(s => <li key={s}>{s}</li>)}
            <li>Ratings describe adults with normal kidney function. Doses, interactions and allergy decisions need a full drug reference.</li>
          </ul>
          <p className="mt-4 text-sm text-muted">For education and decision support; the clinical decision stays with the treating doctor.</p>
        </section>
      </main>

      {/* Combination tray */}
      {combo.length > 0 && (
        <aside className="abx-tray" aria-label="Combined coverage">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="eyebrow">Together</span>
                {comboDrugs.map(d => (
                  <button key={d.id} type="button" className="chip" onClick={() => toggleCombo(d.id)} aria-label={`Remove ${d.name}`}>{d.name}<X size={14} aria-hidden /></button>
                ))}
                {combo.length < MAX_COMBINE && <span className="text-sm text-muted hidden sm:inline">Tick up to {MAX_COMBINE - combo.length} more</span>}
              </div>
              <button type="button" className="text-sm font-medium text-muted hover:text-ink h-11 px-2 shrink-0" onClick={() => setCombo([])}>Clear</button>
            </div>
            <ul className="abx-combo mt-2" aria-label="Best activity of the combination for each organism group">
              {ORGS.map((o, i) => <li key={o.id}><Dot r={comboBest[i]} org={o.name} /><span>{o.short}</span></li>)}
            </ul>
            <p className="mt-2 text-sm text-ink" aria-live="polite">
              {gaps.length === 0 && weak.length === 0 ? 'Usually covers every group in the table.'
                : <>{gaps.length > 0 && <><b className="font-medium">Not covered:</b> {gaps.join(', ')}. </>}
                  {weak.length > 0 && <><b className="font-medium">Variable:</b> {weak.join(', ')}.</>}</>}
            </p>
          </div>
        </aside>
      )}
    </div>
  );
}

function DrugRow({ d, open, onOpen, inCombo, comboFull, onCombo, must }: {
  d: Drug; open: boolean; onOpen: () => void; inCombo: boolean; comboFull: boolean; onCombo: () => void; must: number[];
}) {
  const panelId = `abx-${d.id}`;
  return (
    <>
      <tr className={open ? 'is-open' : undefined}>
        <th scope="row" className="abx-drug-col">
          <div className="flex items-center gap-2">
            <input type="checkbox" className="abx-check" checked={inCombo} disabled={!inCombo && comboFull} onChange={onCombo}
              aria-label={`Combine ${d.name}`} title={!inCombo && comboFull ? `Up to ${MAX_COMBINE} drugs` : 'Combine'} />
            <button type="button" className="abx-name" aria-expanded={open} aria-controls={panelId} onClick={onOpen}>
              <span className="block">{d.name}{d.site && <span className="text-muted" aria-hidden> *</span>}</span>
              {d.aka && <span className="block text-[12px] font-normal text-muted">{d.aka}</span>}
            </button>
          </div>
        </th>
        {ORGS.map((o, i) => <td key={o.id} className={must.includes(i) ? 'is-must' : undefined}><Dot r={rating(d, i)} org={o.name} /></td>)}
      </tr>
      {open && (
        <tr className="abx-detail" id={panelId}>
          <td colSpan={ORGS.length + 1}>
            <div className="abx-detail-inner mw-rise">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">{d.cls}</span>
                <AwareChip a={d.aware} />
                <span className="chip">{d.routes.join(', ')}</span>
                <span className="chip">Kidney dose change: {d.renal}</span>
              </div>
              {d.site && <p className="mt-3 text-sm font-medium">* {d.site}</p>}
              <ul className="mt-3 space-y-1.5 list-disc pl-5 text-[15px]">
                {d.notes.map(n => <li key={n}>{n}</li>)}
              </ul>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
