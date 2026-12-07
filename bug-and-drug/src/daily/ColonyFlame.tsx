import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { useReducedMotion } from '../systems/motionPrefs';

/**
 * The streak flame, grown from bacterial colonies: one colony per day of streak (up to 21),
 * packed into a flame silhouette. Colonies warm from teal at the base to gold at the tip.
 */
const N = 21;
function flameSpots() {
  const pts: { x: number; y: number; r: number; t: number }[] = [];
  // rows from bottom (wide) to top (narrow), offset honeycomb
  const rows = [5, 5, 4, 3, 2, 1, 1];
  let k = 0;
  rows.forEach((n, row) => {
    const y = 88 - row * 12.5;
    const sway = row > 3 ? (row - 3) * 2.2 : 0;
    for (let i = 0; i < n; i++) {
      const x = 40 + (i - (n - 1) / 2) * 11.5 + (row % 2 ? 2 : -2) * (row > 0 ? 1 : 0) + sway;
      pts.push({ x, y, r: 6.2 - row * 0.55, t: row / (rows.length - 1) });
      k++;
    }
  });
  return pts.slice(0, N);
}
const mix = (t: number) => {
  const a = [24, 171, 151], b = [242, 189, 69], c = [227, 98, 80];
  const [p, q, u] = t < 0.6 ? [a, b, t / 0.6] : [b, c, (t - 0.6) / 0.4];
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',')})`;
};

export function ColonyFlame({ streak, size = 72 }: { streak: number; size?: number }) {
  const reduced = useReducedMotion();
  const spots = useMemo(flameSpots, []);
  const lit = Math.min(streak, N);
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 80 100" aria-label={`Streak flame, ${streak} day${streak === 1 ? '' : 's'}`} role="img">
      {spots.map((p, i) => {
        const on = i < lit;
        return (
          <motion.circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={p.r}
            fill={on ? mix(p.t) : 'var(--line)'}
            stroke={on ? 'rgba(255,255,255,0.7)' : 'none'}
            strokeWidth={0.8}
            initial={{ scale: 0, opacity: 0 }}
            animate={reduced || !on ? { scale: 1, opacity: on ? 1 : 0.55 } : { scale: [1, 1.08, 1], opacity: 1, y: [0, -1.2, 0] }}
            transition={reduced || !on
              ? { delay: i * 0.02, duration: 0.3 }
              : { delay: i * 0.03, duration: 1.6 + (i % 4) * 0.25, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: `${p.x}px ${p.y}px` }}
          />
        );
      })}
    </svg>
  );
}
