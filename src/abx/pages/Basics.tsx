import * as React from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, RotateCcw, Shuffle, Star, XCircle } from 'lucide-react';
import { DRUGS, ORGS, rating, type Aware, type Drug, type OrgId, type Rating } from '../data';
import { SYNDROMES, type Scenario, type Syndrome } from '../syndromes';
import {
  AWARE_INFO, DRILLS, DRUG_TARGET, FAMILIES, HABITS, LESSONS, MECH_CHECKS, ORG_CARDS, ORG_CHECKS, PALETTE, TARGETS,
  type Check as QCheck, type LessonId, type Target,
} from '../basics';
import { AwareChip, useAbx } from '../ui';

/* Basics: four short, hands-on lessons for someone starting from zero.
   #/basics is the path; #/basics/<lesson> opens one. Every coverage fact comes from data.ts and syndromes.ts. */

const oi = (id: OrgId) => ORGS.findIndex(o => o.id === id);
const drug = (id: string) => DRUGS.find(d => d.id === id)!;
const best = (abx: string[], id: OrgId) => Math.max(0, ...abx.map(a => rating(drug(a), oi(id)))) as Rating;
const STATE: Record<Rating, string> = { 2: 'Covered', 1: 'Variable', 0: 'Not covered' };
const AWARE_ORDER: Record<Aware, number> = { Access: 0, Watch: 1, Reserve: 2 };

/* ───────────── shared pieces ───────────── */

