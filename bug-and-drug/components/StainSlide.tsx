/* A schematic microscope field for one organism, drawn from its data (Gram result, shape, group):
   Gram stain for most, Ziehl–Neelsen for mycobacteria, dark-field for spirochaetes, host cells for obligate
   intracellular organisms. Positions come from a seeded random so the server and browser draw the same picture. */
import type { ReactNode } from 'react';

type Org = { id: string; gram: string; shape: string; group: string };
type Mode = 'gram' | 'afb' | 'dark' | 'host' | 'none';

function rng(seed: string) {
  let h = 1779033703;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

export function stainOf(org: Org): { mode: Mode; stain: string; text: string } {
  const shape = org.shape.charAt(0).toLowerCase() + org.shape.slice(1);
  const gram = org.gram === 'positive' ? 'Gram-positive' : 'Gram-negative';
  if (org.group === 'mycobacteria') return { mode: 'afb', stain: 'Ziehl–Neelsen stain', text: `${org.shape}: they keep the red carbol fuchsin and stand out on the blue counterstain.` };
  if (org.group === 'spirochaetes') return { mode: 'dark', stain: 'Dark-field microscopy', text: `${org.shape}, seen bright on a dark field.` };
  if (org.shape === 'No cell wall') return { mode: 'none', stain: 'Gram stain', text: 'No cell wall, so it does not show on Gram stain: only pus cells are seen.' };
  if (/^Obligate intracellular/.test(org.shape)) return { mode: 'host', stain: 'Inside host cells', text: 'Grows only inside host cells; a routine Gram stain is not useful.' };
  return { mode: 'gram', stain: 'Gram stain', text: `${gram} ${shape}.` };
}

const COL = {
  pos: { id: 'gp', c: '#8c66d6', e: '#3d1f73' },
  neg: { id: 'gn', c: '#f39ab3', e: '#b0306a' },
};

/** One unit (a single cell, pair, chain or cluster) drawn around 0,0. */
function unit(shape: string, fill: string, r: () => number): ReactNode {
  const s = shape.toLowerCase();
  const C = (x: number, y: number, rad = 3.6, k?: string) => <circle key={k ?? `${x},${y}`} cx={x} cy={y} r={rad} fill={fill} />;
  const rod = (len: number, w: number, rx = w / 2) => <rect x={-len / 2} y={-w / 2} width={len} height={w} rx={rx} fill={fill} />;
  if (s.includes('clusters')) {
    const pts = [[0, 0], [7, 0], [-7, 0], [3.5, 6], [-3.5, 6], [3.5, -6], [-3.5, -6], [10.5, 6], [-10.5, -6], [0, 12], [7, -12]];
    return <>{pts.slice(0, 5 + Math.floor(r() * 6)).map(([x, y]) => C(x + r() * 0.8, y + r() * 0.8))}</>;
  }
  if (s === 'cocci in chains') {
    const n = 4 + Math.floor(r() * 5), bend = (r() - 0.5) * 0.5;
    return <>{Array.from({ length: n }, (_, i) => { const t = i - (n - 1) / 2; return C(t * 7, t * t * bend, 3.5, String(i)); })}</>;
  }
  if (s.includes('pairs and short chains')) {
    const n = 2 + Math.floor(r() * 2);
    return <>{Array.from({ length: n }, (_, i) => <ellipse key={i} cx={(i - (n - 1) / 2) * 8.4} cy={0} rx={4.2} ry={3.5} fill={fill} />)}</>;
  }
  if (s.includes('lancet')) {
    const lens = 'M -9 0 Q -5 -4.6 -0.8 0 Q -5 4.6 -9 0 Z';
    return <><path d={lens} fill={fill} /><path d={lens} transform="scale(-1,1)" fill={fill} /></>;
  }
  if (s.includes('diplococci')) {
    const half = 'M -0.9 -4.4 A 4.4 4.4 0 0 0 -0.9 4.4 Z';
    return <><path d={half} fill={fill} /><path d={half} transform="scale(-1,1)" fill={fill} /></>;
  }
  if (s === 'cocci') {
    const n = 1 + Math.floor(r() * 4);
    return <>{[[0, 0], [7, 0], [0, 7], [7, 7]].slice(0, n).map(([x, y]) => C(x, y, 3.4))}</>;
  }
  if (s.includes('club')) {
    // Two cells at an angle, like the 'Chinese letters' arrangement
    const club = (k: string, rot: number) => <g key={k} transform={`rotate(${rot})`}><rect x={-7} y={-1.6} width={13} height={3.2} rx={1.6} fill={fill} /><circle cx={6} cy={0} r={2.5} fill={fill} /></g>;
    return <>{club('a', 0)}<g transform="translate(-6,5)">{club('b', 60 + r() * 30)}</g></>;
  }
  if (s.includes('large spore')) {
    const n = 2 + Math.floor(r() * 3);
    return <>{Array.from({ length: n }, (_, i) => <rect key={i} x={(i - n / 2) * 15} y={-2.8} width={14} height={5.6} rx={0.8} fill={fill} />)}</>;
  }
  if (s.includes('spore')) return <>{rod(16, 4.2)}<ellipse cx={4.4} cy={0} rx={2.6} ry={1.8} fill="#fbf4f6" /></>;
  if (s.includes('branching')) {
    const dash = s.includes('acid-fast') ? '3 1.2' : undefined;
    return <path d="M -16 4 L -4 0 L 6 -6 L 16 -8 M -4 0 L 4 7 L 12 9 M 6 -6 L 8 -14" stroke={fill} strokeWidth={2.4} strokeLinecap="round" strokeDasharray={dash} fill="none" />;
  }
  if (s.includes('encapsulated')) return <><ellipse cx={0} cy={0} rx={10.5} ry={6.4} fill="#ffffff" stroke="#d9b8c4" strokeWidth={0.6} />{rod(14, 4.6)}</>;
  if (s.includes('s-shaped')) return <path d="M -9 0 q 4.5 -6 9 0 q 4.5 6 9 0" transform="translate(-4.5,0)" stroke={fill} strokeWidth={2.4} strokeLinecap="round" fill="none" />;
  if (s.includes('curved')) return <path d="M -6 2.5 Q 0 -5 6 2.5" stroke={fill} strokeWidth={3} strokeLinecap="round" fill="none" />;
  if (s.includes('spiral')) return <path d="M -10 0 q 2.5 -4 5 0 t 5 0 t 5 0 t 5 0" stroke={fill} strokeWidth={2.2} strokeLinecap="round" fill="none" />;
  if (s.includes('spindle')) return <path d="M -12 0 Q 0 -3.4 12 0 Q 0 3.4 -12 0 Z" fill={fill} />;
  if (s.includes('safety-pin')) return <><rect x={-7} y={-2.4} width={14} height={4.8} rx={2.4} fill={fill} opacity={0.35} /><circle cx={-4.6} cy={0} r={2.4} fill={fill} /><circle cx={4.6} cy={0} r={2.4} fill={fill} /></>;
  if (s.includes('coccobacilli')) return <ellipse cx={0} cy={0} rx={s.includes('small') ? 3.2 : 4.2} ry={s.includes('small') ? 2.2 : 2.9} fill={fill} />;
  if (s.includes('short')) return rod(9, 4);
  return rod(13 + r() * 3, 4.2);
}

/** A neutrophil (pus cell) for the background of a Gram field. */
function PusCell({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r={17} fill="#f3d9e2" stroke="#e5bfcd" strokeWidth={1} />
      {[[-6, -3], [1, -7], [6, 2], [-1, 5]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={4.6} fill="#a8618a" opacity={0.85} />)}
    </g>
  );
}

function place(r: () => number, n: number, minD: number, R = 112) {
  const pts: [number, number][] = [];
  for (let k = 0; pts.length < n && k < n * 40; k++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R;
    const p: [number, number] = [150 + Math.cos(a) * d, 150 + Math.sin(a) * d];
    if (pts.every(([x, y]) => (x - p[0]) ** 2 + (y - p[1]) ** 2 > minD * minD)) pts.push(p);
  }
  return pts;
}

export function StainSlide({ org, className = '' }: { org: Org; className?: string }) {
  const r = rng(org.id);
  const { mode, stain, text } = stainOf(org);
  const col = org.gram === 'positive' ? COL.pos : COL.neg;
  const gid = `${org.id}-${col.id}`, fid = `${org.id}-field`;
  const fill = `url(#${gid})`;
  const bg = mode === 'afb' ? ['#eaf1f8', '#c7d6e8'] : mode === 'dark' ? ['#11151c', '#000'] : ['#fbf3f5', '#ecdbe1'];
  const intracellular = mode === 'host' || /intracellular/i.test(org.shape);
  let body: ReactNode;

  if (mode === 'afb') {
    const leprae = /not cultivable/i.test(org.shape);
    body = place(r, leprae ? 5 : 16, leprae ? 60 : 36).map(([x, y], i) => {
      const n = leprae ? 9 + Math.floor(r() * 6) : r() < 0.7 ? 1 : 2;
      return (
        <g key={i} transform={`translate(${x},${y}) rotate(${r() * 360})`}>
          {Array.from({ length: n }, (_, j) => (
            <path key={j} d={`M -8 ${j * 3.4 - n * 1.7} q 8 ${r() * 4 - 2} 16 ${r() * 2 - 1}`} transform={leprae ? `rotate(${(r() - 0.5) * 24})` : undefined} stroke="#d0213f" strokeWidth={2.6} strokeLinecap="round" strokeDasharray="3 1" fill="none" />
          ))}
        </g>
      );
    });
  } else if (mode === 'dark') {
    const hooked = /hooked/i.test(org.shape);
    const tight = hooked ? 2 : 3;
    body = place(r, 8, 60).map(([x, y], i) => {
      const w = tight * 22;
      let d = `M ${-w / 2} 0`;
      for (let k = 0; k < 11; k++) d += ` q ${tight} ${k % 2 ? 3 : -3} ${tight * 2} 0`;
      return (
        <g key={i} transform={`translate(${x},${y}) rotate(${r() * 360})`}>
          <path d={d} stroke="#eaf3ff" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          {hooked && <><path d={`M ${-w / 2} 0 q -3 -5 2 -7`} stroke="#eaf3ff" strokeWidth={1.8} fill="none" /><path d={`M ${w / 2} 0 q 3 5 -2 7`} stroke="#eaf3ff" strokeWidth={1.8} fill="none" /></>}
        </g>
      );
    });
  } else if (intracellular) {
    body = (
      <>
        {place(r, 3, 82, 80).map(([x, y], i) => (
          <g key={i} transform={`translate(${x},${y})`}>
            <circle r={40} fill="#f2e3ea" stroke="#d9bfcc" strokeWidth={1.2} />
            <ellipse cx={-12} cy={-6} rx={13} ry={10} fill="#8a6fb0" opacity={0.8} />
            {Array.from({ length: mode === 'host' ? 18 : 7 }, (_, j) => {
              const a = r() * Math.PI * 2, d = 12 + r() * 20;
              return <g key={j} transform={`translate(${8 + Math.cos(a) * d * 0.7},${6 + Math.sin(a) * d * 0.7}) rotate(${r() * 180})`}>{mode === 'host' ? <circle r={1.9} fill={fill} /> : <g transform="scale(0.7)">{unit(org.shape, fill, r)}</g>}</g>;
            })}
          </g>
        ))}
      </>
    );
  } else {
    const pus = place(r, 2, 120, 90);
    body = (
      <>
        {pus.map(([x, y], i) => <PusCell key={i} x={x} y={y} />)}
        {mode === 'gram' && place(r, 16, 44).filter(([x, y]) => pus.every(([a, b]) => (x - a) ** 2 + (y - b) ** 2 > 36 * 36)).map(([x, y], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${r() * 360}) scale(1.6)`}>{unit(org.shape, fill, r)}</g>
        ))}
      </>
    );
  }

  return (
    <figure className={className}>
      <svg viewBox="0 0 300 300" role="img" aria-label={`${stain}: ${text}`} className="mx-auto block aspect-square w-full max-w-[19rem]">
        <defs>
          <radialGradient id={fid} cx="45%" cy="40%" r="65%"><stop offset="0" stopColor={bg[0]} /><stop offset="1" stopColor={bg[1]} /></radialGradient>
          <radialGradient id={gid} cx="35%" cy="35%" r="75%"><stop offset="0" stopColor={col.c} /><stop offset="1" stopColor={col.e} /></radialGradient>
          <clipPath id={`${org.id}-lens`}><circle cx={150} cy={150} r={138} /></clipPath>
        </defs>
        <circle cx={150} cy={150} r={146} fill="#0b0c0e" />
        <g clipPath={`url(#${org.id}-lens)`}>
          <rect width={300} height={300} fill={`url(#${fid})`} />
          {body}
          <circle cx={150} cy={150} r={138} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={14} />
        </g>
        <circle cx={150} cy={150} r={140} fill="none" stroke="#2e3136" strokeWidth={4} />
      </svg>
      <figcaption className="mt-3 text-center">
        <span className="label !text-[0.6875rem] text-agar">{stain}</span>
        <span className="mt-1 block font-serif text-[1rem] leading-snug text-bench-ink">{text}</span>
        <span className="mt-1 block font-mono text-[0.625rem] uppercase tracking-[0.1em] text-bench-muted">Schematic, not to scale</span>
      </figcaption>
    </figure>
  );
}
