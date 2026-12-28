'use client';
/* Learn hypertension, then treat it: lessons, drug library, cases and the prescribing slip, in one page. */
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ChevronDown, X } from 'lucide-react';
import type { Rule } from '@/lib/bpCheck';
import type { BpRxData } from '@/lib/bpRx';
import { patientBp, turn, type Htn, type HtnCase, type Lesson } from '@/lib/htn';
import CountUp from '../reactbits/CountUp';
import PixelCard from '../reactbits/PixelCard';
import SplitText from '../reactbits/SplitText';
import { Glow } from '../GlanceCard';
import { BpRx } from '../rx/BpRx';
import { StarButton } from '../StarButton';
import { cx } from '../ui';
import { Figure } from './Figures';

const TABS = [{ id: 'learn', label: 'Learn' }, { id: 'drugs', label: 'Drugs' }, { id: 'cases', label: 'Cases' }, { id: 'treat', label: 'Treat' }];
const KEY = 'medwise-htn';
type Saved = { lessons: string[]; cases: Record<string, boolean> };
const good = 'border-[#7fd6a3] bg-[#7fd6a3]/10';
const bad = 'border-[#ff8f97] bg-[#ff8f97]/10';

export function HtnApp({ data, rx, rules }: { data: Htn; rx: BpRxData; rules: Rule[] }) {
  const [view, setView] = useState('learn'); // a tab, or the id of an open lesson
  const [saved, setSaved] = useState<Saved>({ lessons: [], cases: {} });
  const [patient, setPatient] = useState<HtnCase['treat']>();

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (Array.isArray(s?.lessons)) setSaved({ lessons: s.lessons, cases: s.cases ?? {} }); } catch { /* private mode: progress lasts for this visit only */ }
    const read = () => { const h = location.hash.slice(1); setView(TABS.some((t) => t.id === h) || data.lessons.some((l) => l.id === h) ? h : 'learn'); window.scrollTo({ top: 0 }); };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [data.lessons]);
  const save = (s: Saved) => { setSaved(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* as above */ } };
  const go = (id: string) => { location.hash = id; };

  const at = data.lessons.findIndex((l) => l.id === view);
  if (at >= 0) {
    const next = data.lessons[at + 1];
    return <LessonView key={view} lesson={data.lessons[at]} index={at} next={next} onLeave={() => go('learn')} onNext={() => go(next ? next.id : 'cases')}
      onDone={() => { if (!saved.lessons.includes(view)) save({ ...saved, lessons: [...saved.lessons, view] }); }} />;
  }
  return (
    <div className="pt-4">
      <nav aria-label="Hypertension" className="flex gap-1 rounded-2xl border border-bench-rule bg-bench-raised p-1">
        {TABS.map((t) => <button key={t.id} type="button" aria-current={view === t.id ? 'page' : undefined} onClick={() => { setPatient(undefined); go(t.id); }} className={cx('min-h-11 flex-1 rounded-xl', view === t.id ? 'bg-agar font-semibold text-ink' : 'text-bench-ink hover:bg-bench')}>{t.label}</button>)}
      </nav>
      <div className="pt-6">
        {view === 'learn' && <Learn data={data} done={saved.lessons} onOpen={go} />}
        {view === 'drugs' && <Drugs classes={data.drugs} />}
        {view === 'cases' && <Cases data={data} results={saved.cases} onResult={(id, ok) => save({ ...saved, cases: { ...saved.cases, [id]: ok } })} onTreat={(c) => { setPatient(c.treat); go('treat'); }} />}
        {view === 'treat' && <BpRx key={patient ? `${patient.sys}/${patient.dia}` : 'new'} data={rx} rules={rules} start={patient} />}
      </div>
      <p className="mt-10 border-t border-bench-rule pt-4 text-[0.9688rem] text-bench-muted">Draft under review. For education only, not yet for treating real patients.</p>
    </div>
  );
}

