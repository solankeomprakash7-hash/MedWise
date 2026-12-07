import * as React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { CASES } from '../cases';
import { SYNDROMES } from '../syndromes';
import { SHORT, useAbx } from '../ui';

/* Practise: one case at a time, answer, see the reasoning, go to the next. Filter by syndrome. */

export default function Practise({ filter }: { filter?: string }) {
  const { p, update } = useAbx();
  // "missed" is a review list: cases last answered wrongly. It is fixed when the page opens, so answering one does not reshuffle it.
  const [missedIds] = React.useState(() => Object.keys(p.cases).filter(k => p.cases[k] === false));
  const list = filter === 'missed' ? CASES.filter(c => missedIds.includes(c.id)) : CASES.filter(c => !filter || c.syndrome === filter);
  const missedNow = Object.values(p.cases).filter(v => v === false).length;
  const [i, setI] = React.useState(0);
  const [pick, setPick] = React.useState<number | null>(null);
  const headRef = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => { setI(0); setPick(null); }, [filter]);
  const c = list[Math.min(i, list.length - 1)];
  const nav = (
    <nav className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1" aria-label="Filter cases">
      <a href="#/practise" aria-current={!filter ? 'page' : undefined} className="abx-toggle shrink-0">All</a>
      {(missedNow > 0 || filter === 'missed') && <a href="#/practise/missed" aria-current={filter === 'missed' ? 'page' : undefined} className="abx-toggle shrink-0">Retry missed <span className="ml-1.5 font-mono">{missedNow}</span></a>}
      {SYNDROMES.filter(s => CASES.some(x => x.syndrome === s.id)).map(s => <a key={s.id} href={`#/practise/${s.id}`} aria-current={filter === s.id ? 'page' : undefined} className="abx-toggle shrink-0">{SHORT[s.id] ?? s.name}</a>)}
    </nav>
  );
  if (!c) return (
    <section className="flex flex-col gap-6 max-w-3xl">
      <h1 className="text-3xl md:text-[44px] leading-tight">Bedside cases</h1>
      {nav}
      <div className="card p-6"><p className="font-medium">Nothing to retry.</p><p className="mt-1 text-muted text-[15px]">Every case you have answered was right. <a className="link" href="#/practise">Practise all cases</a></p></div>
    </section>
  );
  const done = pick !== null;
  const answer = (k: number) => { if (done) return; setPick(k); update(x => ({ ...x, cases: { ...x.cases, [c.id]: k === c.answer } })); };
  const next = () => { setI(n => (n + 1) % list.length); setPick(null); setTimeout(() => headRef.current?.focus(), 0); };
  const answered = list.filter(x => x.id in p.cases).length, right = list.filter(x => p.cases[x.id]).length;
  const [sid, cid] = c.link.split('/');

  return (
    <section className="flex flex-col gap-6 max-w-3xl">
      <div>
        <p className="eyebrow eyebrow-dot">Practise</p>
        <h1 className="mt-2 text-3xl md:text-[44px] leading-tight">Bedside cases</h1>
        <p className="mt-3 text-muted">One patient, one decision. Answers follow the 2025 Indian national guideline unless the explanation names another source.</p>
      </div>
      {nav}

      <div className="card p-5 md:p-6">
        <div className="flex items-center justify-between gap-3 text-sm text-muted">
          <span>Case <span className="font-mono text-ink">{i + 1}</span> of {list.length}</span>
          <span><span className="font-mono text-ink">{right}</span>/{answered} correct</span>
        </div>
        <p className="mt-4 text-[17px] leading-relaxed">{c.vignette}</p>
        <h2 ref={headRef} tabIndex={-1} className="mt-4 text-[19px] outline-none">{c.question}</h2>
        <div className="mt-4 flex flex-col gap-2" role="group" aria-label="Options">
          {c.options.map((o, k) => {
            const state = !done ? '' : k === c.answer ? 'is-right' : k === pick ? 'is-wrong' : 'is-dim';
            return (
              <button key={o} type="button" onClick={() => answer(k)} disabled={done && k !== pick && k !== c.answer} aria-pressed={pick === k}
                className={`abx-opt spot-opt ${state}`}>
                <span className="flex-1 text-left">{o}</span>
                {done && k === c.answer && <CheckCircle2 size={20} className="text-ok shrink-0" aria-label="correct answer" />}
                {done && k === pick && k !== c.answer && <XCircle size={20} className="text-bad shrink-0" aria-label="your answer, incorrect" />}
              </button>
            );
          })}
        </div>
        {done && (
          <div className="mt-5 border-l-4 border-accent pl-4 mw-rise" aria-live="polite">
            <p className="font-medium">{pick === c.answer ? 'Correct.' : 'Not quite.'}</p>
            <p className="mt-1 text-[15px]">{c.why}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className="btn-primary btn-arrow" onClick={next}>Next case</button>
              <a className="btn-secondary" href={`#/s/${sid}/${cid}`}>Study this setting</a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
