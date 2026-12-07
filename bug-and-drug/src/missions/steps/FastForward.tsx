import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Case, Variant } from '../model';
import { orgById } from '../../data';
import { gramColour } from '../../components/BugCharacter';
import { useReducedMotion, isLowPower } from '../../systems/motionPrefs';
import { canvasDpr } from '../../systems/perf';
import { sfx } from '../../systems/feedback';

const DUR = 2.5;

function trajectory(c: Case, effective: boolean) {
  const v = c.vitals;
  const map0 = (v.sbp + 2 * v.dbp) / 3;
  return {
    temp: (t: number) => (effective ? 37 + (v.temp - 37) * Math.exp(-3 * t) + 0.25 * Math.sin(t * Math.PI * 4) * (1 - t) : v.temp + 0.35 * Math.sin(t * Math.PI * 4) + 0.3 * t),
    map: (t: number) => (effective ? map0 + (Math.max(map0, 84) - map0) * (1 - Math.exp(-3 * t)) : map0 - 9 * t),
    lactate: (t: number) => (effective ? 1.1 + (v.lactate - 1.1) * Math.exp(-2.5 * t) : v.lactate + 1.4 * t),
  };
}

/** "48-hour fast-forward": the clock spins, the vitals tick and the culture plate grows in parallel. */
export function FastForward({ c, v, effective, cultures, onDone }: { c: Case; v: Variant; effective: boolean; cultures: boolean; onDone: () => void }) {
  const reduced = useReducedMotion();
  const p = useMotionValue(0);
  const traj = useMemo(() => trajectory(c, effective), [c, effective]);
  const hours = useTransform(p, (x) => String(Math.round(x * 48)).padStart(2, '0'));
  const temp = useTransform(p, (x) => traj.temp(x).toFixed(1));
  const map = useTransform(p, (x) => String(Math.round(traj.map(x))));
  const lac = useTransform(p, (x) => traj.lactate(x).toFixed(1));
  const hand = useTransform(p, (x) => x * 360 * 4);
  const ring = useTransform(p, (x) => x);
  const [done, setDone] = useState(false);

  // temperature curve, drawn as it happens
  const W = 300, H = 70;
  const path = useMemo(() => {
    let d = '';
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const T = traj.temp(t);
      const y = H - ((T - 36.5) / 4) * H;
      d += `${i ? 'L' : 'M'}${(t * W).toFixed(1)} ${Math.max(2, Math.min(H - 2, y)).toFixed(1)} `;
    }
    return d;
  }, [traj]);
  const feverY = H - ((38.3 - 36.5) / 4) * H;

  useEffect(() => {
    sfx.thrum();
    const ctl = animate(p, 1, { duration: reduced ? 0.01 : DUR, ease: [0.45, 0, 0.55, 1], onComplete: () => { setDone(true); } });
    return () => ctl.stop();
  }, [p, reduced]);
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(onDone, reduced ? 300 : 700);
    return () => window.clearTimeout(id);
  }, [done, onDone, reduced]);

  const mapAlarm = useTransform(p, (x) => (traj.map(x) < 65 ? 'var(--rose)' : 'var(--ink)'));
  return (
    <div className="flex flex-col gap-3 px-4 pb-4">
      <p className="label text-[10px] text-teal-ink">Fast-forward</p>
      <div className="flex items-center gap-4">
        <div className="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 100 100" className="absolute inset-0">
            <circle cx={50} cy={50} r={44} fill="none" stroke="var(--line)" strokeWidth={6} />
            <motion.circle cx={50} cy={50} r={44} fill="none" stroke="url(#ffg)" strokeWidth={6} strokeLinecap="round" style={{ pathLength: ring, rotate: -90, originX: '50px', originY: '50px' }} />
            <defs><linearGradient id="ffg"><stop offset="0" stopColor="#18ab97" /><stop offset="1" stopColor="#3f8fd6" /></linearGradient></defs>
          </svg>
          {[0.5, 0.25, 0].map((lag, i) => (
            <motion.div key={i} className="absolute top-1/2 left-1/2 h-[38px] w-[2px] origin-bottom rounded-full bg-ink" style={{ x: '-50%', y: '-100%', rotate: useTransform(hand, (h) => h - lag * 40), opacity: i === 2 ? 0.9 : 0.15 + i * 0.15 }} />
          ))}
          <div className="absolute inset-0 grid place-items-center pt-10">
            <p className="font-mono text-[15px] text-ink"><motion.span>{hours}</motion.span> h</p>
          </div>
        </div>
        <CulturePlate v={v} cultures={cultures} p={p} />
      </div>
      <div className="glass rounded-2xl px-3 pt-2 pb-3">
        <div className="flex items-baseline justify-between">
          <p className="label text-[9.5px] text-ink-soft">Temperature</p>
          <p className="font-mono text-[18px] text-ink"><motion.span>{temp}</motion.span>°C</p>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full">
          <line x1={0} x2={W} y1={feverY} y2={feverY} stroke="var(--rose)" strokeDasharray="3 4" strokeWidth={1} opacity={0.6} />
          <motion.path d={path} fill="none" stroke={effective ? '#18ab97' : '#d9576f'} strokeWidth={2.2} strokeLinecap="round" style={{ pathLength: p }} />
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="glass rounded-2xl px-3 py-2">
          <p className="label text-[9.5px] text-ink-soft">MAP</p>
          <motion.p className="font-mono text-[22px] tnum" style={{ color: mapAlarm }}><motion.span>{map}</motion.span><span className="text-[11px] text-ink-soft"> mmHg</span></motion.p>
        </div>
        <div className="glass rounded-2xl px-3 py-2">
          <p className="label text-[9.5px] text-ink-soft">Lactate</p>
          <p className="font-mono text-[22px] text-ink tnum"><motion.span>{lac}</motion.span><span className="text-[11px] text-ink-soft"> mmol/L</span></p>
        </div>
      </div>
      <motion.p className="text-center text-[14px] text-ink-soft" initial={{ opacity: 0 }} animate={{ opacity: done ? 1 : 0 }}>
        {effective ? 'Responding.' : 'Not responding.'} The lab is calling.
      </motion.p>
    </div>
  );
}

