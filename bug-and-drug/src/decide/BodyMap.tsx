import { motion } from 'framer-motion';
import sitesJson from '../data/sites.json';
import { useReducedMotion } from '../systems/motionPrefs';
import { haptic } from '../systems/feedback';

export interface Site { id: string; name: string; label: string; line: string; side: 'left' | 'right'; bugs: string[]; syndromes: string[]; source: string; reviewed: boolean }
export const sites = sitesJson.sites as Site[];
export const siteById = Object.fromEntries(sites.map((s) => [s.id, s])) as Record<string, Site>;

/** Where each tap point sits on the figure (viewBox 360 × 460) and where its label goes. */
const SPOT: Record<string, { x: number; y: number; ly: number }> = {
  brain: { x: 180, y: 38, ly: 34 },
  ent: { x: 180, y: 72, ly: 74 },
  lungs: { x: 160, y: 148, ly: 128 },
  heart: { x: 194, y: 170, ly: 160 },
  abdomen: { x: 160, y: 204, ly: 196 },
  gut: { x: 194, y: 246, ly: 236 },
  urinary: { x: 180, y: 284, ly: 266 },
  skin: { x: 156, y: 392, ly: 392 },
  blood: { x: 262, y: 282, ly: 306 },
};

const BODY = 'color-mix(in srgb, var(--ink) 9%, transparent)';
const EDGE = 'color-mix(in srgb, var(--ink) 22%, transparent)';
const ORGAN = 'color-mix(in srgb, var(--teal) 30%, transparent)';

/** Organ shapes, so the tapped site glows on the figure. */
function Organ({ id, on }: { id: string; on: boolean }) {
  const p = {
    fill: on ? 'color-mix(in srgb, var(--teal) 42%, transparent)' : 'color-mix(in srgb, var(--teal) 9%, transparent)',
    stroke: on ? 'var(--teal)' : ORGAN, strokeWidth: on ? 1.6 : 1, style: { transition: 'fill .25s, stroke .25s' },
  };
  switch (id) {
    case 'brain': return <path {...p} d="M160 42 Q158 22 180 20 Q202 22 200 42 Q198 54 180 54 Q162 54 160 42Z" />;
    case 'ent': return <path {...p} d="M172 66 Q180 62 188 66 Q186 74 180 76 Q174 74 172 66Z M176 78 L184 78 L183 102 L177 102Z" />;
    case 'lungs': return <g {...p}><path d="M174 122 Q150 120 144 150 Q140 176 150 184 Q168 186 174 174Z" /><path d="M186 122 Q210 120 216 150 Q220 176 210 184 Q192 186 186 174Z" /></g>;
    case 'heart': return <path {...p} d="M192 160 Q184 154 180 162 Q178 172 192 184 Q206 172 204 162 Q200 154 192 160Z" />;
    case 'abdomen': return <g {...p}><path d="M140 192 Q160 184 186 192 Q182 208 160 212 Q142 210 140 192Z" /><ellipse cx="200" cy="200" rx="12" ry="9" /></g>;
    case 'gut': return <path {...p} d="M154 222 Q180 214 206 222 Q214 246 206 268 Q180 276 154 268 Q146 246 154 222Z M164 236 Q180 228 196 236 M164 250 Q180 242 196 250" />;
    case 'urinary': return <g {...p}><ellipse cx="150" cy="232" rx="6" ry="10" /><ellipse cx="210" cy="232" rx="6" ry="10" /><ellipse cx="180" cy="284" rx="13" ry="9" /></g>;
    case 'skin': return <path {...p} d="M146 300 L172 300 L168 372 L166 444 L146 444 L144 372Z" />;
    case 'blood': return <path {...p} fill="none" strokeWidth={on ? 2.4 : 1.4} d="M238 132 Q250 180 256 214 Q262 250 264 296 M180 108 L180 290" />;
    default: return null;
  }
}

/** The plain human outline, shared with the Two bodies screen (viewBox 360 × 460). */
export function Silhouette() {
  return (
    <>
      {/* silhouette */}
      <g fill={BODY} stroke={EDGE} strokeWidth={1}>
        <ellipse cx="180" cy="46" rx="30" ry="36" />
        <rect x="168" y="78" width="24" height="26" rx="8" />
        <path d="M128 110 Q180 96 232 110 Q246 116 244 140 L236 230 Q232 270 222 298 L138 298 Q128 270 124 230 L116 140 Q114 116 128 110Z" />
      </g>
      <g fill="none" stroke={BODY} strokeLinecap="round" strokeLinejoin="round">
        <polyline points="124,124 106,212 96,300" strokeWidth={22} />
        <polyline points="236,124 254,212 264,300" strokeWidth={22} />
        <polyline points="159,296 156,372 155,444" strokeWidth={28} />
        <polyline points="201,296 204,372 205,444" strokeWidth={28} />
      </g>
    </>
  );
}

/** A front-facing human. Tap a site to choose where the infection is. */
export function BodyMap({ active, onPick }: { active: string | null; onPick: (id: string) => void }) {
  const reduced = useReducedMotion();
  const pick = (id: string) => { haptic(10); onPick(id); };
  return (
    <svg viewBox="0 0 360 460" className="block w-full" role="group" aria-label="Body map: tap where the infection is">
      <Silhouette />
      {/* organs */}
      {['skin', 'lungs', 'heart', 'abdomen', 'urinary', 'gut', 'brain', 'ent', 'blood'].map((id) => <Organ key={id} id={id} on={active === id} />)}
      {/* tap points with leader lines to labels */}
      {sites.map((s) => {
        const sp = SPOT[s.id];
        const left = s.side === 'left';
        const lx = left ? 8 : 352;
        const edge = left ? 92 : 268;
        const on = active === s.id;
        return (
          <g key={s.id} role="button" tabIndex={0} aria-label={s.name} aria-pressed={on} className="cursor-pointer outline-none"
            onClick={() => pick(s.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(s.id); } }}>
            <polyline points={`${sp.x},${sp.y} ${edge},${sp.ly} ${left ? lx + 70 : lx - 70},${sp.ly}`} fill="none"
              stroke={on ? 'var(--teal)' : EDGE} strokeWidth={on ? 1.4 : 0.8} />
            <text x={lx} y={sp.ly - 4} textAnchor={left ? 'start' : 'end'} fontSize={11.5}
              fill={on ? 'var(--teal-ink, var(--teal))' : 'var(--ink)'} style={{ fontWeight: on ? 600 : 400 }}>
              {s.label}
            </text>
            {!reduced && (
              <motion.circle cx={sp.x} cy={sp.y} r={9} fill="none" stroke="var(--teal)" strokeWidth={1.2}
                style={{ transformOrigin: `${sp.x}px ${sp.y}px` }}
                animate={{ scale: [1, 2.1], opacity: [0.7, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: (sp.y % 7) * 0.2 }} />
            )}
            <circle cx={sp.x} cy={sp.y} r={on ? 9 : 7} fill={on ? 'var(--teal)' : 'white'} stroke="var(--teal)" strokeWidth={2} style={{ transition: 'r .2s' }} />
            <circle cx={sp.x} cy={sp.y} r={22} fill="transparent" />
            <rect x={left ? lx - 4 : lx - 84} y={sp.ly - 18} width={88} height={22} fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}
