import { memo, useId } from 'react';
import type { ReactNode } from 'react';

/**
 * Original organism characters, drawn from real morphology.
 * Body colour is the Gram stain: violet = Gram-positive, pink = Gram-negative, grey = no wall / doesn't stain.
 */
export type BugMood = 'idle' | 'hit' | 'shield' | 'ghost' | 'variable' | 'cheer';
export interface BugLook {
  morphology: string;
  gram: string;
  capsule?: boolean;
  flagella?: string;
  armor?: boolean;
}

export const gramColour: Record<string, [string, string]> = {
  '+': ['#8C74E6', '#5B3FB8'],
  '-': ['#F0839C', '#C0405F'],
  none: ['#AEB5CC', '#6E7591'],
};

interface Unit { x: number; y: number }
function Eyes({ x, y, mood, s = 1 }: { x: number; y: number; mood: BugMood; s?: number }) {
  const dx = 3.4 * s;
  if (mood === 'hit')
    return (
      <g stroke="#1a1c49" strokeWidth={1.3 * s} strokeLinecap="round" fill="none">
        <path d={`M${x - dx - 1.6 * s} ${y - 0.4} q${1.6 * s} ${1.6 * s} ${3.2 * s} 0`} />
        <path d={`M${x + dx - 1.6 * s} ${y - 0.4} q${1.6 * s} ${1.6 * s} ${3.2 * s} 0`} />
      </g>
    );
  if (mood === 'ghost')
    return (
      <g stroke="#1a1c49" strokeOpacity={0.5} strokeWidth={1.2 * s} strokeLinecap="round">
        <path d={`M${x - dx - 1.3 * s} ${y} h${2.6 * s}M${x + dx - 1.3 * s} ${y} h${2.6 * s}`} />
      </g>
    );
  const look = mood === 'shield' ? -0.6 : mood === 'variable' ? 0.7 : 0;
  return (
    <g>
      <ellipse cx={x - dx} cy={y} rx={2.5 * s} ry={(mood === 'cheer' ? 2 : 2.9) * s} fill="#fff" />
      <ellipse cx={x + dx} cy={y} rx={2.5 * s} ry={(mood === 'cheer' ? 2 : 2.9) * s} fill="#fff" />
      <circle cx={x - dx + look} cy={y + 0.4 * s} r={1.35 * s} fill="#1a1c49" />
      <circle cx={x + dx + look} cy={y + 0.4 * s} r={1.35 * s} fill="#1a1c49" />
      {mood === 'shield' && (
        <path d={`M${x - dx - 2.6 * s} ${y - 3.6 * s} l${3.4 * s} ${1.2 * s} M${x + dx + 2.6 * s} ${y - 3.6 * s} l${-3.4 * s} ${1.2 * s}`} stroke="#1a1c49" strokeWidth={1.1 * s} strokeLinecap="round" />
      )}
      {mood === 'cheer' && <path d={`M${x - 2 * s} ${y + 4 * s} q${2 * s} ${2 * s} ${4 * s} 0`} stroke="#1a1c49" strokeWidth={1.1 * s} fill="none" strokeLinecap="round" />}
    </g>
  );
}

function rodPath(cx: number, cy: number, w: number, h: number) {
  const r = h / 2;
  return `M${cx - w / 2 + r} ${cy - r} h${w - 2 * r} a${r} ${r} 0 0 1 0 ${h} h${-(w - 2 * r)} a${r} ${r} 0 0 1 0 ${-h}z`;
}

function Flagella({ kind, stroke }: { kind?: string; stroke: string }) {
  if (!kind || kind === 'none') return null;
  const wave = (x: number, y: number, ang: number, len = 14) => {
    const a = (ang * Math.PI) / 180;
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    const nx = -Math.sin(a) * 3, ny = Math.cos(a) * 3;
    const m1x = x + (ex - x) / 3 + nx, m1y = y + (ey - y) / 3 + ny;
    const m2x = x + (2 * (ex - x)) / 3 - nx, m2y = y + (2 * (ey - y)) / 3 - ny;
    return `M${x} ${y} C${m1x} ${m1y} ${m2x} ${m2y} ${ex} ${ey}`;
  };
  let d = '';
  if (kind === 'polar') d = wave(52, 32, 0, 11);
  if (kind === 'peri') d = [wave(22, 23, -120), wave(42, 23, -60), wave(22, 41, 120), wave(42, 41, 60)].join(' ');
  if (kind === 'swarm') d = [wave(18, 25, -140), wave(30, 22, -90), wave(44, 24, -50), wave(18, 39, 140), wave(32, 42, 90), wave(46, 40, 50)].join(' ');
  if (kind === 'tumble') d = [wave(24, 25, -110, 9), wave(40, 39, 70, 9)].join(' ');
  return <path d={d} stroke={stroke} strokeWidth={1.1} fill="none" strokeLinecap="round" opacity={0.75} />;
}

