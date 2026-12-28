'use client';
/* First Prescription: one newly diagnosed patient, from a doubtful reading to controlled BP. Every answer is explained and sourced. */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Minus, RotateCcw, X } from 'lucide-react';
import { markMulti, markPair, rxScore, type RxBlock, type RxBp, type RxCase, type RxGrade } from '@/lib/firstRx';
import CountUp from '../reactbits/CountUp';
import DecryptedText from '../reactbits/DecryptedText';
import PixelCard from '../reactbits/PixelCard';
import SplitText from '../reactbits/SplitText';
import { Glow } from '../GlanceCard';
import { StarButton } from '../StarButton';
import { cx } from '../ui';
import { HomeWeek, Journey, SeatedPatient } from './Figures';

type Done = { grade: RxGrade; after?: RxBp; answer: string };
const GRADE = {
  best: { word: 'Best choice', line: 'border-[#7fd6a3]', text: 'text-[#7fd6a3]', bg: 'bg-[#7fd6a3]/10', Icon: Check },
  ok: { word: 'Defensible', line: 'border-[#f0c265]', text: 'text-[#f0c265]', bg: 'bg-[#f0c265]/10', Icon: Minus },
  poor: { word: 'Not this one', line: 'border-[#ff8f97]', text: 'text-[#ff8f97]', bg: 'bg-[#ff8f97]/10', Icon: X },
} as const;
const MULTI_WORD = { best: 'All correct', ok: 'Nearly', poor: 'Look again' } as const;

