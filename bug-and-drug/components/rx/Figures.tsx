'use client';
/* Drawings for First Prescription: the seated patient whose posture corrects itself, the week of home readings, and the BP journey. */
import { motion, useReducedMotion } from 'framer-motion';
import type { RxBp } from '@/lib/firstRx';
import { homeAverage } from '@/lib/firstRx';

const SKIN = '#c08a66';
const spring = { type: 'spring', stiffness: 120, damping: 16 } as const;

/** The patient in the chair. Each fault in `fixed` corrects one part of the drawing. */
export function SeatedPatient({ fixed, reading }: { fixed: string[]; reading: string }) {
  const still = useReducedMotion();
  const t = still ? { duration: 0 } : spring;
  const ok = (x: string) => fixed.includes(x);
  const up = ok('back');
  const arm = up ? 'M112 104 L150 142 L214 138' : 'M140 108 L164 142 L214 138';
  const upper = up ? 'M112 104 L147 139' : 'M140 108 L161 139';
  const cuff = up ? 'M122 114 L137 129' : 'M147 118 L155 130';
  return (
    <svg viewBox="0 0 340 250" className="w-full" role="img" aria-label={`Mr Rao having his blood pressure taken. ${['talk', 'back', 'legs', 'cuff'].filter((x) => !ok(x)).length} things still wrong.`}>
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
export function HomeWeek({ days }: { days: [number, number][] }) {
  const still = useReducedMotion();
  const avg = homeAverage(days);
  const y = (v: number) => 14 + span(v, 80, 165, 150);
  return (
    <figure className="rounded-[14px] border border-bench-rule bg-bench-raised p-4">
      <figcaption className="text-[0.9375rem] text-bench-muted">Home readings, average of each day. Bars run from diastolic to systolic.</figcaption>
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

/** Every reading in the case, in order, against the 130/80 target. */
export function Journey({ points }: { points: RxBp[] }) {
  const still = useReducedMotion();
  const y = (v: number) => 24 + span(v, 70, 185, 180);
  const x = (i: number) => 40 + (i * 280) / Math.max(1, points.length - 1);
  const path = (k: 'sys' | 'dia') => points.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p[k])}`).join(' ');
  return (
    <figure>
      <svg viewBox="0 0 350 225" className="w-full" role="img" aria-label={points.map((p) => `${p.label}: ${p.sys}/${p.dia}`).join('. ')}>
        {[130, 80].map((v) => <g key={v}><line x1="28" x2="346" y1={y(v)} y2={y(v)} stroke="#7fd6a3" strokeOpacity="0.6" strokeDasharray="3 4" /><text x="0" y={y(v) + 4} fontSize="12" fill="#7fd6a3" fontFamily="var(--font-mono)">{v}</text></g>)}
        {(['sys', 'dia'] as const).map((k) => (
          <g key={k}>
            <motion.path d={path(k)} initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: still ? 0 : 1.6, ease: 'easeInOut' }} fill="none" stroke={k === 'sys' ? '#a796ff' : '#8fa8ff'} strokeWidth="3" strokeLinejoin="round" />
            {points.map((p, i) => <g key={i}><circle cx={x(i)} cy={y(p[k])} r="4.5" fill="#121315" stroke={k === 'sys' ? '#a796ff' : '#8fa8ff'} strokeWidth="2.5" /><text x={x(i)} y={y(p[k]) - 11} textAnchor="middle" fontSize="12" fill="#ece8de" fontFamily="var(--font-mono)">{p[k]}</text></g>)}
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 text-[0.9375rem] text-bench-muted">{points.map((p) => p.label).join(' → ')}. Dashed lines: 130/80.</figcaption>
    </figure>
  );
}