function Learn({ data, done, onOpen }: { data: Htn; done: string[]; onOpen: (id: string) => void }) {
  const total = data.lessons.length;
  const n = data.lessons.filter((l) => done.includes(l.id)).length;
  const bp = patientBp(n, total);
  const next = data.lessons.find((l) => !done.includes(l.id));
  const parts = [...new Set(data.lessons.map((l) => l.part))];
  const color = bp.sys >= 140 ? 'text-[#ff8f97]' : bp.sys >= 130 ? 'text-[#f0c265]' : 'text-[#7fd6a3]';
  return (
    <>
      <div className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <h1 className="font-title text-[clamp(2.5rem,10vw,4.25rem)] leading-[0.95]" aria-label="Learn it. Then treat it."><SplitText text="Learn it. Then treat it." tag="span" effect="rise" splitType="words" textAlign="left" trigger="load" accentColor="#a796ff" /></h1>
          <p className="mt-4 max-w-md text-lg text-bench-muted">Hypertension from the first reading to the right prescription, in {total} short lessons.</p>
          <div className="mt-5"><StarButton onClick={() => onOpen(next ? next.id : 'cases')} className="w-full sm:w-auto">{next ? (n ? `Continue: ${next.title}` : 'Start lesson 1') : 'Go to the cases'} <ArrowRight className="size-5 shrink-0" aria-hidden /></StarButton></div>
        </div>
        <Glow>
          <p className="text-bench-muted">Your patient</p>
          <p className={cx('whitespace-nowrap font-mono text-[clamp(2.5rem,12vw,4rem)] leading-tight', color)} aria-label={`${bp.sys} over ${bp.dia}`}><CountUp to={bp.sys} from={178} mode="roll" trigger="load" />/<CountUp to={bp.dia} from={106} mode="roll" trigger="load" /></p>
          <Pulse />
          <p className="mt-2">{n === total ? 'At target. You finished every lesson.' : 'Every lesson you finish brings this down.'}</p>
          <p className="mt-1 text-bench-muted">{n} of {total} done</p>
        </Glow>
      </div>
      {parts.map((part) => (
        <section key={part} className="mt-10">
          <h2 className="font-title text-2xl">{part}</h2>
          <ol className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {data.lessons.map((l, i) => l.part === part && (
              <li key={l.id}>
                <button type="button" onClick={() => onOpen(l.id)} className="flex min-h-[4.25rem] w-full items-center gap-4 rounded-2xl border border-bench-rule bg-bench-raised px-4 py-3 text-left hover:border-agar">
                  <span className={cx('grid size-10 shrink-0 place-items-center rounded-full font-mono', done.includes(l.id) ? 'bg-[#7fd6a3] text-ink' : l.id === next?.id ? 'bg-agar text-ink' : 'bg-bench text-bench-muted')}>{done.includes(l.id) ? <Check className="size-5" aria-label="Done" /> : i + 1}</span>
                  <span className="font-semibold leading-tight">{l.title}<span className="block pt-0.5 text-[0.9375rem] font-normal text-bench-muted">{l.cards.length} cards</span></span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}

/** An arterial pressure trace that draws itself once. */
function Pulse() {
  const still = useReducedMotion();
  const beat = (x: number) => `C${x + 6} 40 ${x + 9} 8 ${x + 15} 8 C${x + 21} 8 ${x + 22} 26 ${x + 27} 25 C${x + 33} 23 ${x + 40} 38 ${x + 56} 41`;
  return (
    <svg viewBox="0 0 336 48" className="mt-2 w-full" aria-hidden>
      <motion.path initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, ease: 'linear' }} d={`M0 41 ${[0, 56, 112, 168, 224, 280].map(beat).join(' ')}`} stroke="#a796ff" strokeWidth="2.5" fill="none" />
    </svg>
  );
}

function LessonView({ lesson, index, next, onLeave, onNext, onDone }: { lesson: Lesson; index: number; next?: Lesson; onLeave: () => void; onNext: () => void; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const head = useRef<HTMLHeadingElement>(null);
  const still = useReducedMotion();
  const total = lesson.cards.length;
  const card = lesson.cards[i];
  const answer = picked[i];
  const move = (to: number) => { setI(to); if (to === total) onDone(); };
  useEffect(() => { window.scrollTo({ top: 0 }); head.current?.focus({ preventScroll: true }); }, [i]);
  const asked = lesson.cards.filter((c) => c.ask).length;
  const right = lesson.cards.filter((c, k) => c.ask?.some((o) => o.ok && o.t === picked[k])).length;

  return (
    <div className="mx-auto max-w-2xl pt-3">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onLeave} aria-label="Close lesson" className="grid size-11 shrink-0 place-items-center rounded-full text-bench-muted hover:text-bench-ink"><X className="size-6" aria-hidden /></button>
        <div className="flex flex-1 gap-1" role="img" aria-label={`Card ${Math.min(i + 1, total)} of ${total}`}>{lesson.cards.map((_, k) => <span key={k} className={cx('h-1.5 flex-1 rounded-full', k < i ? 'bg-[#7fd6a3]' : k === i ? 'bg-agar' : 'bg-bench-rule')} />)}</div>
      </div>
      {card ? (
        <motion.div key={i} initial={still ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>
          <p className="mt-4 text-bench-muted">{lesson.title}</p>
          <h1 ref={head} tabIndex={-1} className="mt-1 font-title text-[clamp(1.75rem,7vw,2.5rem)] leading-[1.05] outline-none">{card.h}</h1>
          {card.p && <p className="mt-3 text-lg leading-relaxed">{card.p}</p>}
          {card.fig && <div className="mt-5"><Figure id={card.fig} /></div>}
          {card.points && <ul className="mt-5 space-y-2.5">{card.points.map((t) => <Point key={t} text={t} />)}</ul>}
          {card.ask && <Ask options={turn(card.ask, index + i)} picked={answer} onPick={(t) => setPicked({ ...picked, [i]: t })} />}
          <div className="mt-7 flex gap-3">
            {i > 0 && <button type="button" onClick={() => move(i - 1)} aria-label="Previous card" className="grid size-[3.25rem] shrink-0 place-items-center rounded-xl border border-bench-rule hover:border-agar"><ArrowLeft className="size-5" aria-hidden /></button>}
            <button type="button" disabled={!!card.ask && !answer} onClick={() => move(i + 1)} className="flex min-h-[3.25rem] flex-1 items-center justify-center gap-2 rounded-xl bg-agar text-lg font-semibold text-ink disabled:bg-bench-raised disabled:text-bench-muted">{card.ask && !answer ? 'Pick an answer' : i + 1 === total ? 'Finish' : 'Next'}</button>
          </div>
        </motion.div>
      ) : (
        <div className="mt-6">
          <PixelCard colors={['#5b47d6', '#a796ff', '#7fd6a3']} theme="dark" trigger="always" noFocus className="!h-auto !w-full !rounded-[22px]">
            <div className="relative z-10 px-6 py-14 text-center">
              <h1 ref={head} tabIndex={-1} className="text-lg text-bench-muted outline-none">{lesson.title}: remember this</h1>
              <p className="mt-3 font-title text-[clamp(1.75rem,7vw,2.5rem)] leading-tight">{lesson.rule}</p>
            </div>
          </PixelCard>
          <p className="mt-4 text-center text-bench-muted">{right} of {asked} right</p>
          <button type="button" onClick={onNext} className="mt-5 flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-xl bg-agar px-4 text-lg font-semibold text-ink">{next ? `Next: ${next.title}` : 'Try the cases'} <ArrowRight className="size-5 shrink-0" aria-hidden /></button>
          <button type="button" onClick={onLeave} className="mt-2 min-h-12 w-full text-bench-muted hover:text-bench-ink">All lessons</button>
        </div>
      )}
    </div>
  );
}

/** "Name: detail" lines show the name in bold. */
function Point({ text }: { text: string }) {
  const cut = text.indexOf(': ');
  return <li className="rounded-xl border border-bench-rule bg-bench-raised px-4 py-3 text-lg leading-snug">{cut > 0 ? <><b className="font-semibold">{text.slice(0, cut)}</b><span className="block text-bench-muted">{text.slice(cut + 2, cut + 3).toUpperCase() + text.slice(cut + 3)}</span></> : text}</li>;
}

function Ask({ options, picked, onPick }: { options: { t: string; ok?: boolean; why?: string }[]; picked?: string; onPick: (t: string) => void }) {
  return (
    <div className="mt-5 space-y-2.5" aria-live="polite">
      {options.map((o) => {
        const mine = picked === o.t;
        const show = picked !== undefined && (mine || o.ok);
        return (
          <button key={o.t} type="button" aria-disabled={picked !== undefined} onClick={() => { if (picked === undefined) onPick(o.t); }} className={cx('block min-h-14 w-full rounded-xl border px-4 py-3 text-left text-lg leading-snug', show ? (o.ok ? good : bad) : 'border-bench-rule bg-bench-raised', picked === undefined && 'hover:border-agar', picked !== undefined && !show && 'opacity-50')}>
            <span className="flex items-center justify-between gap-3"><span className={show ? 'font-semibold' : ''}>{o.t}</span>{show && (o.ok ? <Check className="size-5 shrink-0 text-[#7fd6a3]" aria-label="Right" /> : <X className="size-5 shrink-0 text-[#ff8f97]" aria-label="Wrong" />)}</span>
            {show && o.why && <span className="mt-1.5 block text-[1.0625rem]">{o.why}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Drugs({ classes }: { classes: Htn['drugs'] }) {
  const [id, setId] = useState(classes[0].id);
  const c = classes.find((x) => x.id === id)!;
  return (
    <>
      <h1 className="font-title text-4xl leading-none">Know your drugs</h1>
      <div role="group" aria-label="Class" className="mt-5 grid grid-cols-5 gap-2">
        {classes.map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} aria-label={x.name} onClick={() => setId(x.id)} className={cx('h-16 rounded-2xl border font-title text-3xl', x.id === id ? 'border-agar bg-agar text-ink' : 'border-bench-rule bg-bench-raised hover:border-agar')}>{x.id}</button>)}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="font-title text-2xl">{c.name}</h2>
          <p className="mt-1 text-lg">{c.does}</p>
          <p className="mt-3 rounded-xl border border-[#ff8f97]/60 bg-[#ff8f97]/10 px-4 py-3"><b className="font-semibold">Never: </b>{c.never}.</p>
        </div>
        <ul className="space-y-2.5">
          {c.items.map((d) => (
            <li key={d.n}>
              <details className="group rounded-2xl border border-bench-rule bg-bench-raised open:border-agar">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden"><span><b className="text-lg font-semibold">{d.n}</b><span className="block text-bench-muted">{d.dose}</span></span><ChevronDown className="size-5 shrink-0 text-bench-muted transition-transform group-open:rotate-180" aria-hidden /></summary>
                <div className="space-y-2 px-4 pb-4 text-[1.0625rem]"><p><b className="font-semibold text-[#7fd6a3]">Pick it for: </b>{d.pick}</p><p><b className="font-semibold text-[#f0c265]">Watch: </b>{d.watch}</p></div>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function Cases({ data, results, onResult, onTreat }: { data: Htn; results: Record<string, boolean>; onResult: (id: string, ok: boolean) => void; onTreat: (c: HtnCase) => void }) {
  const [i, setI] = useState(() => Math.max(0, data.cases.findIndex((c) => !(c.id in results))));
  const [picked, setPicked] = useState<string>();
  const c = data.cases[i];
  const open = (k: number) => { setI(k); setPicked(undefined); };
  return (
    <>
      <h1 className="font-title text-4xl leading-none">You decide</h1>
      <div role="group" aria-label="Case" className="mt-5 grid grid-cols-7 gap-1.5 sm:max-w-md">
        {data.cases.map((x, k) => <button key={x.id} type="button" aria-pressed={k === i} aria-label={`Case ${k + 1}: ${x.who}`} onClick={() => open(k)} className={cx('h-11 rounded-xl border font-mono', k === i ? 'border-agar bg-agar text-ink' : x.id in results ? (results[x.id] ? good : bad) : 'border-bench-rule bg-bench-raised hover:border-agar')}>{k + 1}</button>)}
      </div>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        <Glow>
          <p className="font-title text-2xl leading-tight">{c.who}</p>
          <p className="mt-2 font-mono text-5xl text-[#ff8f97]">{c.bp}</p>
          <p className="mt-3 text-lg leading-relaxed">{c.facts}</p>
        </Glow>
        <div>
          <h2 className="font-title text-2xl">{c.q}</h2>
          <Ask key={c.id} options={c.options} picked={picked} onPick={(t) => { setPicked(t); onResult(c.id, !!c.options.find((o) => o.t === t)?.ok); }} />
          {picked && (
            <>
              <p className="mt-4 text-lg leading-relaxed">{c.why}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => open((i + 1) % data.cases.length)} className="min-h-[3.25rem] rounded-xl bg-agar px-4 text-lg font-semibold text-ink">{i + 1 < data.cases.length ? 'Next case' : 'Back to case 1'}</button>
                <button type="button" onClick={() => onTreat(c)} className="min-h-[3.25rem] rounded-xl border border-bench-rule px-4 text-lg hover:border-agar">Write for this patient</button>
              </div>
            </>
          )}
        </div>
      </div>
      <h2 className="mt-12 font-title text-2xl">Quick recall</h2>
      <p className="mt-1 text-bench-muted">Say it aloud, then tap to check.</p>
      <div className="mt-3 grid items-start gap-2.5 sm:grid-cols-2">
        {data.recall.map((r) => <details key={r.q} className="group rounded-2xl border border-bench-rule bg-bench-raised open:border-agar"><summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-lg leading-snug [&::-webkit-details-marker]:hidden">{r.q}<ChevronDown className="size-5 shrink-0 text-bench-muted transition-transform group-open:rotate-180" aria-hidden /></summary><p className="px-4 pb-4 text-[1.0625rem]">{r.a}</p></details>)}
      </div>
    </>
  );
}
