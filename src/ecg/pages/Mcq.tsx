// Exam-style ECG questions (NEET-PG, INI-CET, FMGE): practise with instant explanations, or sit a timed mock.
import * as React from 'react';
import { useApp } from '../EcgApp';
import { MCQS, SECTIONS, FREE_MCQ, FREE_PER_SECTION, mcqById, type Mcq as Q, type Section } from '../data/mcq';
import { inr, priceNow } from '../data/plans';
import { topicBy } from '../data/library';
import EcgViewer from '../components/EcgViewer';
import { track } from '../lib/track';
import { ArrowRight, BookOpen, Check, Lock, RotateCcw, Timer, X } from 'lucide-react';

const PRACTICE_N = 20, TEST_N = 25, SEC_PER_Q = 60;
type Mode = 'practice' | 'test';
type Item = { id: string; order: number[] };
type Session = { mode: Mode; label: string; items: Item[]; ans: (number | undefined)[]; i: number; done: boolean; end: number; scope: string };

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const letter = (k: number) => String.fromCharCode(65 + k);

export default function Mcq() {
  const { p, plan, update } = useApp();
  const full = plan !== 'free';
  const rec = p.mcq || {};
  const open = (m: Q) => full || FREE_MCQ.has(m.id);
  const [s, setS] = React.useState<Session | null>(null);
  const [left, setLeft] = React.useState(0);

  /** Unseen first, then wrong last time, then the rest; shuffled within each group. */
  function pick(pool: Q[], n: number) {
    const unseen = pool.filter(m => !rec[m.id]), wrong = pool.filter(m => rec[m.id]?.[0] === 0), right = pool.filter(m => rec[m.id]?.[0] === 1);
    return [...shuffle(unseen), ...shuffle(wrong), ...shuffle(right)].slice(0, n);
  }
  function start(mode: Mode, scope: string) {
    const pool = MCQS.filter(open).filter(m => scope === 'all' || scope === 'test' ? true : scope === 'wrong' ? rec[m.id]?.[0] === 0 : m.s === scope);
    const list = mode === 'test' ? shuffle(pool).slice(0, TEST_N) : pick(pool, PRACTICE_N);
    if (!list.length) return;
    const label = scope === 'wrong' ? 'Your wrong answers' : scope === 'all' ? 'Mixed practice' : scope === 'test' ? 'Mock test' : SECTIONS.find(x => x[0] === scope)![1];
    setS({ mode, label, scope, items: list.map(m => ({ id: m.id, order: shuffle([0, 1, 2, 3]) })), ans: [], i: 0, done: false, end: Date.now() + list.length * SEC_PER_Q * 1000 });
    setLeft(list.length * SEC_PER_Q);
    track('mcq_start', { mode, scope, n: list.length });
    scrollTo({ top: 0 });
  }
  /** Saves answers to progress: [last answer right, times answered]. */
  function save(pairs: [string, boolean][]) {
    update(prev => { const m = { ...(prev.mcq || {}) }; for (const [id, ok] of pairs) m[id] = [ok ? 1 : 0, (m[id]?.[1] ?? 0) + 1]; return { ...prev, mcq: m }; });
  }
  function finish(cur: Session) {
    if (cur.done) return;
    const right = cur.items.filter((it, k) => cur.ans[k] != null && it.order[cur.ans[k]!] === 0).length;
    if (cur.mode === 'test') save(cur.items.flatMap((it, k) => cur.ans[k] == null ? [] : [[it.id, it.order[cur.ans[k]!] === 0] as [string, boolean]]));
    track('mcq_complete', { mode: cur.mode, scope: cur.scope, n: cur.items.length, right });
    setS({ ...cur, done: true }); scrollTo({ top: 0 });
  }

  // Mock-test clock.
  React.useEffect(() => {
    if (!s || s.mode !== 'test' || s.done) return;
    const id = setInterval(() => { const l = Math.round((s.end - Date.now()) / 1000); setLeft(l); if (l <= 0) { clearInterval(id); finish(s); } }, 500);
    return () => clearInterval(id);
  });

  if (s && s.done) return <Summary s={s} again={() => start(s.mode, s.scope)} back={() => setS(null)} full={full} used={MCQS.filter(m => FREE_MCQ.has(m.id) && rec[m.id]).length} />;
  if (s) return <Run s={s} setS={setS} left={left} finish={finish} save={save} />;

  // ---------- overview ----------
  const answered = MCQS.filter(m => rec[m.id]).length, correct = MCQS.filter(m => rec[m.id]?.[0] === 1).length, wrong = MCQS.filter(m => rec[m.id]?.[0] === 0 && open(m)).length;
  const freeN = FREE_MCQ.size, testN = Math.min(TEST_N, MCQS.filter(open).length);
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 max-w-3xl">
        <p className="eyebrow eyebrow-dot">NEET-PG · INI-CET · FMGE</p>
        <h1 className="text-3xl md:text-[40px] leading-tight font-display">{MCQS.length} exam-style ECG questions</h1>
        <p className="text-muted">Single best answer, with a short clinical stem like the real paper. {MCQS.filter(m => m.img).length} show a real 12-lead or rhythm strip. Every answer comes with a one-line explanation and the Library page to read next. Written for MedWise; these are not past-paper questions.</p>
      </div>

      <div className="grid grid-cols-3 gap-3 max-w-xl">
        <Stat n={`${answered}/${MCQS.length}`} l="Attempted" />
        <Stat n={answered ? `${Math.round(100 * correct / answered)}%` : '—'} l="Right last time" />
        <Stat n={wrong} l="To redo" />
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        <button className="card p-5 text-left flex flex-col gap-1.5 hover:border-ink/40" onClick={() => start('practice', 'all')}>
          <span className="eyebrow">Practise</span><span className="text-lg font-medium">Mixed questions</span>
          <span className="text-sm text-muted">{PRACTICE_N} at a time, new ones first. The answer and explanation show straight away.</span>
          <span className="mt-auto pt-2 text-sm font-medium inline-flex items-center gap-1">Start <ArrowRight size={15} /></span></button>
        <button className="card p-5 text-left flex flex-col gap-1.5 hover:border-ink/40" onClick={() => start('test', 'test')}>
          <span className="eyebrow flex items-center gap-1.5"><Timer size={13} />Mock test</span><span className="text-lg font-medium">{testN} questions, {testN} minutes</span>
          <span className="text-sm text-muted">About a minute a question, as in the exam. Results and explanations at the end.</span>
          <span className="mt-auto pt-2 text-sm font-medium inline-flex items-center gap-1">Start the test <ArrowRight size={15} /></span></button>
        <button className="card p-5 text-left flex flex-col gap-1.5 hover:border-ink/40 disabled:opacity-60" disabled={!wrong} onClick={() => start('practice', 'wrong')}>
          <span className="eyebrow flex items-center gap-1.5"><RotateCcw size={13} />Revise</span><span className="text-lg font-medium">Redo your wrong answers</span>
          <span className="text-sm text-muted">{wrong ? `${wrong} question${wrong > 1 ? 's' : ''} you got wrong last time.` : 'Questions you get wrong collect here.'}</span>
          {!!wrong && <span className="mt-auto pt-2 text-sm font-medium inline-flex items-center gap-1">Redo them <ArrowRight size={15} /></span>}</button>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-xl">By topic</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {SECTIONS.map(([k, t, sub]) => {
            const qs = MCQS.filter(m => m.s === k), done = qs.filter(m => rec[m.id]).length, ok = qs.filter(m => rec[m.id]?.[0] === 1).length;
            return <button key={k} className="card p-4 text-left flex flex-col gap-2 hover:border-ink/40" onClick={() => start('practice', k)}>
              <span className="flex items-start justify-between gap-3"><span><span className="font-medium block">{t}</span><span className="text-sm text-muted">{sub}</span></span>
                <span className="chip shrink-0">{full ? `${qs.length} Qs` : `${FREE_PER_SECTION} free of ${qs.length}`}</span></span>
              <span className="h-1.5 rounded-full bg-line overflow-hidden"><span className="block h-full bg-accent rounded-full" style={{ width: `${100 * done / qs.length}%` }} /></span>
              <span className="text-xs text-muted font-mono">{done}/{qs.length} attempted{done ? ` · ${Math.round(100 * ok / done)}% right` : ''}</span>
            </button>;
          })}
        </div>
      </div>

      {!full && <Unlock used={MCQS.filter(m => FREE_MCQ.has(m.id) && rec[m.id]).length} freeN={freeN} />}
    </section>
  );
}