/** Colonies bloom on agar while the hours pass (or the plate stays clean). */
function CulturePlate({ v, cultures, p }: { v: Variant; cultures: boolean; p: ReturnType<typeof useMotionValue<number>> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const grows = cultures && v.resultKind === 'culture' && !!v.culprit;
  const colour = v.culprit ? gramColour[orgById[v.culprit].gram][0] : '#ccc';
  const cols = useMemo(() => {
    const n = isLowPower() ? 22 : 44;
    return Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 40;
      return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r, r: 1.5 + Math.random() * 3.5, born: 0.25 + Math.random() * 0.6 };
    });
  }, []);
  const draw = (t: number) => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;
    const dpr = canvasDpr(isLowPower());
    if (cv.width !== 100 * dpr) { cv.width = 100 * dpr; cv.height = 100 * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    ctx.clearRect(0, 0, 100, 100);
    const g = ctx.createRadialGradient(50, 40, 5, 50, 50, 48);
    g.addColorStop(0, '#f7ecd9'); g.addColorStop(1, '#e5d3b6');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(50, 50, 47, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(26,28,73,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    if (!grows) return;
    for (const c of cols) {
      const k = Math.min(1, Math.max(0, (t - c.born) / 0.3));
      if (k <= 0) continue;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r * k, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  useMotionValueEvent(p, 'change', draw);
  useEffect(() => draw(p.get()));
  return (
    <div className="flex flex-1 flex-col items-center">
      <canvas ref={ref} className="h-[100px] w-[100px]" aria-hidden />
      <p className="label mt-1 text-center text-[9px] text-ink-soft">{cultures ? (v.resultKind === 'culture' ? 'Culture plate' : 'Plate: watch for growth') : 'No culture sent'}</p>
    </div>
  );
}