export function FirstPrescription({ data }: { data: RxCase }) {
  const [stage, setStage] = useState(-1); // -1 = meeting him; steps.length = debrief
  const [picked, setPicked] = useState<string[]>([]);
  const [done, setDone] = useState<Done[]>([]);
  const [regimen, setRegimen] = useState('arb+ccb');
  const reduce = useReducedMotion();
  const top = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLDivElement>(null);

  const step = data.steps[stage];
  const rx = data.regimens[regimen];
  const block: RxBlock | undefined = step && (step.kind === 'branch' ? step.branches[rx.effect] : step);
  const now = done[stage];
  const fill = (s: string) => s.replace('{pair}', rx.name).replace('{pill}', rx.pill);

  const seen = [data.start, ...done.flatMap((d) => (d.after ? [d.after] : []))];
  // The follow-up visits open with the reading already taken.
  const opening = step?.before;
  const bp = now?.after ?? opening ?? seen[seen.length - 1];

  useEffect(() => { if (stage >= 0) top.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, [stage, reduce]);
  useEffect(() => { if (now) answer.current?.focus({ preventScroll: true }); }, [now]);

  const finish = (d: Done) => setDone((all) => [...all, d]);
  const toggle = (id: string) => {
    if (now || !step || !block) return;
    if (step.kind === 'fix') {
      if (picked.includes(id)) return;
      const next = [...picked, id];
      setPicked(next);
      if (block.options.every((o) => !o.right || next.includes(o.id))) finish({ grade: markMulti(block.options, next), after: step.after, answer: '' });
    } else if (step.kind === 'multi') setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    else if (step.kind === 'pair') setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p.slice(-1), id]));
    else {
      const o = block.options.find((x) => x.id === id)!;
      setPicked([id]);
      finish({ grade: o.grade!, after: o.after ?? step.after, answer: fill(o.label) });
    }
  };
  const submit = () => {
    if (!step || !block || !picked.length) return;
    if (step.kind === 'pair') {
      const m = markPair(picked);
      setRegimen(m.regimen);
      finish({ grade: m.grade, answer: picked.map((id) => block.options.find((o) => o.id === id)!.label).join(' + ') });
    } else finish({ grade: markMulti(block.options, picked), after: step.after, answer: '' });
  };
  const next = () => { setPicked([]); setStage(stage + 1); };
  const restart = () => { setStage(-1); setPicked([]); setDone([]); setRegimen('arb+ccb'); window.scrollTo({ top: 0 }); };

  if (stage === -1) return <Meet data={data} onStart={() => setStage(0)} />;
  if (stage === data.steps.length) return <div ref={top} className="mx-auto max-w-3xl scroll-mt-32"><Debrief data={data} done={done} regimen={regimen} fill={fill} onRestart={restart} /></div>;

  const open = step!, b = block!;
  const pairResult = open.kind === 'pair' && now ? markPair(picked) : null;
  const chosen = b.options.find((o) => o.id === picked[0]);

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-28">
      <Monitor bp={bp} stage={stage} total={data.steps.length} done={done} />
      <AnimatePresence mode="wait">
        <motion.section key={open.id} initial={reduce ? false : { opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -28 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="pt-7">
          <p className="font-semibold text-agar">{open.when}: {open.title}</p>
          <p className="mt-2 text-[1.125rem] leading-relaxed text-bench-ink">{fill(b.situation)}</p>
          {open.kind === 'fix' && <div className="mx-auto mt-4 max-w-[19rem] rounded-[18px] sm:max-w-md border border-bench-rule bg-bench-raised px-3 pt-3"><SeatedPatient fixed={now ? ['talk', 'back', 'legs', 'cuff'] : picked} reading={now ? `${bp.sys}/${bp.dia}` : `${data.start.sys}/${data.start.dia}`} /></div>}
          {open.show === 'guidelinesBefore' && <div className="mt-5"><Guidelines data={data} bp={open.before} /></div>}
          <h2 className="mt-6 font-title text-2xl sm:text-3xl">{b.question}</h2>
          {open.kind === 'multi' && !now && <p className="mt-1 text-bench-muted">Pick all that apply.</p>}

          <ul className={cx('mt-4 grid gap-2.5', open.kind !== 'single' && open.kind !== 'branch' && 'sm:grid-cols-2', open.kind === 'fix' && 'grid-cols-2')}>
            {b.options.map((o) => {
              const on = picked.includes(o.id);
              const shown = !!now || (open.kind === 'fix' && on);
              const good = o.grade ? o.grade === 'best' : o.right;
              const tone = !shown || open.kind === 'pair' ? null : o.grade ? (on || o.grade === 'best' ? GRADE[o.grade] : null) : o.right === null ? null : on === o.right ? (on ? GRADE.best : null) : open.kind === 'fix' ? GRADE.ok : o.right ? GRADE.ok : GRADE.poor;
              return (
                <li key={o.id}>
                  <button type="button" aria-pressed={on} disabled={!!now || (open.kind === 'fix' && on)} onClick={() => toggle(o.id)}
                    className={cx('flex h-full min-h-14 w-full items-start gap-3 rounded-[12px] border px-4 py-3.5 text-left leading-snug transition-[border-color,background-color,transform,opacity] duration-200 enabled:active:scale-[0.985]',
                      tone ? `${tone.line} ${tone.bg}` : on ? 'border-agar bg-agar/15' : 'border-bench-rule bg-bench-raised enabled:hover:border-agar',
                      now && !tone && !on && 'opacity-60')}>
                    <span className="flex-1">
                      <span className="text-[1.0625rem] font-semibold">{fill(o.label)}</span>
                      {o.why && (shown || open.kind === 'pair') && <span className="mt-1 block text-[0.9688rem] text-bench-muted">{o.why}</span>}
                      {now && o.grade === 'best' && !on && <span className={cx('mt-1 block text-[0.9688rem]', GRADE.best.text)}>Best choice</span>}
                      {now && open.kind === 'multi' && o.right && !on && <span className={cx('mt-1 block text-[0.9688rem]', GRADE.ok.text)}>You missed this</span>}
                    </span>
                    {tone ? <tone.Icon className={cx('mt-0.5 size-5 shrink-0', tone.text)} aria-label={good ? 'Right' : 'Not right'} /> : on && <Check className="mt-0.5 size-5 shrink-0 text-agar" aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
          {(open.kind === 'multi' || open.kind === 'pair') && !now && <button type="button" onClick={submit} disabled={!picked.length} className="mt-5 min-h-12 w-full rounded-[10px] bg-agar px-6 font-semibold text-ink transition-opacity disabled:opacity-40 sm:w-auto">{open.kind === 'pair' ? 'Prescribe' : 'Check my picks'}</button>}

          {now && (
            <motion.div ref={answer} tabIndex={-1} role="status" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mt-6 space-y-5 outline-none">
              <div className={cx('rounded-[14px] border p-5', GRADE[now.grade].line, GRADE[now.grade].bg)}>
                <p className={cx('font-title text-xl', GRADE[now.grade].text)}>{open.kind === 'multi' || open.kind === 'fix' ? MULTI_WORD[now.grade] : GRADE[now.grade].word}</p>
                {chosen?.feedback && <p className="mt-1.5 text-[1.0625rem]">{chosen.feedback}</p>}
                {pairResult && <p className="mt-1.5 text-[1.0625rem]">{data.pairs[pairResult.why]}</p>}
                <Sources ids={b.sources} data={data} />
              </div>
              {open.labs && (
                <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-bench-rule bg-bench-rule sm:grid-cols-3">
                  {open.labs.map(([k, v]) => <div key={k} className="bg-bench-raised p-3.5"><dt className="text-[0.9375rem] text-bench-muted">{k}</dt><dd className="mt-0.5 font-mono text-[1rem]"><DecryptedText text={v} animateOn="view" sequential speed={35} encryptedClassName="text-agar" /></dd></div>)}
                </dl>
              )}
              <p className="text-[1.125rem] leading-relaxed">{b.result}</p>
              {open.show === 'home' && <HomeWeek days={data.home} />}
              {open.show === 'guidelines' && <Guidelines data={data} />}
              <StarButton onClick={next} className="w-full sm:w-auto">{stage + 1 < data.steps.length ? data.steps[stage + 1].when === open.when ? 'Next decision' : `Go to ${data.steps[stage + 1].when.toLowerCase()}` : 'See how he did'} <ArrowRight className="size-5" aria-hidden /></StarButton>
            </motion.div>
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}

function Meet({ data, onStart }: { data: RxCase; onStart: () => void }) {
  const p = data.patient;
  return (
    <div className="grid items-center gap-8 pt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-14">
      <div>
        <h1 className="font-title text-[clamp(2.75rem,11vw,5rem)] leading-[0.95]" aria-label={data.title}><SplitText text={data.title} tag="span" effect="rise" splitType="words" textAlign="left" trigger="load" accentColor="#a796ff" /></h1>
        <p className="mt-5 max-w-md text-[1.1875rem] leading-relaxed text-bench-muted">Is it real? Does he need a tablet? Which one? Take a newly found patient all the way to controlled blood pressure.</p>
        <div className="mt-7"><StarButton onClick={onStart} className="w-full sm:w-auto">See the patient <ArrowRight className="size-5" aria-hidden /></StarButton></div>
        <p className="mt-3 text-[0.9688rem] text-bench-muted">{data.steps.length} decisions. Mr Rao is not a real patient.</p>
      </div>
      <Glow>
        <div className="flex items-start justify-between gap-4">
          <div><h2 className="font-title text-2xl">{p.name}</h2><p className="mt-1 text-bench-muted">{p.line}</p></div>
          <p className="shrink-0 text-right font-mono text-[1.75rem] leading-none text-[#ff8f97] sm:text-4xl"><CountUp to={data.start.sys} from={90} duration={1.6} trigger="load" /><span className="block pt-1.5 text-[1.25rem] text-bench-ink sm:text-2xl">/{data.start.dia}</span></p>
        </div>
        <p className="mt-5 text-[1.0625rem] leading-relaxed">{p.story}</p>
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-bench-rule pt-4">
          {p.facts.map(([k, v]) => <div key={k}><dt className="text-[0.9375rem] text-bench-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
        </dl>
      </Glow>
    </div>
  );
}

/** Stays on screen through the whole case: the latest reading and how far along you are. */
function Monitor({ bp, stage, total, done }: { bp: RxBp; stage: number; total: number; done: Done[] }) {
  const high = bp.sys >= 140 || bp.dia >= 90, met = bp.sys <= 130 && bp.dia <= 80;
  return (
    <div className="sticky top-[calc(var(--header-h)+45px)] z-20 -mx-5 border-b border-bench-rule bg-bench/95 px-5 pb-3 pt-3 backdrop-blur sm:mx-0 sm:px-0">
      <div className="flex items-end justify-between gap-4">
        <p className={cx('font-mono text-[1.75rem] font-semibold leading-none transition-colors duration-500', high ? 'text-[#ff8f97]' : met ? 'text-[#7fd6a3]' : 'text-[#f0c265]')} aria-label={`Blood pressure ${bp.sys} over ${bp.dia}`}>
          <span aria-hidden><CountUp to={bp.sys} mode="roll" duration={0.9} trigger="load" />/<CountUp to={bp.dia} mode="roll" duration={0.9} trigger="load" /></span>
        </p>
        <p className="text-right text-[0.9375rem] leading-tight text-bench-muted">{bp.label}<br />{stage + 1} of {total}</p>
      </div>
      <div className="mt-3 flex gap-1" aria-hidden>
        {Array.from({ length: total }, (_, i) => <span key={i} className={cx('h-1 flex-1 rounded-full transition-colors duration-500', done[i] ? { best: 'bg-[#7fd6a3]', ok: 'bg-[#f0c265]', poor: 'bg-[#ff8f97]' }[done[i].grade] : i === stage ? 'bg-agar' : 'bg-bench-rule')} />)}
      </div>
    </div>
  );
}

function Guidelines({ data, bp }: { data: RxCase; bp?: { sys: number; dia: number } }) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-bench-rule">
      <table className="w-full text-left text-[1rem]">
        <caption className="bg-bench-raised px-4 py-3 text-left font-semibold">{bp ? `Is ${bp.sys}/${bp.dia} at target for him?` : 'Same patient, four guidelines'}</caption>
        <thead><tr className="border-b border-bench-rule bg-bench-raised text-[0.9375rem] text-bench-muted"><th className="px-4 pb-2 font-medium">Guideline</th>{!bp && <th className="px-2 pb-2 font-medium">Start at</th>}<th className="px-2 pb-2 font-medium">Target</th>{bp && <th className="px-4 pb-2 font-medium">There?</th>}</tr></thead>
        <tbody>
          {data.guidelines.map((g) => {
            const met = bp && bp.sys < g.sys && bp.dia < g.dia;
            return <tr key={g.name} className="border-b border-bench-rule last:border-0"><th scope="row" className="px-4 py-3 font-semibold">{g.name}</th>{!bp && <td className="px-2 py-3">{g.start}</td>}<td className="whitespace-nowrap px-2 py-3">{g.target}</td>{bp && <td className={cx('px-4 py-3 font-semibold', met ? 'text-[#7fd6a3]' : 'text-[#f0c265]')}>{met ? 'Yes' : 'No'}</td>}</tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

function Sources({ ids, data }: { ids: string[]; data: RxCase }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Sources">
      {ids.map((id) => { const s = data.sources[id]; return <li key={id}><a href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-bench-rule bg-bench px-3 text-[0.9375rem] hover:border-agar"><span className="text-agar">{s.kind}</span>{s.short}</a></li>; })}
    </ul>
  );
}

function Debrief({ data, done, regimen, fill, onRestart }: { data: RxCase; done: Done[]; regimen: string; fill: (s: string) => string; onRestart: () => void }) {
  const score = rxScore(done.map((d) => d.grade));
  const points = [data.start, ...done.flatMap((d, i) => [data.steps[i].before, d.after].filter((x) => !!x))];
  const last = points[points.length - 1];
  const review = done.map((d, i) => ({ d, s: data.steps[i] })).filter((x) => x.d.grade !== 'best');
  return (
    <div className="space-y-10 pt-6">
      <PixelCard theme="dark" colors={['#5b47d6', '#a796ff', '#d9d0ff']} gap={7} speed={24} trigger="hover" intro radius={20} className="!h-auto !w-full !place-items-stretch">
        <div className="relative z-[3] m-2 rounded-[14px] bg-[#16171a]/90 p-6 text-center sm:p-10">
          <p className="font-title text-8xl font-extrabold leading-none text-agar"><CountUp to={score} duration={1.6} trigger="load" /></p>
          <p className="mt-1 text-bench-muted">out of 100</p>
          <h1 className="mx-auto mt-5 max-w-lg font-title text-3xl sm:text-4xl">{last.sys <= 130 ? `Week 12: ${last.sys}/${last.dia}. He is at target.` : `Week 12: ${last.sys}/${last.dia}. Better, but above target for most guidelines.`}</h1>
        </div>
      </PixelCard>
      <section><h2 className="font-title text-2xl">His twelve weeks</h2><div className="mt-4 rounded-[16px] border border-bench-rule bg-bench-raised p-4"><Journey points={points} /></div></section>
      <section>
        <h2 className="font-title text-2xl">{review.length ? 'Worth another look' : 'Nothing to correct'}</h2>
        {!review.length && <p className="mt-2 text-bench-muted">Every decision was the best one. Play again and pick a different pair: the follow-up visit changes.</p>}
        <ul className="mt-4 space-y-3">
          {review.map(({ d, s }) => {
            const b = s.kind === 'branch' ? s.branches[data.regimens[regimen].effect] : s;
            const best = b.options.find((o) => o.grade === 'best');
            const text = best ? `${fill(best.label)}. ${best.feedback}` : s.kind === 'pair' ? data.pairs.best.replace('Your pair', 'An ACE inhibitor or ARB with amlodipine') : `Pick: ${b.options.filter((o) => o.right).map((o) => o.label.toLowerCase()).join('; ')}.`;
            return <li key={s.id} className={cx('rounded-[14px] border p-4', GRADE[d.grade].line)}><p className="font-semibold">{s.when}: {s.title}</p>{d.answer && <p className="mt-1 text-bench-muted">You chose: {d.answer}</p>}<p className="mt-1.5">{text}</p></li>;
          })}
        </ul>
      </section>
      <section><h2 className="font-title text-2xl">Where the guidelines part ways</h2><div className="mt-4"><Guidelines data={data} /></div><p className="mt-3 text-bench-muted">This case follows IGH-V’s target table for adults under 65 without high-risk conditions. IGH-V’s own flowchart is stricter, at 120–129/70–79.</p><Sources ids={Object.keys(data.sources)} data={data} /></section>
      <button type="button" onClick={onRestart} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-bench-rule px-6 font-semibold hover:border-agar sm:w-auto"><RotateCcw className="size-4" aria-hidden /> Treat him again</button>
    </div>
  );
}