function Stat({ n, l }: { n: React.ReactNode; l: string }) {
  return <div className="card p-3"><p className="text-2xl font-display tabular-nums">{n}</p><p className="text-xs text-muted">{l}</p></div>;
}

function Unlock({ used, freeN }: { used: number; freeN: number }) {
  const price = priceNow();
  return (
    <div className="card p-5 md:p-6 border-gold/60 flex flex-col md:flex-row md:items-center gap-4 justify-between">
      <div className="flex gap-3 items-start">
        <span className="w-10 h-10 rounded-md bg-gold/15 text-[#8a5a0a] flex items-center justify-center shrink-0"><Lock size={18} /></span>
        <div><p className="font-medium">{used >= freeN ? `You have done all ${freeN} free questions.` : `${freeN} questions are free; the other ${MCQS.length - freeN} come with Full access.`}</p>
          <p className="text-sm text-muted">Full access also opens every module, unlimited real ECG reads and full mock tests: {inr(price.rupees)} once for 12 months{price.launch ? ` (launch price, then ${inr(price.full)})` : ''}.</p></div>
      </div>
      <a href="#/upgrade" className="btn-primary shrink-0" onClick={() => track('unlock_click', { from: 'mcq' })}>Unlock all {MCQS.length}</a>
    </div>
  );
}

