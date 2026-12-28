'use client';
/* The interactive drawings inside the hypertension lessons. Each one is something to touch, not only to look at. */
import { useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { FIGS } from '@/lib/htn';
import { cx } from '../ui';

const SKIN = '#c08a66';
const spring = { type: 'spring', stiffness: 120, damping: 16 } as const;

/** The patient in the chair. Each fault in `fixed` corrects one part of the drawing. */
function SeatedPatient({ fixed, reading }: { fixed: string[]; reading: string }) {
  const still = useReducedMotion();
  const t = still ? { duration: 0 } : spring;
  const ok = (x: string) => fixed.includes(x);
  const up = ok('back');
  const arm = up ? 'M112 104 L150 142 L214 138' : 'M140 108 L164 142 L214 138';
  const upper = up ? 'M112 104 L147 139' : 'M140 108 L161 139';
  const cuff = up ? 'M122 114 L137 129' : 'M147 118 L155 130';
  return (
    <svg viewBox="0 0 340 250" className="w-full" role="img" aria-label={`A man having his blood pressure taken. ${['talk', 'back', 'legs', 'cuff'].filter((x) => !ok(x)).length} things still wrong.`}>
      <line x1="20" x2="325" y1="236" y2="236" stroke="#3a3e45" strokeWidth="2" />
      {/* chair */}
      <g stroke="#8a8578" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M84 70 L90 170 L160 170" /><path d="M92 172 L88 234" /><path d="M156 172 L160 234" />
      </g>
      {/* far leg */}
      <path d="M116 162 L178 162 L178 226 L196 226" stroke="#4b5260" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* near leg */}
      <motion.path initial={false} animate={{ d: ok('legs') ? 'M114 160 L166 160 L166 226 L184 226' : 'M114 160 L176 146 L208 186 L222 176' }} transition={t} stroke="#626b7c" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* body and head */}
      <motion.path initial={false} animate={{ d: up ? 'M112 156 Q108 128 108 104' : 'M114 156 Q122 124 136 108' }} transition={t} stroke="#5b47d6" strokeWidth="36" strokeLinecap="round" fill="none" />
      <motion.g initial={false} animate={{ x: up ? 0 : 32, y: up ? 0 : 8 }} transition={t}>
        <path d="M110 78 L110 66" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
        <circle cx="113" cy="50" r="19" fill={SKIN} />
        <path d="M94 52 Q91 27 114 28 Q131 29 132 43 Q116 38 106 44 Q104 54 98 60 Z" fill="#23252a" />
        <circle cx="123" cy="50" r="1.9" fill="#23252a" />
        {!ok('talk') ? <ellipse cx="124" cy="60" rx="4" ry="3" fill="#5a2f22" /> : <path d="M119 60 L127 59.5" stroke="#5a2f22" strokeWidth="2" strokeLinecap="round" />}
      </motion.g>
      {/* table and machine */}
      <path d="M192 152 L318 152 M304 154 L304 234" stroke="#8a8578" strokeWidth="6" strokeLinecap="round" />
      <motion.path initial={false} animate={{ d: up ? 'M131 124 Q196 176 246 134' : 'M152 126 Q200 178 246 134' }} transition={t} stroke="#0c0d0e" strokeWidth="3" fill="none" />
      <rect x="238" y="100" width="72" height="49" rx="7" fill="#ece8de" />
      <rect x="244" y="106" width="60" height="27" rx="3" fill="#1d2b22" />
      <text x="274" y="123.5" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600" fill="#9ff0bd">{reading}</text>
      <circle cx="274" cy="141" r="3.6" fill="#5b47d6" />
      {/* arm: forearm bare, sleeve over the upper arm until the cuff is fixed */}
      <motion.path initial={false} animate={{ d: arm }} transition={t} stroke={SKIN} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <motion.path initial={false} animate={{ d: upper, opacity: ok('cuff') ? 0 : 1 }} transition={t} stroke="#7665e6" strokeWidth="17" strokeLinecap="round" fill="none" />
      <motion.path initial={false} animate={{ d: cuff }} transition={t} stroke="#15171a" strokeWidth="24" fill="none" />
      <motion.path initial={false} animate={{ d: cuff }} transition={t} stroke="#3c414a" strokeWidth="18" fill="none" />
      <motion.g initial={false} animate={{ opacity: ok('talk') ? 0 : 1, scale: ok('talk') ? 0.6 : 1 }} transition={t} style={{ transformOrigin: '178px 50px' }}>
        <path d="M184 18 H262 Q272 18 272 28 V48 Q272 58 262 58 H196 L178 68 L184 52 Q176 48 176 40 V28 Q176 18 184 18 Z" fill="#ece8de" />
        <text x="224" y="43" textAnchor="middle" fontSize="13" fontFamily="var(--font-sans)" fontWeight="600" fill="#16181b">…and my son</text>
      </motion.g>
    </svg>
  );
}

