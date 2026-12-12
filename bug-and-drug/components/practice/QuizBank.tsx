'use client';
/* The Quiz Bank: filter every lesson question by module, drug, organism and level; timed or untimed;
   then review the ones you got wrong. Missed questions are remembered on this device. */
import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Clock, RotateCcw } from 'lucide-react';
import { KEYS, readStore, useStore, writeStore } from '@/lib/store';
import { QuestionCard, type BankQuestion } from './QuestionCard';
import { Button, cx } from '../ui';
import { trackAnswer } from '@/lib/track';

type Opt = { id: string; name: string; count?: number };
const LEVELS = ['Foundation', 'Core', 'Advanced'] as const;
const NO_MISSED: string[] = [];
const SECONDS = 60;

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

function Select({ label, value, onChange, options, all }: { label: string; value: string; onChange: (v: string) => void; options: Opt[]; all: string }) {
  return (
    <label className="block">
      <span className="label !text-[0.75rem] text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 block min-h-11 w-full border border-rule-strong bg-cream-raised px-3 text-[1rem]">
        <option value="">{all}</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}{o.count ? ` (${o.count})` : ''}</option>)}
      </select>
    </label>
  );
}

export function QuizBank({ questions, modules, drugs, organisms, sources }: { questions: BankQuestion[]; modules: Opt[]; drugs: Opt[]; organisms: Opt[]; sources: Record<string, string> }) {
  const [mod, setMod] = useState('');
  const [drug, setDrug] = useState('');
  const [org, setOrg] = useState('');
  const [levels, setLevels] = useState<string[]>([]);
  const [timed, setTimed] = useState(false);
  const [size, setSize] = useState(10);
  const [onlyMissed, setOnlyMissed] = useState(false);
  const missed = useStore<string[]>(KEYS.missed, NO_MISSED);

  const pool = useMemo(() => questions.filter((q) =>
    (!mod || q.module === mod) && (!drug || q.drugs.includes(drug)) && (!org || q.organisms.includes(org)) &&
    (!levels.length || levels.includes(q.level)) && (!onlyMissed || missed.includes(q.key))), [questions, mod, drug, org, levels, onlyMissed, missed]);

  const [session, setSession] = useState<BankQuestion[] | null>(null);
  const start = (list: BankQuestion[]) => { setSession(list); window.scrollTo({ top: 0 }); };

  if (session) return <Session list={session} timed={timed} sources={sources} onExit={() => setSession(null)} onRetry={(l) => start(l)} />;

  return (
    <div className="mt-8 border border-ink bg-cream-raised p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Select label="Module" value={mod} onChange={setMod} options={modules} all="All modules" />
        <Select label="Drug" value={drug} onChange={setDrug} options={drugs} all="Any drug" />
        <Select label="Organism" value={org} onChange={setOrg} options={organisms} all="Any organism" />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="label mr-1 !text-[0.75rem] text-muted">Level</span>
        {LEVELS.map((l) => (
          <button key={l} type="button" aria-pressed={levels.includes(l)} onClick={() => setLevels((s) => (s.includes(l) ? s.filter((x) => x !== l) : [...s, l]))}
            className={cx('label min-h-10 border px-3 !text-[0.75rem]', levels.includes(l) ? 'border-ink bg-ink text-cream' : 'border-rule-strong hover:border-ink')}>{l}</button>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="label mr-1 !text-[0.75rem] text-muted">Mode</span>
        {[false, true].map((t) => (
          <button key={String(t)} type="button" aria-pressed={timed === t} onClick={() => setTimed(t)}
            className={cx('label inline-flex min-h-10 items-center gap-1.5 border px-3 !text-[0.75rem]', timed === t ? 'border-ink bg-ink text-cream' : 'border-rule-strong hover:border-ink')}>
            {t && <Clock className="size-3.5" aria-hidden />}{t ? `Timed · ${SECONDS} s each` : 'Untimed'}
          </button>
        ))}
        <span className="label ml-3 mr-1 !text-[0.75rem] text-muted">Questions</span>
        {[10, 20, 0].map((n) => (
          <button key={n} type="button" aria-pressed={size === n} onClick={() => setSize(n)}
            className={cx('label min-h-10 min-w-10 border px-3 !text-[0.75rem]', size === n ? 'border-ink bg-ink text-cream' : 'border-rule-strong hover:border-ink')}>{n || 'All'}</button>
        ))}
      </div>
      <label className="mt-5 flex min-h-10 items-center gap-3">
        <input type="checkbox" checked={onlyMissed} onChange={(e) => setOnlyMissed(e.target.checked)} className="size-5 accent-[var(--color-red)]" />
        <span>Only questions I got wrong before <span className="label !text-[0.75rem] text-muted">({missed.length})</span></span>
      </label>
      <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-rule pt-5">
        <Button disabled={!pool.length} onClick={() => start(shuffle(pool).slice(0, size || pool.length))} className="disabled:opacity-40">Start {pool.length ? Math.min(size || pool.length, pool.length) : 0} questions</Button>
        <p className="label !text-[0.75rem] text-muted" aria-live="polite">{pool.length} match your filters</p>
      </div>
    </div>
  );
}

function Session({ list, timed, sources, onExit, onRetry }: { list: BankQuestion[]; timed: boolean; sources: Record<string, string>; onExit: () => void; onRetry: (l: BankQuestion[]) => void }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [left, setLeft] = useState(SECONDS);
  const reduce = useReducedMotion();
  const q = list[i];
  const done = i >= list.length;
  const answered = q ? q.key in answers : false;

  useEffect(() => { setLeft(SECONDS); }, [i]);
  useEffect(() => {
    if (!timed || done || answered) return;
    if (left <= 0) { record(q, null); return; }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  });

  function record(question: BankQuestion, pick: string | null) {
    setAnswers((a) => ({ ...a, [question.key]: pick }));
    const m = readStore<string[]>(KEYS.missed, NO_MISSED);
    const right = pick === question.answer;
    trackAnswer(question.key, right);
    const next = right ? m.filter((k) => k !== question.key) : m.includes(question.key) ? m : [...m, question.key];
    writeStore(KEYS.missed, NO_MISSED, next);
  }

  const correct = list.filter((x) => answers[x.key] === x.answer).length;
  const wrong = list.filter((x) => x.key in answers && answers[x.key] !== x.answer);

  if (done) {
    const pct = Math.round((correct / list.length) * 100);
    return (
      <div className="mt-8">
        <div className="border-2 border-ink bg-cream-raised p-6 text-center sm:text-left">
          <p className="label !text-[0.75rem] text-red">Session complete</p>
          <p className="mt-2 font-display text-4xl tabular-nums">{correct} of {list.length}</p>
          <div className="mt-4 h-2 bg-rule" aria-hidden><motion.div className={cx('h-2', pct >= 60 ? 'bg-green' : 'bg-red')} initial={reduce ? false : { width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} /></div>
          <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
            {wrong.length > 0 && <Button onClick={() => onRetry(wrong)}><RotateCcw className="size-4" aria-hidden /> Retry the {wrong.length} I missed</Button>}
            <Button variant="secondary" onClick={onExit}>New session</Button>
          </div>
        </div>
        {wrong.length > 0 && (
          <section className="mt-10">
            <h2 className="text-3xl">Review the ones you missed</h2>
            <ol className="mt-6 space-y-10">
              {wrong.map((x) => (
                <li key={x.key} className="border-t border-rule pt-6">
                  <QuestionCard q={x} picked={answers[x.key] ?? undefined} timedOut={answers[x.key] === null} onPick={() => {}} disabled sourceName={sources[x.source]} />
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between gap-4 border-b-2 border-ink pb-3">
        <p className="label !text-[0.75rem] text-muted">Question {i + 1} of {list.length} · {correct} correct</p>
        {timed && !answered && <p className={cx('label inline-flex items-center gap-1.5 !text-[0.75rem] tabular-nums', left <= 10 ? 'text-red' : 'text-muted')} aria-live="off"><Clock className="size-3.5" aria-hidden />{left} s</p>}
        <button type="button" onClick={onExit} className="label !text-[0.75rem] text-muted underline underline-offset-4 hover:text-red">End</button>
      </div>
      {timed && !answered && <div className="h-1 bg-rule" aria-hidden><div className="h-1 bg-red transition-[width] duration-1000 ease-linear" style={{ width: `${(left / SECONDS) * 100}%` }} /></div>}
      <motion.div key={q.key} initial={reduce ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="mt-6">
        <QuestionCard q={q} picked={answers[q.key] ?? undefined} timedOut={answers[q.key] === null} onPick={(id) => record(q, id)} sourceName={sources[q.source]} />
      </motion.div>
      {answered && <div className="mt-6 flex justify-end"><Button onClick={() => setI((n) => n + 1)}>{i + 1 < list.length ? 'Next question' : 'See my score'}</Button></div>}
    </div>
  );
}
