import * as React from 'react';
import { ChevronRight, Check } from 'lucide-react';
import { SYNDROMES } from '../syndromes';
import { CASES } from '../cases';
import { useAbx } from '../ui';

/* Home: the reasoning chain, then the syndromes. With listOnly, just the syndromes (the Syndromes tab). */

const CHAIN: [string, string][] = [
  ['Syndrome', 'Where is the infection? Lung, abdomen, urine, blood, or no focus yet.'],
  ['Setting', 'Community or hospital; OPD, ward or ICU; with or without shock.'],
  ['Organisms', 'Which organisms cause it in that setting, in India.'],
  ['Must cover', 'Which of them the first dose cannot afford to miss.'],
  ['Regimen', 'The guideline regimen, and why each drug is in it.'],
  ['Review', 'At 48–72 hours: narrow to the culture, set the stop date.'],
];

export default function Home({ listOnly }: { listOnly?: boolean }) {
  const { p } = useAbx();
  const answered = Object.keys(p.cases).length, right = Object.values(p.cases).filter(Boolean).length;
  const list = (
    <div className="grid gap-4 md:grid-cols-2">
      {SYNDROMES.map(s => {
        const seen = s.scenarios.filter(c => p.seen.includes(`${s.id}/${c.id}`)).length;
        return (
          <a key={s.id} href={`#/s/${s.id}`} className="card p-5 md:p-6 flex flex-col gap-3 group">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">{s.system}</p>
                <h2 className="mt-1 text-[20px] leading-snug">{s.name}</h2>
              </div>
              <ChevronRight size={20} className="text-line-strong shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
            </div>
            <p className="text-[15px] text-muted">{s.blurb}</p>
            <div className="flex flex-wrap gap-1.5">{s.scenarios.map(c => <span key={c.id} className={p.seen.includes(`${s.id}/${c.id}`) ? 'chip-accent' : 'chip'}>{p.seen.includes(`${s.id}/${c.id}`) && <Check size={12} aria-hidden />}{c.label}</span>)}</div>
            <p className="text-sm text-muted mt-auto"><span className="font-mono text-ink">{seen}/{s.scenarios.length}</span> settings studied</p>
          </a>
        );
      })}
    </div>
  );
  if (listOnly) return (
    <section className="flex flex-col gap-8">
      <div className="max-w-2xl">
        <p className="eyebrow eyebrow-dot">Syndromes</p>
        <h1 className="mt-2 text-3xl md:text-[44px] leading-tight">Start from the syndrome</h1>
        <p className="mt-3 text-muted">Each syndrome is split by setting and severity. Every setting walks the same chain: organisms, what must be covered, the regimen, and why it works.</p>
      </div>
      {list}
    </section>
  );

  return (
    <section className="flex flex-col gap-12">
      <div className="max-w-3xl">
        <p className="eyebrow eyebrow-dot">MedWise Antibiotics</p>
        <h1 className="mt-3 text-[34px] md:text-[52px] leading-[1.06]">Empiric antibiotics, from the syndrome up</h1>
        <p className="mt-4 text-[17px] text-muted max-w-[60ch]">
          Learn what is recommended where, and why it works: each syndrome, by setting, from the organisms that cause it to the drugs that cover them.
          Built on the 2025 Indian national treatment guidelines, with ATS/IDSA, IDSA 2026 and Surviving Sepsis 2026 alongside.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#/s/cap" className="btn-primary btn-arrow">Start with pneumonia</a>
          <a href="#/practise" className="btn-secondary">Practise cases</a>
        </div>
      </div>

      <div>
        <h2 className="text-[22px]">One chain of reasoning, every time</h2>
        <ol className="abx-chain mt-5">
          {CHAIN.map(([t, d], i) => (
            <li key={t}><span className="font-mono text-accent-ink text-sm">{String(i + 1).padStart(2, '0')}</span><b className="block mt-1 font-medium text-ink">{t}</b><span className="block mt-1 text-sm text-muted">{d}</span></li>
          ))}
        </ol>
      </div>

      <div>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
          <h2 className="text-[22px]">Syndromes</h2>
          <a href="#/spectrum" className="link text-sm">Open the spectrum table</a>
        </div>
        {list}
      </div>

      <a href="#/practise" className="card p-5 md:p-6 flex flex-wrap items-center justify-between gap-4 group">
        <div>
          <p className="eyebrow">Practise</p>
          <h2 className="mt-1 text-[20px]">{CASES.length} bedside cases</h2>
          <p className="mt-1 text-sm text-muted">{answered ? <>You have answered <span className="font-mono text-ink">{answered}</span>, <span className="font-mono text-ink">{right}</span> correctly.</> : 'A patient, one decision, and the reasoning behind the answer.'}</p>
        </div>
        <ChevronRight size={20} className="text-line-strong transition-transform group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
      </a>
    </section>
  );
}