const span = (v: number, lo: number, hi: number, h: number) => h - ((v - lo) / (hi - lo)) * h;

/** Seven days of home readings; day 1 is struck out and the rest averaged. */
function HomeWeek({ days }: { days: [number, number][] }) {
  const still = useReducedMotion();
  const kept = days.slice(1);
  const mean = (i: 0 | 1) => Math.round(kept.reduce((t, d) => t + d[i], 0) / kept.length);
  const avg = { sys: mean(0), dia: mean(1) };
  const y = (v: number) => 14 + span(v, 80, 165, 150);
  return (
    <figure className="rounded-[14px] border border-bench-rule bg-bench-raised p-4">
      <figcaption className="text-[0.9375rem] text-bench-muted">Average of days 2–7: <b className="text-bench-ink">{avg.sys}/{avg.dia}</b>. High, so this is hypertension.</figcaption>
      <svg viewBox="0 0 340 200" className="mt-2 w-full" role="img" aria-label={`Day 1 ${days[0].join('/')}, dropped. Days 2 to 7 average ${avg.sys}/${avg.dia}.`}>
        {[135, 85].map((v) => <g key={v}><line x1="30" x2="334" y1={y(v)} y2={y(v)} stroke="#a9a59b" strokeDasharray="3 4" /><text x="0" y={y(v) + 4} fontSize="12" fill="#a9a59b" fontFamily="var(--font-mono)">{v}</text></g>)}
        {days.map(([s, d], i) => {
          const x = 56 + i * 43;
          return (
            <g key={i} opacity={i ? 1 : 0.4}>
              <motion.line initial={still ? false : { y1: y(d), y2: y(d) }} animate={{ y1: y(d), y2: y(s) }} transition={{ delay: still ? 0 : i * 0.09, duration: still ? 0 : 0.5 }} x1={x} x2={x} stroke={i ? '#a796ff' : '#a9a59b'} strokeWidth="13" strokeLinecap="round" />
              <text x={x} y={y(s) - 11} textAnchor="middle" fontSize="11.5" fill="#ece8de" fontFamily="var(--font-mono)">{s}</text>
              <text x={x} y="196" textAnchor="middle" fontSize="12" fill="#a9a59b">{i ? `Day ${i + 1}` : 'Dropped'}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

const Box = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('rounded-[18px] border border-bench-rule bg-bench-raised p-4 sm:p-5', className)}>{children}</div>;

/** A row of choices that change the drawing above it. */
function Tabs<T extends string>({ options, value, onPick, label }: { options: { id: T; label: string }[]; value: T; onPick: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="mt-4 flex flex-wrap gap-2">
      {options.map((o) => <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onPick(o.id)} className={cx('min-h-11 flex-1 whitespace-nowrap rounded-xl border px-3', value === o.id ? 'border-agar bg-agar font-semibold text-ink' : 'border-bench-rule bg-bench text-bench-ink hover:border-agar')}>{o.label}</button>)}
    </div>
  );
}

const RISK = [{ bp: '115/75', x: 1 }, { bp: '135/85', x: 2 }, { bp: '155/95', x: 4 }, { bp: '175/105', x: 8 }];
function Risk() {
  const [i, setI] = useState(0);
  return (
    <Box>
      <div className="flex h-44 items-end gap-3" aria-hidden>
        {RISK.map((r, k) => (
          <div key={r.bp} className="flex h-full flex-1 flex-col items-center justify-end">
            <span className={cx('font-mono text-lg', k === i ? 'text-bench-ink' : 'text-bench-muted')}>{k <= i ? `${r.x}×` : ''}</span>
            <motion.div initial={false} animate={{ height: k <= i ? `${r.x * 9.5}%` : '3%' }} transition={spring} className={cx('w-full rounded-t-lg', k === i ? 'bg-[#ff8f97]' : 'bg-bench-rule')} />
          </div>
        ))}
      </div>
      <input type="range" min={0} max={3} value={i} onChange={(e) => setI(+e.target.value)} aria-label="Blood pressure" aria-valuetext={`${RISK[i].bp}: ${RISK[i].x} times the risk`} className="mt-3 h-11 w-full accent-[#a796ff]" />
      <p className="text-center"><b className="font-mono text-2xl">{RISK[i].bp}</b><span className="ml-3 text-bench-muted">{i ? `${RISK[i].x} times the risk` : 'Starting point'}</span></p>
    </Box>
  );
}

const FAULTS = [
  { id: 'talk', label: 'He is talking', add: 'Adds 7–10', drop: 6 }, { id: 'back', label: 'Back not supported', add: 'Adds 6–10', drop: 6 },
  { id: 'legs', label: 'Legs crossed', add: 'Adds 2–8', drop: 4 }, { id: 'cuff', label: 'Cuff over the shirt', add: 'Adds 5–50', drop: 6 },
];
function Seat() {
  const [fixed, setFixed] = useState<string[]>([]);
  const n = FAULTS.filter((f) => fixed.includes(f.id)).reduce((t, f) => t + f.drop, 0);
  return (
    <Box>
      <div className="mx-auto max-w-sm"><SeatedPatient fixed={fixed} reading={`${178 - n}/${106 - Math.round(n * 0.45)}`} /></div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {FAULTS.map((f) => {
          const on = fixed.includes(f.id);
          return <button key={f.id} type="button" aria-pressed={on} onClick={() => setFixed(on ? fixed.filter((x) => x !== f.id) : [...fixed, f.id])} className={cx('min-h-14 rounded-xl border px-3 py-2 text-left leading-tight', on ? 'border-[#7fd6a3] bg-[#7fd6a3]/10' : 'border-bench-rule bg-bench hover:border-agar')}>{f.label}<span className="block text-[0.9375rem] text-bench-muted">{on ? `${f.add} mmHg` : 'Tap to fix'}</span></button>;
        })}
      </div>
      {fixed.length === 4 && <p className="mt-3 text-[#7fd6a3]">Now you can believe it: 156/96. Still high, but no longer 178.</p>}
    </Box>
  );
}

const GRADES = [
  { who: 'ICMR 2026', at: (s: number) => (s < 120 ? 'Normal' : s < 140 ? 'Elevated' : s < 160 ? 'Grade 1' : s < 180 ? 'Grade 2' : 'Grade 3'), from: 140 },
  { who: 'ESC 2024', at: (s: number) => (s < 120 ? 'Not elevated' : s < 140 ? 'Elevated' : 'Hypertension'), from: 140 },
  { who: 'AHA/ACC 2025', at: (s: number) => (s < 120 ? 'Normal' : s < 130 ? 'Elevated' : s < 140 ? 'Stage 1' : 'Stage 2'), from: 130 },
];
function Grade() {
  const [s, setS] = useState(134);
  return (
    <Box>
      <p className="text-center font-mono text-5xl">{s}</p>
      <input type="range" min={105} max={195} value={s} onChange={(e) => setS(+e.target.value)} aria-label="Systolic BP" className="mt-2 h-11 w-full accent-[#a796ff]" />
      <ul className="mt-1 divide-y divide-bench-rule">
        {GRADES.map((g) => <li key={g.who} className="flex items-center justify-between py-3"><span>{g.who}</span><b className={cx('font-semibold', s >= g.from ? 'text-[#ff8f97]' : s >= 120 ? 'text-[#f0c265]' : 'text-[#7fd6a3]')}>{g.at(s)}</b></li>)}
      </ul>
      <p className="mt-2 text-[0.9375rem] text-bench-muted">The diastolic counts too: use whichever puts the patient in the higher group.</p>
    </Box>
  );
}

const LIFE = [{ n: 'Fruit, vegetables, low-fat dairy', lo: 8, hi: 14 }, { n: '30 minutes of walking, most days', lo: 4, hi: 9 }, { n: 'Less salt', lo: 2, hi: 8 }, { n: 'Less alcohol', lo: 2, hi: 4 }];
function Life() {
  return (
    <Box className="space-y-4">
      {LIFE.map((l, i) => (
        <div key={l.n}>
          <p className="flex justify-between gap-3"><span>{l.n}</span><b className="shrink-0 font-mono">{l.lo}–{l.hi}</b></p>
          <div className="mt-1.5 h-3 rounded-full bg-bench"><motion.div initial={{ width: 0 }} animate={{ width: `${((l.hi - l.lo) / 14) * 100}%` }} transition={{ ...spring, delay: i * 0.08 }} style={{ marginLeft: `${(l.lo / 14) * 100}%` }} className="h-3 rounded-full bg-[#7fd6a3]" /></div>
        </div>
      ))}
      <p className="text-[0.9375rem] text-bench-muted">mmHg. ICMR sets salt at under 5 g a day.</p>
    </Box>
  );
}

function Power() {
  const [v, setV] = useState<'none' | 'double' | 'add'>('none');
  const w = { none: 0, double: 12, add: 60 }[v];
  return (
    <Box>
      <div className="flex h-14 overflow-hidden rounded-xl bg-bench">
        <div className="grid w-[40%] shrink-0 place-items-center bg-agar-deep text-white">One drug</div>
        <motion.div initial={false} animate={{ width: `${w}%` }} transition={spring} className={v === 'add' ? 'bg-[#7fd6a3]' : 'bg-[#f0c265]'} />
      </div>
      <p className="mt-3 min-h-14">{v === 'none' ? 'This is the fall you get from one drug.' : v === 'double' ? 'Doubling the dose buys a little more, and more side effects.' : 'A second class buys about 5 times more than doubling did.'}</p>
      <Tabs label="What to do next" value={v} onPick={setV} options={[{ id: 'double', label: 'Double the dose' }, { id: 'add', label: 'Add a class' }]} />
      <p className="mt-3 text-[0.9375rem] text-bench-muted">Wald and colleagues, 2009. Bars show the comparison, not exact mmHg.</p>
    </Box>
  );
}

const STEPS = [
  { t: 'A + C, low dose', d: 'Telmisartan 40 + amlodipine 5, one pill. One drug alone if low risk, frail or 80+.' }, { t: 'Same pair, full dose', d: 'Telmisartan 80 + amlodipine 10.' },
  { t: 'A + C + D', d: 'Add chlorthalidone 12.5 or indapamide SR 1.5.' }, { t: 'Is it truly resistant?', d: 'Missed tablets, home BP, painkillers, salt, aldosterone.' }, { t: 'Add spironolactone', d: '12.5–25 mg, if potassium is below 4.5 and eGFR above 45.' },
];
function Ladder() {
  const [i, setI] = useState(0);
  return (
    <Box>
      <ol className="flex flex-col-reverse gap-2">
        {STEPS.map((s, k) => (
          <li key={s.t} style={{ marginLeft: `${k * 5}%` }}>
            <button type="button" aria-expanded={k === i} onClick={() => setI(k)} className={cx('min-h-12 w-full rounded-xl border px-4 py-2.5 text-left', k === i ? 'border-agar bg-agar text-ink' : k < i ? 'border-agar/60 bg-agar/10' : 'border-bench-rule bg-bench hover:border-agar')}>
              <b className="font-semibold">{k + 1}. {s.t}</b>{k === i && <span className="block leading-snug">{s.d}</span>}
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[0.9375rem] text-bench-muted">Start at the bottom. A beta-blocker joins at any step, for a heart reason. IGH-V adds the third drug before full doses.</p>
    </Box>
  );
}

const Node = ({ on, bad, children }: { on: boolean; bad?: boolean; children: ReactNode }) => <motion.div initial={false} animate={{ opacity: on ? 1 : 0.35, scale: on ? 1 : 0.97 }} transition={spring} className={cx('rounded-xl border px-3 py-2.5 text-center leading-tight', bad ? 'border-[#ff8f97] bg-[#ff8f97]/10' : on ? 'border-agar bg-agar/10' : 'border-bench-rule')}>{children}</motion.div>;
const Arrow = ({ label, cut }: { label: string; cut: boolean }) => <p className={cx('py-1.5 text-center text-[0.9375rem]', cut ? 'font-semibold text-[#ff8f97]' : 'text-bench-muted')}>{cut ? `✕ ${label} blocked` : `↓ ${label}`}</p>;
function Raas() {
  const [v, setV] = useState<'none' | 'ace' | 'arb'>('none');
  return (
    <Box>
      <div className="grid grid-cols-[3fr_2fr] gap-4">
        <div>
          <Node on>Angiotensin I</Node>
          <Arrow label="ACE" cut={v === 'ace'} />
          <Node on={v !== 'ace'}>Angiotensin II</Node>
          <Arrow label="AT1 receptor" cut={v === 'arb'} />
          <Node on={v === 'none'}>Tight arteries, salt kept, BP up</Node>
        </div>
        <div className="flex flex-col justify-center">
          <Node on={v === 'ace'} bad={v === 'ace'}>Bradykinin {v === 'ace' ? 'builds up' : 'cleared by ACE'}</Node>
          <p className="py-1.5 text-center text-bench-muted">↓</p>
          <Node on={v === 'ace'} bad={v === 'ace'}>{v === 'ace' ? 'Dry cough, rarely angioedema' : 'No cough'}</Node>
        </div>
      </div>
      <Tabs label="Drug" value={v} onPick={setV} options={[{ id: 'none', label: 'No drug' }, { id: 'ace', label: 'Ramipril' }, { id: 'arb', label: 'Telmisartan' }]} />
    </Box>
  );
}

/** A tube whose width shows how open the vessel is. */
const Tube = ({ x, w, open, color }: { x: number; w: number; open: number; color: string }) => <motion.rect initial={false} animate={{ height: open, y: 80 - open / 2 }} transition={spring} x={x} width={w} rx="4" fill={color} />;

function Ankle() {
  const [v, setV] = useState<'amlo' | 'arb' | 'diur'>('amlo');
  const leak = { amlo: 5, arb: 1, diur: 4 }[v];
  return (
    <Box>
      <svg viewBox="0 0 340 175" className="w-full" role="img" aria-label={`Artery side open, vein side ${v === 'arb' ? 'open' : 'tight'}, ${leak > 2 ? 'much' : 'little'} fluid leaking.`}>
        <Tube x={0} w={112} open={44} color="#ff8f97" /><Tube x={108} w={124} open={v === 'arb' ? 42 : 64} color="#a796ff" /><Tube x={228} w={112} open={v === 'arb' ? 44 : 16} color="#6fa8dc" />
        {[0, 1, 2, 3, 4].map((i) => <motion.circle key={i} initial={false} animate={{ opacity: i < leak ? 1 : 0, cy: i < leak ? 132 + (i % 2) * 14 : 108 }} transition={spring} cx={126 + i * 22} r="6" fill="#ece8de" />)}
        <g fontSize="14" fill="#a9a59b" textAnchor="middle"><text x="54" y="30">Artery side</text><text x="286" y="30">Vein side</text><text x="170" y="30">Capillary</text><text x="170" y="172">{leak > 2 ? 'Fluid leaks out' : 'Little leak'}</text></g>
      </svg>
      <p className="mt-2 min-h-12">{v === 'amlo' ? 'Blood rushes in, but the way out stays tight.' : v === 'arb' ? 'The ARB opens the way out. Pressure and swelling fall.' : 'A diuretic barely helps: the pressure inside has not changed.'}</p>
      <Tabs label="Treatment" value={v} onPick={setV} options={[{ id: 'amlo', label: 'Amlodipine' }, { id: 'arb', label: '+ ARB' }, { id: 'diur', label: '+ diuretic' }]} />
    </Box>
  );
}

function Glom() {
  const [v, setV] = useState<'amlo' | 'cil' | 'arb'>('amlo');
  const high = v === 'amlo';
  return (
    <Box>
      <svg viewBox="0 0 340 170" className="w-full" role="img" aria-label={high ? 'Way in open, way out tight: pressure in the glomerulus stays high.' : 'Way out open: pressure in the glomerulus falls.'}>
        <Tube x={0} w={118} open={v === 'arb' ? 26 : 44} color="#ff8f97" /><Tube x={222} w={118} open={high ? 14 : 40} color="#6fa8dc" />
        <motion.circle initial={false} animate={{ r: high ? 62 : 50 }} transition={spring} cx="170" cy="80" fill={high ? '#ff8f97' : '#7fd6a3'} fillOpacity="0.2" stroke={high ? '#ff8f97' : '#7fd6a3'} strokeWidth="3" />
        <g textAnchor="middle" fontSize="14" fill="#a9a59b"><text x="50" y="30">Way in</text><text x="290" y="30">Way out</text><text x="170" y="77" fill="#ece8de">Pressure</text><text x="170" y="96" fill="#ece8de" fontWeight="700">{high ? 'high' : 'lower'}</text><text x="170" y="164">{high ? 'Albumin can still leak' : 'Less albumin leaks'}</text></g>
      </svg>
      <p className="mt-2 min-h-12">{v === 'amlo' ? 'Amlodipine opens only the way in. That is why it needs an ARB in albuminuria.' : v === 'cil' ? 'Cilnidipine also calms the nerves that tighten the way out.' : 'An ARB or ACE inhibitor opens the way out. It comes first when albumin leaks.'}</p>
      <Tabs label="Drug" value={v} onPick={setV} options={[{ id: 'amlo', label: 'Amlodipine' }, { id: 'cil', label: 'Cilnidipine' }, { id: 'arb', label: 'ARB' }]} />
    </Box>
  );
}

const HALF = [{ n: 'Hydrochlorothiazide', h: '6–15', v: 15 }, { n: 'Indapamide SR', h: 'about 18', v: 18 }, { n: 'Chlorthalidone', h: '40–60', v: 60 }];
function Half() {
  return (
    <Box>
      <div className="relative space-y-4 pb-7">
        {HALF.map((d, i) => (
          <div key={d.n}>
            <p className="flex justify-between"><span>{d.n}</span><b className="font-mono">{d.h} h</b></p>
            <div className="relative mt-1.5 h-4 rounded-full bg-bench"><span className="absolute -inset-y-1 left-[40%] z-10 w-0.5 bg-bench-ink" /><motion.div initial={{ width: 0 }} animate={{ width: `${(d.v / 60) * 100}%` }} transition={{ ...spring, delay: i * 0.1 }} className={cx('h-4 rounded-full', i === 2 ? 'bg-agar' : i ? 'bg-agar/60' : 'bg-[#f0c265]')} /></div>
          </div>
        ))}
        <p className="absolute bottom-0 left-[40%] -translate-x-1/2 whitespace-nowrap text-[0.9375rem] text-bench-muted">▲ 24 hours</p>
      </div>
      <p>A longer half-life covers the night and the early morning, when BP surges.</p>
    </Box>
  );
}

function Speed() {
  const [v, setV] = useState<'emergency' | 'urgency'>('emergency');
  const em = v === 'emergency';
  return (
    <Box>
      <svg viewBox="0 0 340 170" className="w-full" role="img" aria-label={em ? 'BP falls by at most a quarter in the first hour, then slowly.' : 'BP falls slowly over 24 to 48 hours.'}>
        <path d="M30 10 V140 H335" stroke="#3a3e45" strokeWidth="2" fill="none" />
        <motion.path key={v} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} d={em ? 'M32 24 C50 60 60 66 80 68 C160 74 220 92 330 100' : 'M32 24 C120 34 220 74 330 100'} stroke={em ? '#ff8f97' : '#7fd6a3'} strokeWidth="5" strokeLinecap="round" fill="none" />
        <g fontSize="14" fill="#a9a59b"><text x="36" y="160">Now</text><text x={em ? 84 : 170} y="160">{em ? '1 h' : '24 h'}</text><text x="334" y="160" textAnchor="end">{em ? 'Next day' : '48 h'}</text></g>
      </svg>
      <p className="mt-2 min-h-20">{em ? 'Organ damage. ICU and an IV drug. Lower the mean pressure by no more than 25% in the first hour.' : 'No organ damage. Tablets only: restart or step up the usual ones. Bring it down over 24–48 hours and see again within a week.'}</p>
      <Tabs label="Type" value={v} onPick={setV} options={[{ id: 'emergency', label: 'Emergency' }, { id: 'urgency', label: 'Urgency' }]} />
    </Box>
  );
}

const WEEK: [number, number][] = [[158, 98], [150, 93], [147, 92], [149, 91], [146, 92], [149, 93], [147, 91]];
const ALL: Record<(typeof FIGS)[number], () => ReactNode> = {
  risk: Risk, seat: Seat, grade: Grade, home: () => <HomeWeek days={WEEK} />, life: Life, power: Power, ladder: Ladder, raas: Raas, ankle: Ankle, glom: Glom, half: Half, speed: Speed,
};
export function Figure({ id }: { id: (typeof FIGS)[number] }) {
  const F = ALL[id];
  return <F />;
}
