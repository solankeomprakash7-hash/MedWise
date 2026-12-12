'use client';
/* Mechanism Theatre: act 1, the drug class hits its target; act 2, the bug's counter-move.
   Animated SVG (drug particles in gold); a still picture under "reduce motion". */
import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Play } from 'lucide-react';
import type { MechanismAct } from '@/lib/schema';
import { Button, cx } from '../ui';

type Counter = MechanismAct['counters'][number];
const TARGET: Record<MechanismAct['target'], { x: number; y: number; label: string }> = {
  cell_wall: { x: 72, y: 100, label: 'Cell wall (PBPs)' },
  cell_membrane: { x: 74, y: 70, label: 'Outer membrane' },
  ribosome_30s: { x: 150, y: 128, label: '30S ribosome' },
  ribosome_50s: { x: 150, y: 116, label: '50S ribosome' },
  dna: { x: 196, y: 96, label: 'DNA gyrase' },
  rna: { x: 214, y: 118, label: 'RNA polymerase' },
  folate: { x: 150, y: 74, label: 'Folate enzymes' },
  other: { x: 160, y: 100, label: 'Target' },
};
const GOLD = '#b98a2e', INK = '#1c1a17', RED = '#a8221b', GREEN = '#2f6b45';
const PARTICLES = [0, 1, 2, 3, 4, 5];

function Stage({ act, counter, run }: { act: MechanismAct; counter: Counter | null; run: number }) {
  const reduce = useReducedMotion();
  const t = TARGET[act.target];
  const kind = counter?.kind;
  const ease = [0.22, 1, 0.36, 1] as const;
  // Where each particle ends up, by counter-move
  const end = (i: number) => {
    const spread = (i - 2.5) * 5;
    if (!kind) return { x: t.x + spread * 0.6, y: t.y + spread * 0.4, opacity: 1, scale: 1 };
    if (kind === 'enzyme') return { x: 58, y: 108 + spread * 0.3, opacity: 0, scale: 0.2 };
    if (kind === 'porin') return { x: 34, y: 100 + spread * 2.4, opacity: 0.35, scale: 1 };
    if (kind === 'efflux') return { x: 312, y: 100 + spread * 2, opacity: 0.8, scale: 1 };
    if (kind === 'wall') return { x: 54 + (i % 2) * 6, y: 82 + i * 7, opacity: 1, scale: 0.9 };
    if (kind === 'target') return { x: t.x - 22 + spread * 0.4, y: t.y - 26 + spread, opacity: 0.6, scale: 1 };
    return { x: t.x + spread * 0.6, y: t.y + spread * 0.4, opacity: 1, scale: 1 }; // bypass: the drug still binds
  };
  const dies = !kind;
  const targetChanged = kind === 'target';
  return (
    <svg viewBox="0 0 320 200" className="w-full" role="img"
      aria-label={kind ? `${counter!.name}: the bacterium escapes ${act.name}` : `${act.name} reach the ${t.label.toLowerCase()} and the bacterium dies`}>
      <rect width="320" height="200" fill="#fbf8f2" />
      {/* the bacterium */}
      <motion.g key={`cell-${run}`} initial={{ opacity: 1 }} animate={{ opacity: dies && !reduce ? [1, 1, 0.35] : 1 }} transition={{ duration: 2.6, times: [0, 0.75, 1] }}>
        <ellipse cx="160" cy="100" rx="128" ry="72" fill="#f3ead6" stroke={INK} strokeWidth="2" />
        <motion.ellipse cx="160" cy="100" rx="120" ry="64" fill="none" stroke={INK} strokeOpacity="0.5"
          animate={{ strokeWidth: kind === 'wall' ? 9 : 2.2 }} transition={{ duration: reduce ? 0 : 0.8 }} />
        <path d="M176 84 q10 -14 22 0 t22 0 t20 4" fill="none" stroke={INK} strokeOpacity="0.4" strokeWidth="1.6" />
        <circle cx="140" cy="122" r="6" fill={INK} fillOpacity="0.25" /><circle cx="160" cy="132" r="6" fill={INK} fillOpacity="0.25" />
      </motion.g>
      {/* porin door, pump, enzyme or bypass, depending on the counter-move */}
      {kind === 'porin' && <motion.rect key={`p${run}`} x="30" y="88" width="10" height="24" fill={RED} initial={{ scaleY: reduce ? 1 : 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.6 }} style={{ transformOrigin: '35px 100px' }} />}
      {kind === 'efflux' && <motion.g key={`e${run}`} initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }}><rect x="276" y="86" width="20" height="28" rx="4" fill={RED} /><path d="M282 100 h10 m-4 -4 l4 4 l-4 4" stroke="#fff" strokeWidth="2" fill="none" /></motion.g>}
      {kind === 'enzyme' && <motion.path key={`z${run}`} d="M58 108 m-12 0 a12 12 0 1 0 24 0 l-12 0 l10 -8 a12 12 0 0 0 -22 8" fill={RED} initial={{ scale: reduce ? 1 : 0.4 }} animate={{ scale: 1, rotate: reduce ? 0 : [0, 10, -10, 0] }} transition={{ duration: 1.2, repeat: reduce ? 0 : 2 }} style={{ transformOrigin: '58px 108px' }} />}
      {kind === 'bypass' && <motion.path key={`b${run}`} d={`M${t.x - 30} ${t.y + 4} q30 -40 60 0`} fill="none" stroke={GREEN} strokeWidth="3" strokeDasharray="4 4" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, delay: 1 }} />}
      {/* the target */}
      <motion.rect x={t.x - 9} y={t.y - 9} width="18" height="18" rx={targetChanged ? 2 : 9}
        animate={{ fill: targetChanged ? RED : INK, rotate: targetChanged ? 45 : 0 }} transition={{ duration: reduce ? 0 : 0.6 }} style={{ transformOrigin: `${t.x}px ${t.y}px` }} />
      <text x={t.x} y={t.y + 26} textAnchor="middle" fontFamily="Martian Mono Variable, Martian Mono, monospace" fontSize="8" fill={INK}>{t.label.toUpperCase()}</text>
      {/* the drug */}
      {PARTICLES.map((i) => (
        <motion.circle key={`${run}-${i}`} r="4" fill={GOLD} stroke="#66480f" strokeWidth="0.8"
          initial={reduce ? end(i) : { x: -6, y: 60 + i * 16, opacity: 1, scale: 1 }}
          animate={end(i)} transition={{ duration: 1.6, delay: i * 0.12, ease }} />
      ))}
    </svg>
  );
}