function Body({ m, fill, stroke, mood }: { m: string; fill: string; stroke: string; mood: BugMood }) {
  const sw = 1.4;
  const units: ReactNode[] = [];
  let face: Unit & { s?: number } = { x: 32, y: 32 };
  const circle = (x: number, y: number, r: number, k: string) => <circle key={k} cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={sw} />;
  switch (m) {
    case 'cluster':
      [[22, 24], [40, 22], [18, 38], [44, 38], [31, 44]].forEach(([x, y], i) => units.push(circle(x, y, 8.5, `c${i}`)));
      units.push(circle(31, 31, 10, 'lead'));
      face = { x: 31, y: 31 };
      break;
    case 'chain':
      [[10, 40], [21, 34], [43, 30], [54, 24]].forEach(([x, y], i) => units.push(circle(x, y, 6.5, `c${i}`)));
      units.push(circle(32, 32, 8.5, 'lead'));
      face = { x: 32, y: 32, s: 0.85 };
      break;
    case 'lancet':
      units.push(<path key="a" d="M14 32 Q22 20 31 32 Q22 44 14 32z" fill={fill} stroke={stroke} strokeWidth={sw} />);
      units.push(<path key="b" d="M33 32 Q42 18 52 32 Q42 46 33 32z" fill={fill} stroke={stroke} strokeWidth={sw} />);
      face = { x: 42, y: 32, s: 0.75 };
      break;
    case 'pair':
      units.push(<ellipse key="a" cx={22} cy={33} rx={10} ry={8} fill={fill} stroke={stroke} strokeWidth={sw} />);
      units.push(<ellipse key="b" cx={42} cy={31} rx={11} ry={9} fill={fill} stroke={stroke} strokeWidth={sw} />);
      face = { x: 42, y: 31, s: 0.85 };
      break;
    case 'diplo':
      units.push(<path key="a" d="M30 20 C16 18 14 46 30 44 C26 38 26 26 30 20z" fill={fill} stroke={stroke} strokeWidth={sw} />);
      units.push(<path key="b" d="M34 20 C50 18 52 46 34 44 C38 38 38 26 34 20z" fill={fill} stroke={stroke} strokeWidth={sw} />);
      face = { x: 41, y: 32, s: 0.6 };
      break;
    case 'cocco':
      units.push(<path key="a" d={rodPath(32, 32, 30, 22)} fill={fill} stroke={stroke} strokeWidth={sw} />);
      break;
    case 'short-rod':
      units.push(<path key="a" d={rodPath(32, 32, 32, 17)} fill={fill} stroke={stroke} strokeWidth={sw} />);
      face = { x: 32, y: 32, s: 0.85 };
      break;
    case 'thin':
      units.push(<path key="a" d={rodPath(32, 32, 44, 11)} fill={fill} stroke={stroke} strokeWidth={sw} />);
      face = { x: 32, y: 32, s: 0.6 };
      break;
    case 'bipolar':
      units.push(<path key="a" d={rodPath(32, 32, 42, 18)} fill={fill} stroke={stroke} strokeWidth={sw} />);
      units.push(<circle key="p1" cx={17} cy={32} r={5} fill={stroke} opacity={0.55} />);
      units.push(<circle key="p2" cx={47} cy={32} r={5} fill={stroke} opacity={0.55} />);
      break;
    case 'pleo-rod':
      units.push(<path key="a" d="M12 30 C12 22 24 23 32 24 C42 25 52 22 53 31 C54 40 42 41 32 40 C22 39 12 40 12 30z" fill={fill} stroke={stroke} strokeWidth={sw} />);
      break;
    case 'spore':
      units.push(<path key="a" d={rodPath(30, 32, 42, 16)} fill={fill} stroke={stroke} strokeWidth={sw} />);
      units.push(<ellipse key="s" cx={46} cy={32} rx={7.5} ry={10} fill="#f4f1ff" stroke={stroke} strokeWidth={sw} />);
      face = { x: 25, y: 32, s: 0.8 };
      break;
    case 'fusi':
      units.push(<path key="a" d="M8 34 Q32 18 56 30 Q32 44 8 34z" fill={fill} stroke={stroke} strokeWidth={sw} />);
      units.push(<circle key="b" cx={14} cy={18} r={4.5} fill={fill} stroke={stroke} strokeWidth={sw} />);
      units.push(<circle key="c" cx={50} cy={46} r={4} fill={fill} stroke={stroke} strokeWidth={sw} />);
      face = { x: 32, y: 32, s: 0.8 };
      break;
    case 'pleo':
      // Mycoplasma: no cell wall, so a soft, dashed edge.
      units.push(<path key="a" d="M18 26 C20 14 38 16 42 22 C52 22 54 36 46 40 C44 50 26 50 22 42 C12 40 12 30 18 26z" fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray="3 2.5" />);
      break;
    case 'spiro':
      units.push(<path key="a" d="M6 30 q2 -6 6 -2 q4 6 8 0 q4 -6 8 0 q4 6 8 0 q4 -6 8 0 q4 6 8 0 q4 -6 6 2" fill="none" stroke={stroke} strokeWidth={4.2} strokeLinecap="round" />);
      units.push(<path key="b" d="M6 30 q2 -6 6 -2 q4 6 8 0 q4 -6 8 0 q4 6 8 0 q4 -6 8 0 q4 6 8 0 q4 -6 6 2" fill="none" stroke={fill} strokeWidth={2.4} strokeLinecap="round" />);
      units.push(<circle key="h" cx={32} cy={37} r={9} fill={fill} stroke={stroke} strokeWidth={sw} />);
      face = { x: 32, y: 37, s: 0.7 };
      break;
    case 'inclusion':
    case 'intracell':
    case 'intracell-rod':
      units.push(<circle key="host" cx={32} cy={32} r={25} fill="rgba(255,255,255,0.35)" stroke={stroke} strokeOpacity={0.4} strokeWidth={1} />);
      units.push(<circle key="nuc" cx={20} cy={24} r={6} fill="rgba(26,28,73,0.12)" />);
      if (m === 'inclusion') units.push(<circle key="vac" cx={37} cy={37} r={11} fill="rgba(255,255,255,0.5)" stroke={stroke} strokeOpacity={0.5} strokeWidth={0.8} />);
      [[30, 44], [44, 44], [46, 30], [28, 34]].forEach(([x, y], i) =>
        units.push(m === 'intracell-rod'
          ? <path key={`u${i}`} d={rodPath(x, y, 9, 4.5)} fill={fill} stroke={stroke} strokeWidth={0.8} />
          : <circle key={`u${i}`} cx={x} cy={y} r={2.8} fill={fill} stroke={stroke} strokeWidth={0.8} />),
      );
      units.push(<circle key="lead" cx={38} cy={36} r={7.5} fill={fill} stroke={stroke} strokeWidth={sw} />);
      face = { x: 38, y: 36, s: 0.62 };
      break;
    case 'rod':
    default:
      units.push(<path key="a" d={rodPath(32, 32, 42, 20)} fill={fill} stroke={stroke} strokeWidth={sw} />);
  }
  return (
    <>
      {units}
      <Eyes x={face.x} y={face.y} s={face.s ?? 1} mood={mood} />
    </>
  );
}

export const BugCharacter = memo(function BugCharacter({ look, mood = 'idle', size = 56, className }: { look: BugLook; mood?: BugMood; size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  const [a, b] = gramColour[look.gram] ?? gramColour.none;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`f${id}`} cx="38%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.55} />
          <stop offset="0.35" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </radialGradient>
      </defs>
      {look.capsule && <ellipse cx={32} cy={32} rx={30} ry={24} fill={a} fillOpacity={0.12} stroke={a} strokeOpacity={0.5} strokeDasharray="2 3" />}
      <Flagella kind={look.flagella} stroke={b} />
      <Body m={look.morphology} fill={`url(#f${id})`} stroke={b} mood={mood} />
      {look.armor && (
        <g transform="translate(50 9)">
          <path d="M0 -7 L6 -3.5 L6 3.5 L0 7 L-6 3.5 L-6 -3.5Z" fill="#1a1c49" stroke="#fff" strokeWidth={1.2} />
          <path d="M-2.5 0 L-0.5 2 L3 -2" stroke="#fff" strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
});
