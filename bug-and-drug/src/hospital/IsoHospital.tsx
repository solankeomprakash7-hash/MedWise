import { motion } from 'framer-motion';
import type { Dept } from '../store/hospital';
import { useReducedMotion, useLowPower } from '../systems/motionPrefs';

/** Isometric projection: x to the right-down, y to the left-down, z up. */
const O = { x: 180, y: 62 };
const iso = (x: number, y: number, z = 0) => [O.x + (x - y) * 0.866, O.y + (x + y) * 0.5 - z] as const;
const pts = (a: (readonly [number, number])[]) => a.map((p) => p.join(',')).join(' ');

interface Box { dept: Dept; x: number; y: number; w: number; d: number; h: number; hue: string; label: string }
const BOXES: Box[] = [
  { dept: 'icu', x: 10, y: 10, w: 70, d: 60, h: 62, hue: '#8A6FD1', label: 'ICU' },
  { dept: 'ward', x: 110, y: 10, w: 80, d: 60, h: 46, hue: '#3F8FD6', label: 'Ward' },
  { dept: 'casualty', x: 60, y: 104, w: 72, d: 56, h: 34, hue: '#18AB97', label: 'Casualty' },
];

function Building({ b, heat, selected, onTap }: { b: Box; heat: number; selected: boolean; onTap: () => void }) {
  const reduced = useReducedMotion();
  const low = useLowPower();
  const { x, y, w, d, h } = b;
  const top = [iso(x, y, h), iso(x + w, y, h), iso(x + w, y + d, h), iso(x, y + d, h)];
  const right = [iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x + w, y, h)];
  const left = [iso(x, y + d, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x, y + d, h)];
  const [cx, cy] = iso(x + w / 2, y + d / 2, 0);
  const aura = Math.max(0, Math.min(1, (heat - 0.12) / 0.45));
  const hot = heat > 0.35;
  const rows = Math.max(1, Math.floor(h / 16));
  const [lx, ly] = iso(x + w / 2, y + d / 2, h + 14);
  return (
    <g role="button" tabIndex={0} aria-label={`${b.label}: resistance ${Math.round(heat * 100)}%`} onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onTap()} style={{ cursor: 'pointer', outline: 'none' }}>
      {/* resistance aura on the ground */}
      <motion.ellipse
        cx={cx} cy={cy} rx={w * 1.05} ry={w * 0.55} fill="url(#aura)"
        initial={false}
        animate={hot && !reduced && !low ? { opacity: [aura * 0.7, aura, aura * 0.7] } : { opacity: aura }}
        transition={hot && !reduced && !low ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.8 }}
      />
      {selected && <ellipse cx={cx} cy={cy} rx={w * 0.95} ry={w * 0.5} fill="none" stroke={b.hue} strokeWidth={1.5} strokeDasharray="4 4" />}
      <polygon points={pts(right)} fill={b.hue} fillOpacity={0.55} stroke="white" strokeOpacity={0.8} strokeWidth={1} />
      <polygon points={pts(left)} fill={b.hue} fillOpacity={0.35} stroke="white" strokeOpacity={0.8} strokeWidth={1} />
      <polygon points={pts(top)} fill="white" fillOpacity={0.75} stroke="white" strokeWidth={1.2} />
      {/* windows */}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: Math.floor(w / 18) }, (_, i) => {
          const z0 = 8 + r * 16, xx = x + 8 + i * 18;
          const win = [iso(xx, y + d, z0), iso(xx + 9, y + d, z0), iso(xx + 9, y + d, z0 + 8), iso(xx, y + d, z0 + 8)];
          return <polygon key={`${r}-${i}`} points={pts(win)} fill="white" fillOpacity={0.7} />;
        }),
      )}
      {b.dept === 'casualty' && (() => {
        const [px, py] = iso(x + w * 0.5, y + d / 2, h + 1);
        return <path d={`M${px - 5} ${py} h10 M${px} ${py - 5} v10`} stroke="#d9576f" strokeWidth={3} strokeLinecap="round" />;
      })()}
      {/* resistant colonies drifting up from hot buildings */}
      {hot && !reduced && !low && [0, 1, 2].map((i) => (
        <motion.circle key={i} cx={lx + (i - 1) * 10} cy={ly} r={2.6} fill="#d9576f"
          animate={{ y: [0, -22], opacity: [0, 0.8, 0] }}
          transition={{ duration: 2.2, delay: i * 0.7, repeat: Infinity, ease: 'easeOut' }} />
      ))}
      <text x={lx} y={ly - 2} textAnchor="middle" fontSize={10} fontFamily="'Chivo Mono', monospace" letterSpacing={0.8} fill="var(--ink)">{b.label.toUpperCase()}</text>
    </g>
  );
}

export function IsoHospital({ heat, selected, onSelect }: { heat: Record<Dept, number>; selected: Dept; onSelect: (d: Dept) => void }) {
  const ground = [iso(-10, -10), iso(210, -10), iso(210, 180), iso(-10, 180)];
  const order = [...BOXES].sort((a, b) => a.x + a.y - (b.x + b.y));
  return (
    <svg viewBox="0 10 360 250" className="block w-full" aria-label="The hospital. Tap a building.">
      <defs>
        <radialGradient id="aura">
          <stop offset="0%" stopColor="#e0475f" stopOpacity={0.75} />
          <stop offset="60%" stopColor="#e0475f" stopOpacity={0.25} />
          <stop offset="100%" stopColor="#e0475f" stopOpacity={0} />
        </radialGradient>
      </defs>
      <polygon points={pts(ground)} fill="white" fillOpacity={0.35} stroke="white" strokeOpacity={0.8} />
      {/* paths between departments */}
      <path d={`M${iso(96, 92).join(' ')} L${iso(96, 40).join(' ')}`} stroke="white" strokeOpacity={0.9} strokeWidth={3} strokeDasharray="2 5" strokeLinecap="round" />
      <path d={`M${iso(88, 40).join(' ')} L${iso(108, 40).join(' ')}`} stroke="white" strokeOpacity={0.9} strokeWidth={3} strokeDasharray="2 5" strokeLinecap="round" />
      {order.map((b) => <Building key={b.dept} b={b} heat={heat[b.dept]} selected={selected === b.dept} onTap={() => onSelect(b.dept)} />)}
    </svg>
  );
}