/* The 13 organism groups in their four families. `values` lights tiles by coverage; `must` rings the ones a setting needs. */
export function OrgBoard({ values, must = [], gaps = [], selected, onPick, label }: {
  values?: Partial<Record<OrgId, Rating>>; must?: OrgId[]; gaps?: OrgId[]; selected?: OrgId | null; onPick?: (id: OrgId) => void; label: string;
}) {
  return (
    <div className="abx-board" role="group" aria-label={label}>
      {FAMILIES.map(f => (
        <div key={f.id} className="abx-fam" data-fam={f.id}>
          <p className="abx-fam__name">{f.short}</p>
          <div className="abx-fam__tiles">
            {f.orgs.map(id => {
              const o = ORGS[oi(id)]; const v = values?.[id];
              const cls = ['abx-tile', v !== undefined ? `r-${v}` : '', must.includes(id) ? 'is-must' : '', gaps.includes(id) ? 'is-gap' : '', selected === id ? 'is-sel' : ''].join(' ');
              const state = v !== undefined ? STATE[v] : must.includes(id) ? 'Must cover' : '';
              const body = <><span>{o.name}</span>{state && <span className="abx-tile__state">{state}</span>}</>;
              return onPick
                ? <button key={`${id}-${v}`} type="button" className={cls} onClick={() => onPick(id)} aria-pressed={selected === id} title={o.detail}>{body}</button>
                : <div key={`${id}-${v}`} className={cls} title={o.detail}>{body}<span className="sr-only">{o.detail}</span></div>;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* One question at a time, instant feedback, a score at the end. */
function Quiz({ items, onDone, title = 'Quick check' }: { items: (QCheck & { story?: string })[]; onDone: (score: number) => void; title?: string }) {
  const [i, setI] = React.useState(0);
  const [pick, setPick] = React.useState<number | null>(null);
  const [right, setRight] = React.useState(0);
  const [over, setOver] = React.useState(false);
  const q = items[i];
  const choose = (k: number) => { if (pick !== null) return; setPick(k); if (k === q.answer) setRight(r => r + 1); };
  const next = () => {
    if (i + 1 < items.length) { setI(i + 1); setPick(null); return; }
    setOver(true); onDone(right / items.length);
  };
  const again = () => { setI(0); setPick(null); setRight(0); setOver(false); };
  if (over) return (
    <div className="card p-5 md:p-6 mw-rise text-center">
      <p className="eyebrow">{title}</p>
      <p className="mt-2 text-[28px] font-medium"><span className="font-mono">{right}</span> of {items.length}</p>
      <p className="mt-1 text-muted">{right === items.length ? 'All right. On to the next lesson.' : 'Read the explanations again, then have another go.'}</p>
      <button type="button" className="btn-secondary mt-4" onClick={again}><RotateCcw size={16} aria-hidden />Try again</button>
    </div>
  );
  return (
    <div className="card p-5 md:p-6">
      <div className="flex items-center justify-between gap-3 text-sm text-muted">
        <span className="eyebrow">{title}</span><span>Question <span className="font-mono text-ink">{i + 1}</span> of {items.length}</span>
      </div>
      <div className="abx-meter mt-3"><i style={{ width: `${((i + (pick !== null ? 1 : 0)) / items.length) * 100}%` }} /></div>
      {q.story && <p className="mt-4 text-[16px] leading-relaxed">{q.story}</p>}
      <h3 className="mt-4 text-[18px]">{q.q}</h3>
      <div className="mt-4 flex flex-col gap-2" role="group" aria-label="Options">
        {q.options.map((o, k) => {
          const state = pick === null ? '' : k === q.answer ? 'is-right' : k === pick ? 'is-wrong' : 'is-dim';
          return (
            <button key={o} type="button" onClick={() => choose(k)} disabled={pick !== null && k !== pick && k !== q.answer} aria-pressed={pick === k} className={`abx-opt spot-opt ${state}`}>
              <span className="flex-1 text-left">{o}</span>
              {pick !== null && k === q.answer && <CheckCircle2 size={20} className="text-ok shrink-0" aria-label="correct answer" />}
              {pick !== null && k === pick && k !== q.answer && <XCircle size={20} className="text-bad shrink-0" aria-label="your answer, incorrect" />}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div className="mt-5 border-l-4 border-accent pl-4 mw-rise" aria-live="polite">
          <p className="font-medium">{pick === q.answer ? 'Correct.' : 'Not quite.'}</p>
          <p className="mt-1 text-[15px]">{q.why}</p>
          <button type="button" className="btn-primary btn-arrow mt-4" onClick={next}>{i + 1 < items.length ? 'Next question' : 'See your score'}</button>
        </div>
      )}
    </div>
  );
}

function LessonHead({ id, children }: { id: LessonId; children: React.ReactNode }) {
  const l = LESSONS.find(x => x.id === id)!;
  return (
    <div>
      <a href="#/basics" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"><ArrowLeft size={16} aria-hidden />All lessons</a>
      <p className="eyebrow eyebrow-dot mt-5">Basics · Lesson {l.n} of {LESSONS.length}</p>
      <h1 className="mt-2 text-3xl md:text-[44px] leading-tight max-w-3xl">{l.title}</h1>
      <div className="mt-3 text-[17px] text-muted max-w-[62ch]">{children}</div>
    </div>
  );
}

function NextLesson({ id }: { id: LessonId }) {
  const k = LESSONS.findIndex(x => x.id === id); const n = LESSONS[k + 1];
  return n
    ? <a href={`#/basics/${n.id}`} className="card p-5 md:p-6 flex items-center justify-between gap-4 group">
        <div><p className="eyebrow">Next: lesson {n.n}</p><p className="mt-1 text-[20px] font-medium">{n.title}</p><p className="mt-1 text-sm text-muted">{n.sub}</p></div>
        <ArrowRight size={22} className="text-muted shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </a>
    : <a href="#/learn" className="card p-5 md:p-6 flex items-center justify-between gap-4 group">
        <div><p className="eyebrow">You have the basics</p><p className="mt-1 text-[20px] font-medium">Now learn each syndrome, setting by setting</p></div>
        <ArrowRight size={22} className="text-muted shrink-0" aria-hidden />
      </a>;
}

function useSaveScore(id: LessonId) {
  const { update } = useAbx();
  return (score: number) => update(x => ({ ...x, lessons: { ...x.lessons, [id]: Math.max(score, x.lessons[id] ?? 0) } }));
}

/* ───────────── the path ───────────── */

function Path() {
  const { p } = useAbx();
  const done = LESSONS.filter(l => (p.lessons[l.id] ?? 0) > 0).length;
  return (
    <section className="flex flex-col gap-8">
      <div className="abx-hero p-6 md:p-10">
        <p className="eyebrow" style={{ color: '#b9bccd' }}>Basics · start here</p>
        <h1 className="mt-3 text-[32px] md:text-[48px] leading-[1.06] max-w-[18ch]" style={{ color: '#fff' }}>Antibiotics from zero, in four lessons</h1>
        <p className="mt-4 text-[17px] text-[#d6d8e4] max-w-[58ch]">First the organisms, then the drugs that reach them, then how to use them without breeding resistance. Each lesson is tap-and-see, with a quick check at the end.</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a href={`#/basics/${LESSONS.find(l => !(p.lessons[l.id] > 0))?.id ?? 'organisms'}`} className="btn-accent btn-arrow">{done ? 'Continue' : 'Start lesson 1'}</a>
          <div className="min-w-[180px] flex-1 max-w-xs"><div className="abx-meter"><i style={{ width: `${(done / LESSONS.length) * 100}%` }} /></div>
            <p className="mt-1.5 text-sm text-[#d6d8e4]"><span className="font-mono text-white">{done}</span> of {LESSONS.length} lessons done</p></div>
        </div>
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {LESSONS.map(l => { const s = p.lessons[l.id]; return (
          <li key={l.id}><a href={`#/basics/${l.id}`} className="card p-5 md:p-6 abx-lesson h-full group">
            <span className={`abx-num ${s ? 'is-done' : ''}`} aria-hidden>{s ? <Check size={18} /> : l.n}</span>
            <span className="flex-1">
              <span className="block text-[20px] font-medium group-hover:underline underline-offset-4 decoration-line-strong">{l.title}</span>
              <span className="block mt-1 text-[15px] text-muted">{l.sub}</span>
              {s !== undefined && <span className="block mt-2 text-sm text-accent-ink font-medium">{l.id === 'build' ? `${p.regimens} regimens built` : `Best score ${Math.round(s * 100)}%`}</span>}
            </span>
          </a></li>); })}
      </ol>
    </section>
  );
}

/* ───────────── lesson 1: organisms ───────────── */

const needs = (id: OrgId) => SYNDROMES.flatMap(s => s.scenarios.filter(c => c.mustCover.includes(id)).map(c => ({ s, c })));
const coveredBy = (id: OrgId) => DRUGS.filter(d => rating(d, oi(id)) === 2).sort((a, b) => AWARE_ORDER[a.aware] - AWARE_ORDER[b.aware]);

function Organisms() {
  const [sel, setSel] = React.useState<OrgId>('strep');
  const save = useSaveScore('organisms');
  const o = ORGS[oi(sel)], card = ORG_CARDS[sel], fam = FAMILIES.find(f => f.orgs.includes(sel))!;
  const settings = needs(sel), drugs = coveredBy(sel);
  return (
    <section className="flex flex-col gap-8">
      <LessonHead id="organisms">Every empiric choice starts with one question: which organisms could this be? These 13 groups decide almost every choice in this app. Tap one to meet it.</LessonHead>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-start">
        <div className="card p-4 md:p-5"><OrgBoard label="Organism groups: tap one" selected={sel} onPick={setSel} /></div>
        <div className="card p-5 md:p-6 mw-rise lg:sticky lg:top-20" key={sel} aria-live="polite">
          <p className="eyebrow">{fam.name}</p>
          <h2 className="mt-1 text-[26px] leading-tight">{o.name}</h2>
          <p className="mt-1 text-sm text-muted">{o.detail}</p>
          <dl className="mt-4 grid gap-3 text-[15px]">
            <div><dt className="text-sm text-muted">What it is</dt><dd>{card.look}</dd></div>
            <div><dt className="text-sm text-muted">Where it lives</dt><dd>{card.lives}</dd></div>
            <div><dt className="text-sm text-muted">What it causes</dt><dd>{card.causes}</dd></div>
          </dl>
          <p className="mt-4 abx-pearl text-[15px] font-medium">{card.key}</p>
          <p className="mt-5 eyebrow">Usually covered by</p>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-2">{drugs.map(d => <li key={d.id} className="inline-flex items-center gap-1.5 text-[14px]">{d.name}<AwareChip a={d.aware} /></li>)}</ul>
          {settings.length > 0 && <>
            <p className="mt-5 eyebrow">Must be covered in {settings.length} {settings.length === 1 ? 'setting' : 'settings'}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{settings.slice(0, 10).map(({ s, c }) => <a key={`${s.id}/${c.id}`} href={`#/s/${s.id}/${c.id}`} className="chip hover:border-ink">{shortName(s)} · {c.label}</a>)}</div>
          </>}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {FAMILIES.map(f => (
          <div key={f.id} className="abx-fam card p-4" data-fam={f.id}>
            <p className="abx-fam__name">{f.name}</p>
            <p className="text-[15px]">{f.idea}</p>
          </div>
        ))}
      </div>

      <Quiz items={ORG_CHECKS} onDone={save} />
      <NextLesson id="organisms" />
    </section>
  );
}

const shortName = (s: Syndrome) => ({ cap: 'Pneumonia', 'hap-vap': 'HAP/VAP', iai: 'Abdomen', uti: 'UTI', sepsis: 'Sepsis', fever: 'Fever', meningitis: 'Meningitis', ssti: 'Skin', fn: 'Neutropenia', ie: 'Endocarditis' } as Record<string, string>)[s.id] ?? s.name;

/* ───────────── lesson 2: how antibiotics work ───────────── */

function Cell({ on, set }: { on: Target; set: (t: Target) => void }) {
  const part = (t: Target, label: string) => ({
    'data-t': t, role: 'button', tabIndex: 0, 'aria-label': label, 'aria-pressed': on === t,
    className: on === t ? 'is-on' : undefined,
    onClick: () => set(t), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(t); } },
  });
  return (
    <svg viewBox="0 0 360 240" className="abx-cell" aria-label="A bacterial cell: tap a part to see the drugs that act on it">
      <rect x="10" y="20" width="340" height="200" rx="100" fill="#fbf1dd" stroke="#e2a946" strokeWidth="14" {...part('wall', 'Cell wall')} />
      <rect x="30" y="40" width="300" height="160" rx="80" fill="#ffffff" stroke="#3d5bd9" strokeWidth="5" {...part('membrane', 'Membrane')} />
      <g {...part('dna', 'DNA')}>
        <rect x="120" y="85" width="120" height="70" fill="transparent" />
        <path d="M128 120 C 145 90, 160 150, 178 120 S 210 90, 232 120" fill="none" stroke="#c03d2b" strokeWidth="5" strokeLinecap="round" />
        <path d="M128 120 C 145 150, 160 90, 178 120 S 210 150, 232 120" fill="none" stroke="#c03d2b" strokeWidth="3" strokeLinecap="round" opacity=".55" />
      </g>
      <g {...part('protein', 'Ribosomes')}>
        <rect x="74" y="74" width="58" height="100" fill="transparent" />
        {[[96, 90], [114, 106], [92, 124], [112, 144], [98, 160]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="8" fill="#18ab97" /><circle cx={x + 7} cy={y - 5} r="5" fill="#0b7466" /></g>)}
      </g>
      <g {...part('folate', 'Folate synthesis')}>
        <polygon points="270,98 288,108 288,128 270,138 252,128 252,108" fill="#e3f6f3" stroke="#0e7490" strokeWidth="3" />
        <text x="270" y="122" textAnchor="middle" fontSize="11" fill="#0e7490" fontWeight="600">FOL</text>
      </g>
      <text x="180" y="14" textAnchor="middle" fontSize="12" fill="#7a5410" fontWeight="600">Cell wall</text>
      <text x="180" y="186" textAnchor="middle" fontSize="12" fill="#3d5bd9" fontWeight="600">Membrane</text>
      <text x="180" y="78" textAnchor="middle" fontSize="12" fill="#c03d2b" fontWeight="600">DNA</text>
      <text x="106" y="70" textAnchor="middle" fontSize="12" fill="#0b7466" fontWeight="600">Ribosomes</text>
    </svg>
  );
}

const LADDER = ['cefazolin', 'cefuroxime', 'ceftriaxone', 'cefepime', 'ceftaroline'];

function Lens({ id, set }: { id: string; set: (id: string) => void }) {
  const d = drug(id);
  const values = Object.fromEntries(ORGS.map((o, i) => [o.id, rating(d, i)])) as Record<OrgId, Rating>;
  const k = LADDER.indexOf(id);
  return (
    <div className="card p-5 md:p-6 flex flex-col gap-5">
      <div>
        <p className="eyebrow">Spectrum lens</p>
        <h2 className="mt-1 text-[24px]">Pick a drug and watch what it reaches</h2>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Drugs">
        {PALETTE.map(x => <button key={x} type="button" className="abx-toggle abx-pick" aria-pressed={x === id} onClick={() => set(x)}>{drug(x).name}</button>)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface px-4 py-3">
        <div>
          <p className="text-[20px] font-medium flex flex-wrap items-center gap-2">{d.name}<AwareChip a={d.aware} /></p>
          <p className="text-sm text-muted">{d.cls} · acts on the {TARGETS.find(t => t.id === DRUG_TARGET[d.id])?.name.toLowerCase()} · {d.routes.join(', ')}</p>
        </div>
        <p className="text-sm"><span className="font-mono text-[18px] text-ink">{ORGS.filter((_, i) => rating(d, i) === 2).length}</span> <span className="text-muted">of 13 groups usually covered</span></p>
      </div>
      <OrgBoard label={`What ${d.name} covers`} values={values} />
      <p className="abx-pearl text-[15px]">{d.notes[0]}</p>
      <div className="rounded-md border border-line p-4">
        <p className="font-medium">The cephalosporin ladder</p>
        <p className="mt-1 text-sm text-muted">Step through the generations: Gram-negative cover grows, then Pseudomonas, then MRSA (fifth generation).</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {LADDER.map((x, n) => <button key={x} type="button" className="abx-toggle abx-pick" aria-pressed={x === id} onClick={() => set(x)}><span className="font-mono mr-1.5">{n === 4 ? '5th' : ['1st', '2nd', '3rd', '4th'][n]}</span>{drug(x).name}</button>)}
          <button type="button" className="btn-secondary" onClick={() => set(LADDER[(k + 1) % LADDER.length])}>{k < 0 ? 'Start the ladder' : 'Next step'}<ArrowRight size={16} aria-hidden /></button>
        </div>
      </div>
    </div>
  );
}

function Antibiotics() {
  const [t, setT] = React.useState<Target>('wall');
  const [lens, setLens] = React.useState('ceftriaxone');
  const save = useSaveScore('antibiotics');
  const target = TARGETS.find(x => x.id === t)!;
  const members = DRUGS.filter(d => DRUG_TARGET[d.id] === t);
  return (
    <section className="flex flex-col gap-8">
      <LessonHead id="antibiotics">An antibiotic works only if it can reach its target inside the organism. Learn the five targets, and you can predict most of a drug's spectrum and side effects.</LessonHead>

      <div className="card p-5 md:p-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center">
        <div className="flex flex-col items-center gap-3">
          <Cell on={t} set={setT} />
          <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Targets">
            {TARGETS.map(x => <button key={x.id} type="button" className="abx-toggle abx-pick" aria-pressed={x.id === t} onClick={() => setT(x.id)}>{x.name}</button>)}
          </div>
        </div>
        <div className="mw-rise" key={t} aria-live="polite">
          <p className="eyebrow">Target</p>
          <h2 className="mt-1 text-[26px]">{target.name}</h2>
          <p className="mt-2 text-[15px]">{target.idea}</p>
          <p className="mt-4 eyebrow">Drugs that act here</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {members.map(d => <li key={d.id}><button type="button" className="chip hover:border-ink" onClick={() => { setLens(d.id); document.getElementById('lens')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{d.name}</button></li>)}
          </ul>
        </div>
      </div>

      <div id="lens" className="scroll-mt-24"><Lens id={lens} set={setLens} /></div>

      <Quiz items={MECH_CHECKS} onDone={save} />
      <NextLesson id="antibiotics" />
    </section>
  );
}

/* ───────────── lesson 3: stewardship ───────────── */

const shuffle = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// one round: two drugs from each group, so every bin is used
const sortRound = () => shuffle((['Access', 'Watch', 'Reserve'] as Aware[]).flatMap(a => shuffle(DRUGS.filter(d => d.aware === a)).slice(0, 2)));

function AwareSort() {
  const [round, setRound] = React.useState<Drug[]>(sortRound);
  const [ans, setAns] = React.useState<Record<string, Aware>>({});
  const n = Object.keys(ans).length, right = round.filter(d => ans[d.id] === d.aware).length;
  const again = () => { setRound(sortRound()); setAns({}); };
  return (
    <div className="card p-5 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Game</p><h2 className="mt-1 text-[24px]">Sort the drugs into AWaRe groups</h2></div>
        <p className="text-sm text-muted"><span className="font-mono text-ink text-[18px]">{right}</span> / {n} right</p>
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {round.map(d => { const a = ans[d.id]; return (
          <li key={d.id} className={`abx-sort ${a ? (a === d.aware ? 'is-right' : 'is-wrong') : ''}`}>
            <p className="font-medium">{d.name}<span className="block text-[13px] font-normal text-muted">{d.cls}</span></p>
            {a ? <p className="text-[13px] flex items-center gap-1.5">{a === d.aware ? 'Right:' : 'It is'}<AwareChip a={d.aware} /></p>
              : <div className="grid grid-cols-3 gap-1.5">{(['Access', 'Watch', 'Reserve'] as Aware[]).map(g => <button key={g} type="button" className={`abx-bin abx-bin--${g.toLowerCase()}`} onClick={() => setAns(x => ({ ...x, [d.id]: g }))}>{g}</button>)}</div>}
          </li>); })}
      </ul>
      {n === round.length && <div className="mt-4 flex flex-wrap items-center gap-3 mw-rise"><p className="font-medium">{right === n ? 'All six right.' : `${right} of ${n}. The colours stick with practice.`}</p><button type="button" className="btn-secondary" onClick={again}><Shuffle size={16} aria-hidden />New drugs</button></div>}
    </div>
  );
}

function Stewardship() {
  const save = useSaveScore('stewardship');
  return (
    <section className="flex flex-col gap-8">
      <LessonHead id="stewardship">Every antibiotic dose selects bacteria that survive it, in the patient and on the ward. Stewardship is using the right drug, at the right dose, for the shortest time that works, so the drugs keep working.</LessonHead>

      <div className="grid gap-3 md:grid-cols-3">
        {(['Access', 'Watch', 'Reserve'] as Aware[]).map(a => (
          <div key={a} className="card p-5">
            <AwareChip a={a} />
            <p className="mt-3 text-[15px]">{AWARE_INFO[a]}</p>
            <p className="mt-3 text-sm text-muted">{DRUGS.filter(d => d.aware === a).length} of the app's {DRUGS.length} antibiotics</p>
          </div>
        ))}
      </div>
      <p className="text-[15px] text-muted max-w-[70ch] -mt-4">The WHO sorts antibiotics into Access, Watch and Reserve (AWaRe, 2023). The UN's 2024 declaration on antimicrobial resistance set a target: at least 70% of the antibiotics people take should come from the Access group by 2030.</p>

      <AwareSort />

      <div>
        <h2 className="text-[24px]">Six habits, from the first dose to the last</h2>
        <ol className="abx-steps mt-4">
          {HABITS.map(h => <li key={h.title}><p className="font-medium">{h.title}</p><p className="mt-1 text-[15px] text-muted">{h.text}</p></li>)}
        </ol>
      </div>

      <Quiz title="The culture is back" items={DRILLS.map(d => ({ q: d.question, story: d.story, options: d.options, answer: d.answer, why: d.why }))} onDone={save} />
      <NextLesson id="stewardship" />
    </section>
  );
}

/* ───────────── lesson 4: build a regimen ───────────── */

const BROAD: OrgId[] = ['mrsa', 'vre', 'esbl', 'cre', 'psa', 'acb'];
// settings whose first-line regimen covers every must-cover group, so the game has a fair target
const GAMES = SYNDROMES.flatMap(s => s.scenarios.filter(c => c.mustCover.length && c.first[0].abx.length && c.first[0].abx.every(a => PALETTE.includes(a)) && c.mustCover.every(id => best(c.first[0].abx, id) > 0)).map(c => ({ s, c })));
const pickGame = (not?: string) => { const xs = GAMES.filter(g => `${g.s.id}/${g.c.id}` !== not); return xs[Math.floor(Math.random() * xs.length)]; };

function verdict(c: Scenario, mine: string[]) {
  const guide = c.first[0].abx;
  const need = (id: OrgId) => Math.max(1, best(guide, id));
  const misses = c.mustCover.filter(id => best(mine, id) < need(id));
  const extra = BROAD.filter(id => !c.mustCover.includes(id) && best(mine, id) === 2 && best(guide, id) < 2);
  const reserve = mine.filter(id => drug(id).aware === 'Reserve' && !guide.some(g => drug(g).aware === 'Reserve'));
  const tooMany = mine.length > guide.length;
  const stars = misses.length ? 0 : 1 + (extra.length || reserve.length ? 0 : 1) + (tooMany ? 0 : 1);
  return { misses, extra, reserve, tooMany, stars };
}

function Build() {
  const { update } = useAbx();
  const [g, setG] = React.useState(() => pickGame());
  const [mine, setMine] = React.useState<string[]>([]);
  const [checked, setChecked] = React.useState(false);
  const { s, c } = g;
  const values = Object.fromEntries(ORGS.map(o => [o.id, best(mine, o.id)])) as Record<OrgId, Rating>;
  const v = verdict(c, mine);
  const toggle = (id: string) => { setChecked(false); setMine(m => m.includes(id) ? m.filter(x => x !== id) : m.length < 3 ? [...m, id] : m); };
  const check = () => {
    setChecked(true);
    if (!v.misses.length) update(x => ({ ...x, regimens: x.regimens + 1, lessons: { ...x.lessons, build: Math.max(v.stars / 3, x.lessons.build ?? 0) } }));
  };
  const another = () => { setG(pickGame(`${s.id}/${c.id}`)); setMine([]); setChecked(false); };
  return (
    <section className="flex flex-col gap-8">
      <LessonHead id="build">A real setting from the app. Cover every organism with a dashed ring, using as few drugs, and as narrow ones, as you can. Up to three drugs.</LessonHead>

      <div className="card p-5 md:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{s.name}</p>
            <h2 className="mt-1 text-[24px] leading-snug">{c.title}</h2>
            <p className="mt-1.5 text-[15px] text-muted max-w-[70ch]">{c.who}</p>
          </div>
          <button type="button" className="btn-secondary" onClick={another}><Shuffle size={16} aria-hidden />Another setting</button>
        </div>
        <OrgBoard label="Organisms for this setting; ringed ones must be covered" values={mine.length ? values : undefined} must={c.mustCover} gaps={checked ? v.misses : []} />
        <div>
          <p className="eyebrow">Your regimen ({mine.length}/3)</p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Choose drugs">
            {PALETTE.map(id => <button key={id} type="button" className="abx-toggle abx-pick" aria-pressed={mine.includes(id)} disabled={!mine.includes(id) && mine.length >= 3} onClick={() => toggle(id)}>{drug(id).name}</button>)}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-primary" disabled={!mine.length} onClick={check}>Check my regimen</button>
          {mine.length > 0 && <button type="button" className="btn-secondary" onClick={() => { setMine([]); setChecked(false); }}><RotateCcw size={16} aria-hidden />Clear</button>}
        </div>

        {checked && (
          <div className="abx-answer p-4 md:p-5 mw-rise" aria-live="polite">
            <div className="flex flex-wrap items-center gap-3">
              <span className="abx-stars" aria-label={`${v.stars} of 3 stars`}>{[0, 1, 2].map(k => <Star key={k} className={`abx-star ${k < v.stars ? 'is-on' : ''}`} style={{ animationDelay: `${k * 120}ms` }} fill="currentColor" aria-hidden />)}</span>
              <p className="text-[18px] font-medium">{v.misses.length ? 'Not covered yet' : v.stars === 3 ? 'Covered, and as narrow as the guideline' : 'Covered'}</p>
            </div>
            <ul className="mt-3 flex flex-col gap-1.5 text-[15px]">
              {v.misses.length > 0 && <li>Misses {v.misses.map(id => ORGS[oi(id)].name).join(', ')}.</li>}
              {v.extra.length > 0 && <li>Broader than needed: it also covers {v.extra.map(id => ORGS[oi(id)].name).join(', ')}, which this setting does not call for.</li>}
              {v.reserve.length > 0 && <li>Uses a Reserve drug ({v.reserve.map(id => drug(id).name).join(', ')}) where the guideline does not.</li>}
              {v.tooMany && !v.misses.length && <li>More drugs than the guideline uses ({c.first[0].abx.length}).</li>}
            </ul>
            <div className="mt-4 abx-reg">
              <p className="text-sm text-muted">The guideline starts with</p>
              <p className="text-[15px] font-medium">{c.first[0].text}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className="btn-primary btn-arrow" onClick={another}>Next setting</button>
              <a className="btn-secondary" href={`#/s/${s.id}/${c.id}`}>Study this setting</a>
            </div>
          </div>
        )}
      </div>
      <NextLesson id="build" />
    </section>
  );
}

export default function Basics({ lesson }: { lesson?: string }) {
  if (lesson === 'organisms') return <Organisms />;
  if (lesson === 'antibiotics') return <Antibiotics />;
  if (lesson === 'stewardship') return <Stewardship />;
  if (lesson === 'build') return <Build />;
  return <Path />;
}
