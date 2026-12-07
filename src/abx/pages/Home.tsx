import * as React from 'react';
import { ChevronRight, Check, Search } from 'lucide-react';
import { SYNDROMES } from '../syndromes';
import { CASES } from '../cases';
import { useAbx } from '../ui';
import { LESSONS } from '../basics';

/* Learn: one screen. A short intro, a search across syndromes and settings, the syndromes, and a way into practice. */

const norm = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, ' ');

export default function Home() {
  const { p } = useAbx();
  const [q, setQ] = React.useState('');
  const answered = Object.keys(p.cases).length, right = Object.values(p.cases).filter(Boolean).length;
  const missed = Object.values(p.cases).filter(v => v === false).length;
  const terms = norm(q).split(/\s+/).filter(Boolean);

  // search matches a setting when every term appears in its syndrome or setting text
  const hits = terms.length ? SYNDROMES.flatMap(s => s.scenarios.filter(c => {
    const hay = norm([s.name, s.system, s.blurb, c.label, c.title, c.who, ...c.organisms.map(o => o.name), ...c.first.map(r => r.text)].join(' '));
    return terms.every(t => hay.includes(t));
  }).map(c => ({ s, c }))) : [];

  return (
    <section className="flex flex-col gap-10">
      <div className="max-w-3xl">
        <p className="eyebrow eyebrow-dot">MedWise Antibiotics</p>
        <h1 className="mt-3 text-[32px] md:text-[48px] leading-[1.06]">The right empiric antibiotic, and why</h1>
        <p className="mt-4 text-[17px] text-muted max-w-[60ch]">
          Pick the syndrome and the setting. You get the guideline regimen first, then the organisms it targets and what each drug covers.
          Built on the 2025 Indian national treatment guidelines, with ATS/IDSA, IDSA 2026 and Surviving Sepsis 2026 alongside.
        </p>
      </div>

      <a href="#/basics" className="abx-hero p-5 md:p-7 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center group" aria-label="Basics: antibiotics from zero, in four lessons">
        <div>
          <p className="eyebrow" style={{ color: '#b9bccd' }}>New to antibiotics? Start here</p>
          <p className="mt-2 text-[22px] md:text-[26px] font-medium leading-snug" style={{ color: '#fff' }}>The organisms, the drugs, stewardship, then build your own regimen</p>
          <ol className="mt-4 flex flex-wrap gap-2">
            {LESSONS.map(l => { const done = (p.lessons[l.id] ?? 0) > 0; return (
              <li key={l.id} className="inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full text-[14px]" style={{ background: 'rgb(255 255 255 / .08)', color: '#e6e7ef' }}>
                <span className={`abx-num ${done ? "is-done" : ""}`} style={{ width: 24, height: 24, borderRadius: 999, fontSize: 12 }}>{done ? <Check size={13} aria-hidden /> : l.n}</span>{l.title}
              </li>); })}
          </ol>
        </div>
        <span className="btn-accent btn-arrow justify-self-start">{LESSONS.some(l => p.lessons[l.id]) ? 'Continue the basics' : 'Start the basics'}</span>
      </a>

      <div className="max-w-2xl">
        <label htmlFor="abx-q" className="sr-only">Search syndromes, settings and organisms</label>
        <div className="relative">
          <Search size={20} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input id="abx-q" type="search" className="abx-search" placeholder="Search: pyelonephritis, ICU, Pseudomonas, scrub…" value={q} onChange={e => setQ(e.target.value)} autoComplete="off" />
        </div>
        {terms.length > 0 && (
          <div className="mt-3" aria-live="polite">
            {hits.length ? (
              <ul className="card divide-y divide-line">
                {hits.slice(0, 12).map(({ s, c }) => (
                  <li key={`${s.id}/${c.id}`}><a href={`#/s/${s.id}/${c.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface">
                    <span><span className="block text-[15px] font-medium">{c.title}</span><span className="block text-sm text-muted">{s.name}</span></span>
                    <ChevronRight size={18} className="text-muted shrink-0" aria-hidden />
                  </a></li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted">No setting matches “{q}”. Try a syndrome or organism name.</p>}
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {SYNDROMES.map(s => {
          const seen = s.scenarios.filter(c => p.seen.includes(`${s.id}/${c.id}`)).length;
          return (
            <div key={s.id} className="card p-5 md:p-6 flex flex-col gap-3">
              <a href={`#/s/${s.id}`} className="flex items-start justify-between gap-3 group">
                <div>
                  <p className="eyebrow">{s.system}</p>
                  <h2 className="mt-1 text-[20px] leading-snug group-hover:underline underline-offset-4 decoration-line-strong">{s.name}</h2>
                </div>
                <span className="font-mono text-sm text-muted shrink-0 mt-1" aria-label={`${seen} of ${s.scenarios.length} settings studied`}>{seen}/{s.scenarios.length}</span>
              </a>
              <p className="text-[15px] text-muted">{s.blurb}</p>
              <div className="flex flex-wrap gap-1.5 mt-auto">
                {s.scenarios.map(c => { const done = p.seen.includes(`${s.id}/${c.id}`); return (
                  <a key={c.id} href={`#/s/${s.id}/${c.id}`} className={`${done ? 'chip-accent' : 'chip'} hover:border-ink`}>{done && <Check size={12} aria-hidden />}{c.label}</a>); })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <a href="#/practise" className="card p-5 md:p-6 flex items-center justify-between gap-4 group">
          <div>
            <p className="eyebrow">Practise</p>
            <h2 className="mt-1 text-[20px]">{CASES.length} bedside cases</h2>
            <p className="mt-1 text-sm text-muted">{answered ? <>You have answered <span className="font-mono text-ink">{answered}</span>, <span className="font-mono text-ink">{right}</span> correctly.</> : 'A patient, one decision, and the reasoning behind the answer.'}</p>
          </div>
          <ChevronRight size={20} className="text-line-strong shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
        </a>
        {missed > 0 ? (
          <a href="#/practise/missed" className="card p-5 md:p-6 flex items-center justify-between gap-4 group">
            <div>
              <p className="eyebrow">Review</p>
              <h2 className="mt-1 text-[20px]">{missed} {missed === 1 ? 'case' : 'cases'} to retry</h2>
              <p className="mt-1 text-sm text-muted">The ones you got wrong, until you get them right.</p>
            </div>
            <ChevronRight size={20} className="text-line-strong shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
          </a>
        ) : (
          <a href="#/spectrum" className="card p-5 md:p-6 flex items-center justify-between gap-4 group">
            <div>
              <p className="eyebrow">Spectrum</p>
              <h2 className="mt-1 text-[20px]">What covers what</h2>
              <p className="mt-1 text-sm text-muted">37 antibiotics against 13 organism groups, with WHO AWaRe groups.</p>
            </div>
            <ChevronRight size={20} className="text-line-strong shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
          </a>
        )}
      </div>
    </section>
  );
}