function Run({ s, setS, left, finish, save }: { s: Session; setS: (s: Session) => void; left: number; finish: (s: Session) => void; save: (p: [string, boolean][]) => void }) {
  const it = s.items[s.i], q = mcqById(it.id)!, picked = s.ans[s.i];
  const shown = s.mode === 'practice' && picked != null;
  const choose = (k: number) => {
    if (shown) return;
    const ans = [...s.ans]; ans[s.i] = k; setS({ ...s, ans });
    if (s.mode === 'practice') save([[it.id, it.order[k] === 0]]);
  };
  const next = () => { if (s.i + 1 < s.items.length) { setS({ ...s, i: s.i + 1 }); scrollTo({ top: 0 }); } else finish(s); };
  const right = s.items.filter((x, k) => s.ans[k] != null && x.order[s.ans[k]!] === 0).length;
  const topic = topicBy(q.lib);
  return (
    <section className="flex flex-col gap-4 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <button className="text-sm text-muted hover:text-ink inline-flex items-center gap-1" onClick={() => (s.mode === 'test' ? finish(s) : setS({ ...s, done: true }))}><X size={15} />{s.mode === 'test' ? 'Submit' : 'End'}</button>
        <p className="eyebrow">{s.label} · {s.i + 1} of {s.items.length}</p>
        {s.mode === 'test'
          ? <span className={`flex items-center gap-1.5 font-mono tabular-nums ${left < 120 ? 'text-bad' : 'text-ink'}`}><Timer size={16} />{Math.floor(Math.max(0, left) / 60)}:{String(Math.max(0, left) % 60).padStart(2, '0')}</span>
          : <span className="font-mono text-sm text-muted tabular-nums">{right} right</span>}
      </div>
      <span className="h-1 rounded-full bg-line overflow-hidden"><span className="block h-full bg-ink rounded-full transition-[width]" style={{ width: `${100 * (s.i + (picked != null ? 1 : 0)) / s.items.length}%` }} /></span>

      {q.img && <div className="flex flex-col gap-1"><EcgViewer src={q.img} alt="ECG for this question" />
        {q.ecg?.model && <p className="text-[11px] text-muted">Teaching tracing (a drawn model of this pattern).</p>}</div>}
      <h2 className="text-lg md:text-xl leading-snug font-medium">{q.q}</h2>
      <div className="grid gap-2" role="radiogroup" aria-label="Answer options">
        {it.order.map((o, k) => {
          const isRight = o === 0, isPicked = picked === k;
          const tone = shown ? (isRight ? 'border-ok bg-ok/10' : isPicked ? 'border-bad bg-bad/10' : 'border-line bg-card opacity-70') : isPicked ? 'border-ink bg-ink/5 font-medium' : 'border-line bg-card hover:border-ink/40';
          return <button key={k} type="button" role="radio" aria-checked={isPicked} onClick={() => (s.mode === 'test' ? setS({ ...s, ans: Object.assign([...s.ans], { [s.i]: k }) }) : choose(k))}
            className={`rounded-md text-left px-4 py-3 border text-[15px] flex gap-3 items-start transition-colors ${tone}`}>
            <span className="font-mono text-muted w-4 shrink-0">{letter(k)}</span><span className="flex-1">{q.o[o]}</span>
            {shown && isRight && <Check size={18} className="text-ok shrink-0" />}{shown && isPicked && !isRight && <X size={18} className="text-bad shrink-0" />}
          </button>;
        })}
      </div>

      {shown && <div className={`card p-4 flex flex-col gap-2 border-l-4 ${it.order[picked!] === 0 ? 'border-l-ok' : 'border-l-bad'}`}>
        <p className="font-medium">{it.order[picked!] === 0 ? 'Right.' : `Not quite. The answer is ${letter(it.order.indexOf(0))}: ${q.o[0]}.`}</p>
        <p className="text-sm text-muted">{q.why}</p>
        {topic && <a href={`#/library/${topic.slug}`} className="text-sm link inline-flex items-center gap-1.5 self-start"><BookOpen size={14} />Read: {topic.title}</a>}
      </div>}

      <div className="flex flex-wrap gap-3">
        {s.mode === 'test' && <button className="btn-secondary" disabled={s.i === 0} onClick={() => setS({ ...s, i: s.i - 1 })}>Previous</button>}
        {(s.mode === 'test' || shown) && <button className="btn-primary btn-arrow" onClick={next}>{s.i + 1 < s.items.length ? 'Next question' : s.mode === 'test' ? 'Submit the test' : 'See your score'}</button>}
      </div>
      {s.mode === 'test' && <div className="flex flex-wrap gap-1">{s.items.map((_, k) => <button key={k} onClick={() => setS({ ...s, i: k })} aria-label={`Question ${k + 1}`}
        className={`w-8 h-8 rounded-sm text-xs font-mono border ${k === s.i ? 'border-ink font-bold' : s.ans[k] != null ? 'bg-ink text-white border-ink' : 'border-line bg-card'}`}>{k + 1}</button>)}</div>}
    </section>
  );
}

