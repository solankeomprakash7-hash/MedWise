'use client';
/* How to think before the first tablet: eight questions, a clue board for any patient, and practice patients. */
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, RotateCcw } from 'lucide-react';
import { lean, turn, type Htn, type Letter } from '@/lib/htn';
import { Glow } from '../GlanceCard';
import { cx } from '../ui';
import { Ask } from './Ask';
import { Switch } from './Drugs';

type ThinkData = Htn['think'];
const NAME: Record<Letter, string> = { A: 'ACE inhibitor or ARB', C: 'Calcium channel blocker', D: 'Diuretic', B: 'Beta-blocker' };
const PROOF = { trial: 'Backed by trials', guideline: 'Guideline or physiology', practice: 'General practice' };

export function Think({ data, onDrugs, onTreat }: { data: ThinkData; onDrugs: () => void; onTreat: () => void }) {
  const [view, setView] = useState<'ask' | 'clues' | 'try'>('ask');
  return (
    <>
      <h1 className="font-title text-4xl leading-none">Think before you write</h1>
      <Switch label="Section" value={view} onPick={setView} options={[{ id: 'ask', label: '8 questions' }, { id: 'clues', label: 'My patient' }, { id: 'try', label: 'Practise' }]} />
      {view === 'ask' && (
        <>
          <p className="mt-4 max-w-2xl text-lg text-bench-muted">Ask these in order, for every patient. The drug comes last.</p>
          <ol className="mt-4 space-y-2.5">
            {data.questions.map((q, i) => (
              <li key={q.q}>
                <details open={i === 0} className="group rounded-2xl border border-bench-rule bg-bench-raised open:border-agar">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-4 py-3 [&::-webkit-details-marker]:hidden"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-bench font-mono group-open:bg-agar group-open:text-ink">{i + 1}</span><b className="flex-1 text-lg font-semibold leading-tight">{q.q}</b><ChevronDown className="size-5 shrink-0 text-bench-muted transition-transform group-open:rotate-180" aria-hidden /></summary>
                  <div className="px-4 pb-4 text-[1.0625rem] leading-relaxed sm:pl-[4.5rem]">
                    <ul className="space-y-1">{q.look.map((t) => <li key={t} className="flex gap-2.5"><span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-agar" aria-hidden />{t}</li>)}</ul>
                    <p className="mt-3 border-t border-bench-rule pt-3"><b className="font-semibold text-agar">So what? </b>{q.changes}</p>
                  </div>
                </details>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => setView('clues')} className="mt-5 min-h-[3.25rem] w-full rounded-xl bg-agar px-4 text-lg font-semibold text-ink">Now use it on a patient</button>
          <details className="mt-8 border-t border-bench-rule">
            <summary className="flex min-h-12 cursor-pointer items-center font-semibold">Studies behind this</summary>
            <ul className="space-y-1">{data.evidence.map((e) => <li key={e.url}><a href={e.url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 py-1 text-agar underline-offset-4 hover:underline">{e.t}<ArrowUpRight className="size-4 shrink-0" aria-hidden /></a></li>)}</ul>
            <p className="mt-2 text-[0.9688rem] text-bench-muted">Found through PubMed; abstracts read. The rest comes from the MedWise guide, IGH-V and ICMR 2026.</p>
          </details>
        </>
      )}
      {view === 'clues' && <Clues clues={data.clues} onDrugs={onDrugs} onTreat={onTreat} />}
      {view === 'try' && <Practice list={data.practice} />}
    </>
  );
}

function Clues({ clues, onDrugs, onTreat }: { clues: ThinkData['clues']; onDrugs: () => void; onTreat: () => void }) {
  const [on, setOn] = useState<string[]>([]);
  const still = useReducedMotion();
  const mine = on.map((id) => clues.find((c) => c.id === id)!);
  const { rows, top, join, clash } = lean(mine);
  const first = mine.filter((c) => c.first);
  return (
    <div className="mt-4 grid items-start gap-5 lg:grid-cols-2">
      <div>
        <div className="flex items-center justify-between gap-3"><p className="text-lg text-bench-muted">Tap what you see in your patient.</p>{on.length > 0 && <button type="button" onClick={() => setOn([])} className="inline-flex min-h-11 shrink-0 items-center gap-2 text-bench-muted hover:text-bench-ink"><RotateCcw className="size-4" aria-hidden />Clear</button>}</div>
        {[...new Set(clues.map((c) => c.group))].map((g) => (
          <fieldset key={g} className="mt-3">
            <legend className="font-semibold">{g}</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">{clues.filter((c) => c.group === g).map((c) => { const sel = on.includes(c.id); return <button key={c.id} type="button" aria-pressed={sel} onClick={() => setOn(sel ? on.filter((x) => x !== c.id) : [...on, c.id])} className={cx('min-h-11 rounded-xl border px-3 py-1.5 leading-tight', sel ? 'border-agar bg-agar font-semibold text-ink' : 'border-bench-rule bg-bench-raised hover:border-agar')}>{c.label}</button>; })}</div>
          </fieldset>
        ))}
      </div>
      <div className="space-y-3">
        <Glow className="!p-5">
          <h2 className="text-bench-muted">Your thinking leans to</h2>
          <p aria-live="polite" className="mt-1 font-title text-3xl leading-tight">{top.length ? top.map((c) => NAME[c]).join(join === 'or' ? ' or ' : ' + ') : 'No simple answer: ask a senior'}</p>
          {!on.length && <p className="mt-2 text-bench-muted">With no other clue, this is the usual first pair.</p>}
          {clash.length > 0 && <p className="mt-2 text-[#f0c265]">Clash: one clue wants a {clash.map((c) => NAME[c].toLowerCase()).join(' and a ')}, another forbids it. Ask a specialist.</p>}
          <ul className="mt-4 space-y-3.5">
            {rows.map((r) => (
              <li key={r.c}>
                <div className="flex items-center gap-3"><span className={cx('w-6 font-title text-2xl', r.out && 'text-[#ff8f97] line-through')}>{r.c}</span>
                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-bench"><motion.span className={cx('block h-full rounded-full', top.includes(r.c) ? 'bg-agar' : 'bg-bench-muted/50')} initial={false} animate={{ width: `${r.out ? 0 : Math.max(4, Math.min(100, ((r.score + 1) / 6) * 100))}%` }} transition={still ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 28 }} /></span>
                  <span className={cx('w-20 text-right text-[0.9375rem]', r.out ? 'text-[#ff8f97]' : 'text-bench-muted')}>{r.out ? 'Ruled out' : top.includes(r.c) ? 'Leaning' : ''}</span></div>
                {r.says.length > 0 && <ul className="mt-1 space-y-0.5 pl-9">{r.says.map((s) => <li key={s.from} className="text-[0.9688rem] leading-snug"><b className={cx('font-semibold', s.w > 0 ? 'text-[#7fd6a3]' : s.w < 0 ? 'text-[#ff8f97]' : 'text-[#f0c265]')}>{s.from}: </b>{s.why}</li>)}</ul>}
              </li>
            ))}
          </ul>
        </Glow>
        {first.length > 0 && <section className="rounded-2xl border border-[#f0c265]/60 bg-[#f0c265]/10 px-4 py-3.5"><h2 className="font-semibold text-[#f0c265]">Before any tablet</h2><ul className="mt-1.5 space-y-1.5">{first.map((c) => <li key={c.id}><b className="font-semibold">{c.label}: </b>{c.first}</li>)}</ul></section>}
        {mine.map((c) => <section key={c.id} className="rounded-2xl border border-bench-rule bg-bench-raised px-4 py-3.5"><h2 className="font-semibold">{c.label}</h2><p className="mt-1">{c.mean}</p>{c.pick && <p className="mt-1 text-agar">{c.pick}</p>}<p className="mt-1 text-[0.9375rem] text-bench-muted">{PROOF[c.proof]}</p></section>)}
        <p className="text-bench-muted">The bars add up hints to train your reasoning. They are not measured odds, and they do not check doses.</p>
        <div className="grid grid-cols-2 gap-2.5"><button type="button" onClick={onTreat} className="min-h-[3.25rem] rounded-xl bg-agar px-3 text-lg font-semibold text-ink">Write and check it</button><button type="button" onClick={onDrugs} className="min-h-[3.25rem] rounded-xl border border-bench-rule px-3 text-lg hover:border-agar">Compare drugs</button></div>
      </div>
    </div>
  );
}

function Practice({ list }: { list: ThinkData['practice'] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const p = list[i];
  const at = p.steps.findIndex((_, k) => !picked[k]);
  const shown = at < 0 ? p.steps : p.steps.slice(0, at + 1);
  const right = p.steps.filter((s, k) => s.options.some((o) => o.ok && o.t === picked[k])).length;
  const open = (k: number) => { setI(k); setPicked({}); };
  return (
    <>
      <div role="group" aria-label="Patient" className="mt-4 grid grid-cols-7 gap-1.5 sm:max-w-md">{list.map((x, k) => <button key={x.id} type="button" aria-pressed={k === i} aria-label={`Patient ${k + 1}: ${x.who}`} onClick={() => open(k)} className={cx('h-11 rounded-xl border font-mono', k === i ? 'border-agar bg-agar text-ink' : 'border-bench-rule bg-bench-raised hover:border-agar')}>{k + 1}</button>)}</div>
      <div className="mt-4 grid items-start gap-5 lg:grid-cols-2">
        <Glow className="!p-5 lg:sticky lg:top-24"><p className="font-title text-2xl leading-tight">{p.who}</p><p className="mt-1 font-mono text-5xl text-[#ff8f97]">{p.bp}</p><p className="mt-3 text-lg leading-relaxed">{p.facts}</p></Glow>
        <div className="space-y-7">
          {shown.map((s, k) => <section key={p.id + k}><h2 className="font-title text-2xl leading-tight">{s.ask}</h2><Ask options={turn(s.options, i + k)} picked={picked[k]} onPick={(t) => setPicked({ ...picked, [k]: t })} /></section>)}
          {at < 0 && <section className="rounded-2xl border border-agar px-4 py-4"><h2 className="font-semibold text-agar">Say it in one breath</h2><p className="mt-1.5 text-lg leading-relaxed">{p.say}</p><p className="mt-2 text-bench-muted">{right} of {p.steps.length} right</p><button type="button" onClick={() => open((i + 1) % list.length)} className="mt-4 min-h-[3.25rem] w-full rounded-xl bg-agar px-4 text-lg font-semibold text-ink">{i + 1 < list.length ? 'Next patient' : 'Back to patient 1'}</button></section>}
        </div>
      </div>
    </>
  );
}
