'use client';
/* The Case Simulator: a patient from day 0 to the stop date. Each decision moves five meters;
   the Redundancy Detector interrupts any regimen whose drugs overlap; the debrief shows the ideal path and its sources. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import type { CompactMatrix } from '@/lib/compact';
import { caseMeters, METER_KEYS, METER_META, stewardScore, stewardVerdict, type Meters } from '@/lib/practice';
import { compareDrugs, findPearls } from '@/lib/redundancy';
import { KEYS, readStore, writeStore } from '@/lib/store';
import type { Case } from '@/lib/schema';
import { Badge, Button, cx } from '../ui';

type Choice = Case['steps'][number]['choices'][number];
type Pearl = { drugs: string[]; title: string; note: string; verdict: string };
type CaseScores = Record<string, { best: number; plays: number }>;
const NO_SCORES: CaseScores = {};
const ease = [0.22, 1, 0.36, 1] as const;

export function CaseRunner({ data, matrix, pearls, sources }: { data: Case; matrix: CompactMatrix; pearls: Pearl[]; sources: Record<string, { short: string; url?: string }> }) {
  const [stage, setStage] = useState(-1); // -1 = intro; steps.length = debrief
  const [chosen, setChosen] = useState<Choice[]>([]);
  const [pending, setPending] = useState<Choice | null>(null);
  const reduce = useReducedMotion();
  const steps = data.steps;
  const step = steps[stage];
  const committed = chosen[stage];
  const meters = caseMeters(chosen);
  const drugIndex = useMemo(() => new Map(matrix.drugs.map((d, i) => [d.id, i])), [matrix]);
  const orgName = (oi: number) => matrix.orgs[oi].short;
  const drugName = (id: string) => matrix.drugs[drugIndex.get(id)!]?.name ?? id;

  const redundancy = useMemo(() => {
    if (!pending || pending.drugs.length < 2) return null;
    const dis = pending.drugs.map((d) => drugIndex.get(d)).filter((x): x is number => x !== undefined);
    const cmp = compareDrugs(matrix, dis, true);
    if (!cmp.overlap.length) return null;
    return { cmp, dis, pearl: findPearls(pearls, pending.drugs)[0] };
  }, [pending, drugIndex, matrix, pearls]);

  const choose = (c: Choice) => {
    if (committed) return;
    if (c.drugs.length >= 2) {
      const dis = c.drugs.map((d) => drugIndex.get(d)).filter((x): x is number => x !== undefined);
      if (compareDrugs(matrix, dis, true).overlap.length) { setPending(c); return; }
    }
    commit(c);
  };
  const commit = (c: Choice) => {
    setPending(null);
    const next = [...chosen];
    next[stage] = c;
    setChosen(next);
  };
  const advance = () => {
    const n = stage + 1;
    setStage(n);
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    if (n === steps.length) {
      const s = stewardScore(caseMeters(chosen));
      const all = readStore<CaseScores>(KEYS.cases, NO_SCORES);
      const prev = all[data.id];
      writeStore(KEYS.cases, NO_SCORES, { ...all, [data.id]: { best: Math.max(prev?.best ?? 0, s), plays: (prev?.plays ?? 0) + 1 } });
    }
  };
  const restart = () => { setStage(-1); setChosen([]); setPending(null); window.scrollTo({ top: 0 }); };

  return (
    <div className="mt-6">
      <Timeline steps={steps} stage={stage} chosen={chosen} />
      {stage >= 0 && <MeterPanel meters={meters} empty={!chosen.length} />}

      <AnimatePresence mode="wait">
        {stage === -1 && (
          <motion.section key="intro" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }} className="mt-8 border-2 border-ink bg-cream-raised p-5 sm:p-6">
            <p className="label !text-[0.75rem] text-red">The patient</p>
            <p className="mt-3 text-[1.125rem] leading-relaxed">{data.patient}</p>
            <p className="mt-4 text-ink-soft">You make {steps.length} decisions, from day 0 to the stop date. Five meters track the outcome and the cost of every choice.</p>
            <Button className="mt-5" onClick={advance}>Start on day 0 <ArrowRight className="size-4" aria-hidden /></Button>
          </motion.section>
        )}

        {step && (
          <motion.section key={`s${stage}`} initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }} className="mt-8">
            <p className="label !text-[0.75rem] text-red">{step.title}</p>
            <p className="mt-3 text-[1.125rem] leading-relaxed">{step.situation}</p>
            <h2 className="mt-5 text-2xl sm:text-3xl">{step.question}</h2>
            <ul className="mt-4 space-y-2" role="list">
              {step.choices.map((c) => {
                const state = !committed ? 'idle' : c === committed ? (c.ideal ? 'right' : 'wrong') : c.ideal ? 'ideal' : 'other';
                return (
                  <li key={c.id}>
                    <button type="button" disabled={!!committed} onClick={() => choose(c)} aria-pressed={c === committed || c === pending}
                      className={cx('flex min-h-13 w-full items-start gap-3 rounded-[8px] border px-4 py-3 text-left text-[1.0625rem] leading-snug transition-colors',
                        state === 'idle' && (c === pending ? 'border-red bg-red-wash' : 'border-rule-strong bg-cream-raised hover:border-ink'),
                        state === 'right' && 'border-green bg-green/10', state === 'wrong' && 'border-red bg-red-wash',
                        state === 'ideal' && 'border-green border-dashed bg-cream-raised', state === 'other' && 'border-rule bg-cream-raised opacity-55')}>
                      <span className="flex-1">{c.label}</span>
                      {state === 'right' && <Check className="mt-0.5 size-5 shrink-0 text-green" aria-label="Ideal choice" />}
                      {state === 'wrong' && <X className="mt-0.5 size-5 shrink-0 text-red" aria-label="Not the ideal choice" />}
                      {state === 'ideal' && <span className="label shrink-0 !text-[0.75rem] text-green">Ideal</span>}
                    </button>
                  </li>
                );
              })}
            </ul>

            <AnimatePresence>
              {pending && redundancy && (
                <motion.div role="alertdialog" aria-labelledby="rd-title" initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}
                  className="mt-5 border-2 border-red bg-cream-raised p-5">
                  <p id="rd-title" className="label inline-flex items-center gap-2 !text-[0.75rem] text-red"><AlertTriangle className="size-4" aria-hidden /> Redundancy Detector</p>
                  <p className="mt-2 text-[1.0625rem]">These drugs overlap on <strong>{redundancy.cmp.overlap.length}</strong> organism{redundancy.cmp.overlap.length === 1 ? '' : 's'}, including {redundancy.cmp.overlap.slice(0, 5).map(orgName).join(', ')}{redundancy.cmp.overlap.length > 5 ? '…' : '.'}</p>
                  <p className="mt-3 font-display text-xl">What does each extra drug add?</p>
                  <ul className="mt-2 space-y-1.5">
                    {redundancy.cmp.adds.map((a) => (
                      <li key={a.di} className="text-[1rem] leading-snug"><strong>{matrix.drugs[a.di].name}:</strong>{' '}
                        {a.orgs.length ? <>adds {a.orgs.slice(0, 6).map(orgName).join(', ')}{a.orgs.length > 6 ? ` and ${a.orgs.length - 6} more` : ''}.</> : <span className="text-red">nothing the first drug does not already cover.</span>}
                      </li>
                    ))}
                  </ul>
                  {redundancy.pearl && <p className="mt-3 border-l-[3px] border-gold bg-gold-wash/40 px-3 py-2 text-[1rem] leading-snug"><strong>{redundancy.pearl.title}.</strong> {redundancy.pearl.note}</p>}
                  <p className="mt-3 text-[1rem] text-ink-soft">Is the extra coverage needed for this patient?</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button onClick={() => commit(pending)}>Keep this regimen</Button>
                    <Button variant="secondary" onClick={() => setPending(null)}>Think again</Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {committed && (
                <motion.div initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}
                  className={cx('mt-5 border-l-[3px] px-4 py-3', committed.ideal ? 'border-green bg-green/5' : 'border-red bg-red-wash/50')} role="status">
                  <p className={cx('label !text-[0.75rem]', committed.ideal ? 'text-green' : 'text-red')}>{committed.ideal ? 'The steward’s choice' : 'Not the ideal choice'}</p>
                  <p className="mt-1 text-[1.0625rem] leading-snug">{committed.feedback}</p>
                  {committed.drugs.length > 0 && <p className="label mt-2 !text-[0.75rem] text-muted">{committed.drugs.map(drugName).join(' + ')}</p>}
                  <Button className="mt-4" onClick={advance}>{stage + 1 < steps.length ? <>Go to day {steps[stage + 1].day} <ArrowRight className="size-4" aria-hidden /></> : 'See the debrief'}</Button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        )}

        {stage === steps.length && (
          <motion.section key="debrief" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease }} className="mt-8">
            <Debrief data={data} chosen={chosen} meters={meters} sources={sources} onRestart={restart} />
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function Timeline({ steps, stage, chosen }: { steps: Case['steps']; stage: number; chosen: Choice[] }) {
  return (
    <ol className="flex items-center" aria-label="Case timeline">
      {steps.map((s, i) => (
        <li key={i} className="flex flex-1 items-center last:flex-none">
          <span className={cx('label flex h-8 min-w-8 items-center justify-center border px-1.5 !text-[0.75rem] tabular-nums',
            i === stage ? 'border-red bg-red text-cream-raised' : chosen[i] ? (chosen[i].ideal ? 'border-green text-green' : 'border-red text-red') : 'border-rule-strong text-muted')}
            aria-current={i === stage ? 'step' : undefined}>D{s.day}</span>
          {i < steps.length - 1 && <span className={cx('h-px flex-1', chosen[i] ? 'bg-ink' : 'bg-rule')} />}
        </li>
      ))}
    </ol>
  );
}

function MeterPanel({ meters, empty }: { meters: Meters; empty: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2.5 border-y border-rule py-4 sm:grid-cols-5" aria-label="Case meters">
      {METER_KEYS.map((k) => {
        const v = meters[k];
        const meta = METER_META[k];
        const good = meta.goodHigh ? v >= 70 : v <= 40;
        return (
          <div key={k} className="grid grid-cols-[8.5rem_1fr_2rem] items-center gap-2 sm:block">
            <p className="label !text-[0.75rem] text-muted" title={meta.hint}>{meta.label}</p>
            <div className="h-2 bg-rule sm:mt-1.5" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label={meta.label}>
              <motion.div className={cx('h-2', empty ? 'bg-rule' : meta.goodHigh ? (good ? 'bg-green' : 'bg-gold') : good ? 'bg-green' : v >= 70 ? 'bg-red' : 'bg-gold')}
                initial={false} animate={{ width: `${v}%` }} transition={{ duration: reduce ? 0 : 0.7, ease }} />
            </div>
            <p className="label text-right !text-[0.75rem] tabular-nums sm:mt-1 sm:text-left">{empty ? '–' : v}</p>
          </div>
        );
      })}
    </div>
  );
}

function Debrief({ data, chosen, meters, sources, onRestart }: { data: Case; chosen: Choice[]; meters: Meters; sources: Record<string, { short: string; url?: string }>; onRestart: () => void }) {
  const score = stewardScore(meters);
  const ideal = chosen.filter((c) => c?.ideal).length;
  return (
    <div>
      <div className="flex flex-col gap-5 border-2 border-ink bg-cream-raised p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="text-center sm:w-40">
          <p className="font-display text-6xl tabular-nums">{score}</p>
          <p className="label !text-[0.75rem] text-muted">Steward score</p>
        </div>
        <div className="flex-1">
          <p className="font-display text-2xl">{ideal} of {data.steps.length} decisions matched the ideal path</p>
          <p className="mt-1 text-ink-soft">{stewardVerdict(score, ideal, data.steps.length)}</p>
          {data.reviewed === false && <p className="label mt-2 !text-[0.75rem] text-muted">Case awaiting specialist review</p>}
        </div>
      </div>

      <h2 className="mt-10 text-3xl">The ideal path</h2>
      <ol className="mt-4 space-y-5">
        {data.steps.map((s, i) => {
          const best = s.choices.find((c) => c.ideal)!;
          const mine = chosen[i];
          return (
            <li key={i} className="border-t border-rule pt-4">
              <p className="label !text-[0.75rem] text-red">{s.title}</p>
              <p className="mt-1 text-[1.0625rem]"><strong>{best.label}.</strong> {best.feedback}</p>
              {mine && !mine.ideal && <p className="mt-2 text-[1rem] text-ink-soft"><Badge tone="muted">You chose</Badge> {mine.label}</p>}
              {mine?.ideal && <p className="mt-2"><Badge tone="green">You chose this</Badge></p>}
            </li>
          );
        })}
      </ol>

      <h2 className="mt-10 text-3xl">Debrief</h2>
      <p className="mt-3 text-[1.125rem] leading-relaxed">{data.debrief}</p>
      <p className="label mt-6 !text-[0.75rem] text-muted">Sources</p>
      <ul className="mt-2 space-y-1">
        {data.sources.map((id) => {
          const s = sources[id];
          return <li key={id} className="text-[1rem]">{s?.url ? <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-rule-strong underline-offset-4 hover:decoration-red">{s.short}</a> : s?.short ?? id}</li>;
        })}
      </ul>
      <div className="mt-8 flex flex-wrap gap-2">
        <Button onClick={onRestart}><RotateCcw className="size-4" aria-hidden /> Play again</Button>
        <Link href="/practice/cases" className="label inline-flex min-h-11 items-center border border-ink px-5 !text-[0.75rem] hover:bg-ink hover:text-cream">All cases</Link>
      </div>
    </div>
  );
}