function Summary({ s, again, back, full, used }: { s: Session; again: () => void; back: () => void; full: boolean; used: number }) {
  const res = s.items.map((it, k) => ({ q: mcqById(it.id)!, it, a: s.ans[k], ok: s.ans[k] != null && it.order[s.ans[k]!] === 0 }));
  const tried = res.filter(r => r.a != null), right = res.filter(r => r.ok).length;
  const total = s.mode === 'test' ? res.length : tried.length, pct = total ? Math.round(100 * right / total) : 0;
  const bySec = SECTIONS.map(([k, t]) => { const r = res.filter(x => x.q.s === k && (s.mode === 'test' || x.a != null)); return { k, t, n: r.length, ok: r.filter(x => x.ok).length }; }).filter(x => x.n);
  const show = s.mode === 'test' ? res : tried;
  return (
    <section className="flex flex-col gap-5 max-w-3xl">
      <div className="border-l-4 border-accent pl-4">
        <p className="eyebrow">{s.label} complete</p>
        <h1 className="text-3xl font-display">{right}/{total} · {pct}%</h1>
        <p className="text-muted">{pct >= 80 ? 'Exam-ready on these topics.' : pct >= 60 ? 'Good, with gaps to close. Read the explanations for the ones you missed.' : 'Read the Library page under each one you missed, then try again.'}</p>
      </div>
      {bySec.length > 1 && <div className="card p-4 flex flex-col gap-2">{bySec.map(x => <div key={x.k} className="grid grid-cols-[1fr_6rem_3rem] gap-3 items-center text-sm">
        <span>{x.t}</span><span className="h-2 rounded-full bg-line overflow-hidden"><span className={`block h-full rounded-full ${x.ok / x.n < .5 ? 'bg-bad' : x.ok / x.n < .8 ? 'bg-gold' : 'bg-ok'}`} style={{ width: `${100 * x.ok / x.n}%` }} /></span>
        <span className="font-mono text-muted text-right tabular-nums">{x.ok}/{x.n}</span></div>)}</div>}
      <div className="flex flex-wrap gap-3"><button className="btn-primary" onClick={again}>{s.mode === 'test' ? 'New mock test' : 'Next set'}</button><button className="btn-secondary" onClick={back}>All questions</button></div>
      {!full && <Unlock used={used} freeN={FREE_MCQ.size} />}
      {!!show.length && <h2 className="text-xl mt-2">Review</h2>}
      <ol className="flex flex-col gap-3">
        {show.map(({ q, it, a, ok }, k) => { const topic = topicBy(q.lib);
          return <li key={k} className={`card p-4 flex flex-col gap-2 ${ok ? '' : 'border-bad/40'}`}>
            {q.img && <img src={q.img} alt="" className="w-full max-w-md border border-line rounded-sm" loading="lazy" />}
            <p className="font-medium">{k + 1}. {q.q}</p>
            <p className="text-sm">{ok ? <span className="text-ok">✓ {q.o[0]}</span> : <><span className="text-bad">✗ {a == null ? 'not answered' : q.o[it.order[a]]}</span> · answer: <b>{q.o[0]}</b></>}</p>
            <p className="text-sm text-muted">{q.why}</p>
            {topic && <a href={`#/library/${topic.slug}`} className="text-sm link self-start">Read: {topic.title}</a>}
          </li>; })}
      </ol>
    </section>
  );
}