export function MechanismTheatre({ acts, drugNames }: { acts: MechanismAct[]; drugNames: Record<string, string> }) {
  const [aid, setAid] = useState(acts[0].id);
  const [ci, setCi] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const act = acts.find((a) => a.id === aid)!;
  const counter = ci === null ? null : act.counters[ci];
  const pickAct = (id: string) => { setAid(id); setCi(null); setRun((r) => r + 1); };
  const pickCounter = (i: number | null) => { setCi(i); setRun((r) => r + 1); };

  return (
    <div className="mt-8">
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {acts.map((a) => (
          <button key={a.id} type="button" onClick={() => pickAct(a.id)} aria-pressed={a.id === aid}
            className={cx('label min-h-10 shrink-0 border px-3 !text-[0.75rem]', a.id === aid ? 'border-ink bg-ink text-cream' : 'border-rule-strong hover:border-ink')}>{a.name}</button>
        ))}
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="border-2 border-ink">
          <Stage act={act} counter={counter} run={run} />
        </div>
        <div>
          <p className="label !text-[0.75rem] text-red">{counter ? 'Act 2 · The counter-move' : 'Act 1 · The attack'}</p>
          <h2 className="mt-2 text-3xl">{counter ? counter.name : act.name}</h2>
          <p className="mt-3 text-[1.0625rem] leading-relaxed">{counter ? counter.how : act.attack}</p>
          {counter
            ? <p className="label mt-3 !text-[0.75rem] text-muted">Seen in: {counter.seen_in}</p>
            : <p className="label mt-3 !text-[0.75rem] text-muted">Examples: {act.examples.map((d) => drugNames[d] ?? d).join(' · ')}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant={counter ? 'secondary' : 'primary'} onClick={() => pickCounter(null)}><Play className="size-4" aria-hidden /> {counter ? 'Replay the attack' : 'Play the attack'}</Button>
          </div>
          <p className="label mt-6 !text-[0.75rem] text-muted">The bug fights back</p>
          <ul className="mt-2 space-y-2">
            {act.counters.map((c, i) => (
              <li key={c.name}>
                <button type="button" onClick={() => pickCounter(i)} aria-pressed={ci === i}
                  className={cx('flex min-h-12 w-full items-center justify-between gap-3 border px-4 py-2 text-left text-[1.0625rem]', ci === i ? 'border-red bg-red-wash' : 'border-rule-strong bg-cream-raised hover:border-ink')}>
                  <span>{c.name}</span><span className="label !text-[0.75rem] text-muted">{c.kind === 'target' ? 'changes the target' : c.kind === 'enzyme' ? 'destroys the drug' : c.kind === 'efflux' ? 'pumps it out' : c.kind === 'porin' ? 'shuts the door' : c.kind === 'wall' ? 'thickens the wall' : 'goes around it'}</span>
                </button>
              </li>
            ))}
          </ul>
          <Link href={act.lesson} className="label mt-6 inline-block !text-[0.75rem] text-red underline underline-offset-4">Learn more in How Bugs Fight Back →</Link>
        </div>
      </div>
    </div>
  );
}
