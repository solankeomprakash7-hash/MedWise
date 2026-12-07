/**
 * Mechanism Theatre scenes. Each scene is an SVG stage plus a GSAP timeline builder.
 * Only transforms and opacity are animated. Every element a timeline touches has an id
 * prefixed with the scene id, and GSAP runs inside a context scoped to the stage.
 */
import type { gsap as G } from 'gsap';
import type { JSX } from 'react';

type TL = ReturnType<typeof G.timeline>;
export interface Scene { Stage: () => JSX.Element; build: (tl: TL) => void }

const VIOLET = '#8C74E6', PINK = '#F0839C', TEAL = '#18AB97', GOLD = '#E0A526', ROSE = '#d9576f', BLUE = '#3f8fd6';
const C = { transformOrigin: '50% 50%' };

/** A β-lactam molecule: the square four-ring fused to a five-ring. */
function BetaLactam({ id, colour = TEAL, x = 0, y = 0 }: { id: string; colour?: string; x?: number; y?: number }) {
  return (
    <g id={id} transform={`translate(${x} ${y})`}>
      <g id={`${id}-a`}><rect x={-14} y={-7} width={13} height={13} rx={1.5} fill={colour} stroke="white" strokeWidth={1.2} /></g>
      <g id={`${id}-b`}><path d="M-1 -7 L10 -10 L15 0 L10 9 L-1 6 Z" fill={colour} fillOpacity={0.75} stroke="white" strokeWidth={1.2} /></g>
    </g>
  );
}
/** An enzyme: a rounded blob with an open active-site notch. */
function Enzyme({ id, colour, x, y, r = 24, label }: { id: string; colour: string; x: number; y: number; r?: number; label?: string }) {
  return (
    <g id={id} transform={`translate(${x} ${y})`}>
      <path d={`M ${r * 0.55} ${-r * 0.3} A ${r} ${r} 0 1 0 ${r * 0.55} ${r * 0.3} L ${r * 0.05} 0 Z`} fill={colour} stroke="white" strokeWidth={1.5} />
      <circle cx={-r * 0.35} cy={-r * 0.4} r={2.4} fill="white" opacity={0.85} />
      {label && <text y={r + 13} textAnchor="middle" fontSize={9} fontFamily="'Chivo Mono', monospace" fill="var(--ink-soft)">{label}</text>}
    </g>
  );
}
const Label = ({ x, y, t, anchor = 'middle', id }: { x: number; y: number; t: string; anchor?: 'start' | 'middle' | 'end'; id?: string }) => (
  <text id={id} x={x} y={y} textAnchor={anchor} fontSize={9} fontFamily="'Chivo Mono', monospace" fill="var(--ink-soft)" letterSpacing={0.6}>{t}</text>
);

/* ------------------------------------------------------------------ 1. β-lactam vs PBP */
const LINKS = 10;
const pbp: Scene = {
  Stage: () => (
    <>
      <Label x={20} y={22} t="CELL WALL (PEPTIDOGLYCAN)" anchor="start" />
      {[44, 96].map((y) => (
        <g key={y}>
          {Array.from({ length: LINKS }, (_, i) => <circle key={i} cx={34 + i * 32} cy={y} r={7} fill={VIOLET} fillOpacity={0.85} stroke="white" strokeWidth={1} />)}
          <rect x={34} y={y - 1.5} width={288} height={3} fill={VIOLET} opacity={0.4} />
        </g>
      ))}
      {Array.from({ length: LINKS }, (_, i) => (
        <rect key={i} id={`pbp-link-${i}`} x={32 + i * 32} y={51} width={4} height={38} rx={2} fill={GOLD} />
      ))}
      <Enzyme id="pbp-enz" colour={BLUE} x={34} y={128} r={18} label="PBP" />
      <BetaLactam id="pbp-drug" x={370} y={180} />
      <g id="pbp-cell" style={C}>
        <ellipse cx={180} cy={218} rx={64} ry={30} fill={VIOLET} fillOpacity={0.2} stroke={VIOLET} strokeWidth={2} />
        <ellipse cx={180} cy={218} rx={54} ry={22} fill="none" stroke={VIOLET} strokeOpacity={0.4} strokeDasharray="3 4" />
      </g>
      {Array.from({ length: 10 }, (_, i) => <circle key={i} id={`pbp-frag-${i}`} cx={180} cy={218} r={4} fill={VIOLET} opacity={0} />)}
      <Label x={180} y={268} t="THE WHOLE CELL" />
    </>
  ),
  build: (tl) => {
    for (let i = 5; i < LINKS; i++) tl.set(`#pbp-link-${i}`, { scaleY: 0, transformOrigin: '50% 50%' }, 0);
    tl.set('#pbp-enz', { x: 34 + 4 * 32 }, 0);
    for (let i = 5; i < 8; i++) {
      const t = 0.2 + (i - 5) * 0.6;
      tl.to('#pbp-enz', { x: 34 + i * 32, duration: 0.35, ease: 'power2.inOut' }, t);
      tl.to(`#pbp-link-${i}`, { scaleY: 1, duration: 0.25, ease: 'back.out(2)' }, t + 0.3);
    }
    tl.to('#pbp-enz', { x: 34 + 8 * 32, duration: 0.4, ease: 'power2.inOut' }, 2.0);
    tl.to('#pbp-drug', { x: 340, y: 128, duration: 1.2, ease: 'power3.out' }, 2.2);
    tl.to('#pbp-drug', { x: 34 + 8 * 32 + 14, rotate: -10, duration: 0.35, ease: 'back.out(3)' }, 3.5);
    tl.to('#pbp-enz', { opacity: 0.4, duration: 0.3 }, 3.7);
    tl.to('#pbp-enz', { x: 34 + 8 * 32 + 3, yoyo: true, repeat: 3, duration: 0.06 }, 3.7);
    // autolysins nick old links; nothing replaces them
    [1, 3, 6, 4].forEach((i, k) => tl.to(`#pbp-link-${i}`, { opacity: 0, scaleY: 0.3, duration: 0.3 }, 4.8 + k * 0.25));
    tl.to('#pbp-cell', { transformOrigin: '50% 50%', scale: 1.28, duration: 1.2, ease: 'power1.in' }, 4.8);
    tl.to('#pbp-cell', { scale: 1.42, opacity: 0, duration: 0.18 }, 6.3);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      tl.fromTo(`#pbp-frag-${i}`, { x: 0, y: 0, opacity: 1 }, { x: Math.cos(a) * 110, y: Math.sin(a) * 50, opacity: 0, duration: 0.9, ease: 'power2.out' }, 6.3);
    }
    tl.to({}, { duration: 0.6 }, 7.2);
  },
};

/* ------------------------------------------------------------------ 2. β-lactamase + clavulanate */
const betalactamase: Scene = {
  Stage: () => (
    <>
      <rect x={0} y={232} width={360} height={10} fill={PINK} opacity={0.25} />
      <Label x={20} y={258} t="INSIDE THE BACTERIUM'S WALL SPACE" anchor="start" />
      <Enzyme id="bla-pbp" colour={BLUE} x={316} y={150} r={22} label="PBP" />
      <g id="bla-enz-wrap"><Enzyme id="bla-enz" colour={ROSE} x={170} y={210} r={26} label="β-LACTAMASE" /></g>
      <BetaLactam id="bla-amox" x={30} y={120} />
      <Label id="bla-amox-l" x={30} y={100} t="AMOX" />
      <BetaLactam id="bla-clav" x={-40} y={60} colour={GOLD} />
      <BetaLactam id="bla-amox2" x={-40} y={150} />
      <g id="bla-x" opacity={0}><path d="M160 186 l20 20 M180 186 l-20 20" stroke="white" strokeWidth={3} strokeLinecap="round" /></g>
    </>
  ),
  build: (tl) => {
    tl.to('#bla-amox', { x: 120, duration: 1.2, ease: 'power1.inOut' }, 0);
    tl.to('#bla-amox-l', { x: 90, duration: 1.2, ease: 'power1.inOut' }, 0);
    tl.to('#bla-enz', { x: 150, y: 150, duration: 0.7, ease: 'power2.out' }, 1.0);
    tl.to('#bla-amox', { x: 170, y: 150, duration: 0.3 }, 1.5);
    tl.to('#bla-amox-l', { opacity: 0, duration: 0.2 }, 1.5);
    tl.to('#bla-amox-a', { x: -14, y: 18, rotate: -50, duration: 0.5, ease: 'power2.out' }, 2.0);
    tl.to('#bla-amox-b', { x: 10, y: 26, rotate: 70, duration: 0.5, ease: 'power2.out' }, 2.0);
    tl.to('#bla-amox', { opacity: 0, duration: 0.5 }, 2.5);
    tl.to('#bla-enz', { x: 170, y: 160, duration: 0.4 }, 2.8);
    tl.to('#bla-clav', { x: 188, y: 160, duration: 1.0, ease: 'power2.out' }, 3.0);
    tl.to('#bla-enz', { opacity: 0.35, y: 175, duration: 0.5 }, 4.3);
    tl.to('#bla-clav', { y: 175, opacity: 0.6, duration: 0.5 }, 4.3);
    tl.fromTo('#bla-x', { opacity: 0, y: -10 }, { opacity: 0.9, y: -20, duration: 0.3 }, 4.5);
    tl.to('#bla-amox2', { x: 334, y: 150, duration: 1.3, ease: 'power1.inOut' }, 5.4);
    tl.to('#bla-pbp', { opacity: 0.4, duration: 0.3 }, 6.7);
    tl.to('#bla-amox2', { rotate: -10, duration: 0.2, ease: 'back.out(3)' }, 6.7);
    tl.to({}, { duration: 0.6 }, 7);
  },
};

/* ------------------------------------------------------------------ 3. Efflux pump */
const DRUGS = 6;
const efflux: Scene = {
  Stage: () => (
    <>
      <Label x={20} y={22} t="OUTSIDE" anchor="start" />
      <rect x={0} y={96} width={360} height={34} fill={PINK} opacity={0.22} />
      <rect x={0} y={96} width={360} height={2} fill={PINK} opacity={0.6} />
      <rect x={0} y={128} width={360} height={2} fill={PINK} opacity={0.6} />
      <g id="efx-pump">
        <rect x={160} y={70} width={40} height={30} rx={8} fill={TEAL} stroke="white" strokeWidth={1.2} />
        <rect x={166} y={98} width={28} height={34} rx={4} fill={TEAL} fillOpacity={0.8} stroke="white" strokeWidth={1.2} />
        <rect x={156} y={130} width={48} height={22} rx={10} fill={TEAL} stroke="white" strokeWidth={1.2} />
      </g>
      <g id="efx-pump2" opacity={0}>
        <rect x={270} y={70} width={40} height={30} rx={8} fill={TEAL} stroke="white" strokeWidth={1.2} />
        <rect x={276} y={98} width={28} height={34} rx={4} fill={TEAL} fillOpacity={0.8} stroke="white" strokeWidth={1.2} />
        <rect x={266} y={130} width={48} height={22} rx={10} fill={TEAL} stroke="white" strokeWidth={1.2} />
      </g>
      <Label x={180} y={168} t="PUMP" />
      <g id="efx-dna">
        <path d="M60 222 C90 200 120 244 150 222 S210 200 240 222 S300 244 320 222" fill="none" stroke={VIOLET} strokeWidth={3} />
        <path d="M60 222 C90 244 120 200 150 222 S210 244 240 222 S300 200 320 222" fill="none" stroke={BLUE} strokeWidth={3} opacity={0.7} />
      </g>
      <Label x={190} y={258} t="DNA + GYRASE, THE TARGET" />
      {Array.from({ length: DRUGS }, (_, i) => (
        <g key={i} id={`efx-d${i}`} transform={`translate(${40 + i * 52} 40)`}>
          <polygon points="0,-6 6,-2 6,5 0,8 -6,5 -6,-2" fill={GOLD} stroke="white" strokeWidth={1} />
        </g>
      ))}
      <Label x={20} y={196} t="DRUG INSIDE" anchor="start" />
      <rect x={20} y={202} width={60} height={5} rx={2.5} fill="var(--line)" />
      <rect id="efx-meter" x={20} y={202} width={60} height={5} rx={2.5} fill={GOLD} />
    </>
  ),
  build: (tl) => {
    tl.set('#efx-meter', { scaleX: 0, transformOrigin: '0% 50%' }, 0);
    for (let i = 0; i < DRUGS; i++) {
      const t = i * 0.55;
      tl.to(`#efx-d${i}`, { y: 150, duration: 0.7, ease: 'power1.in' }, t);
      tl.to('#efx-meter', { scaleX: i < 3 ? 0.35 : 0.2, duration: 0.3 }, t + 0.6);
      const pump = i >= 4 ? 290 : 180;
      tl.to(`#efx-d${i}`, { x: pump, y: 140, duration: 0.45, ease: 'power2.inOut' }, t + 0.75);
      tl.to(`#efx-d${i}`, { y: -10, opacity: 0, duration: 0.45, ease: 'power3.in' }, t + 1.25);
      tl.to('#efx-meter', { scaleX: 0.08, duration: 0.3 }, t + 1.4);
    }
    tl.to('#efx-pump', { scaleY: 1.06, yoyo: true, repeat: 7, duration: 0.25, transformOrigin: '50% 50%' }, 1.5);
    tl.to('#efx-pump2', { opacity: 1, duration: 0.4 }, 4.4);
    tl.to({}, { duration: 0.6 }, 5.2);
  },
};

/* ------------------------------------------------------------------ 4. Porin loss */
const PORX = [80, 180, 280];
const porin: Scene = {
  Stage: () => (
    <>
      <Label x={20} y={22} t="OUTSIDE PSEUDOMONAS" anchor="start" />
      <rect x={0} y={108} width={360} height={26} fill={PINK} opacity={0.3} />
      {PORX.map((x, i) => (
        <g key={x}>
          <rect x={x - 16} y={104} width={32} height={34} rx={6} fill="var(--sky)" stroke={TEAL} strokeWidth={2} />
          <rect id={`por-plug-${i}`} x={x - 16} y={104} width={32} height={34} rx={6} fill={PINK} opacity={0.9} />
        </g>
      ))}
      <Label x={180} y={160} t="OprD DOORS" />
      {[70, 150, 230, 300].map((x, i) => <g key={x}><Enzyme id={`por-pbp-${i}`} colour={BLUE} x={x} y={222} r={14} /></g>)}
      <Label x={180} y={262} t="PBPs" />
      {[0, 1, 2, 3, 4, 5].map((i) => <BetaLactam key={i} id={`por-m${i}`} x={PORX[i % 3] + (i > 2 ? 0 : 0)} y={-20} colour={GOLD} />)}
    </>
  ),
  build: (tl) => {
    tl.set('[id^="por-plug-"]', { scaleY: 0, transformOrigin: '50% 50%' }, 0);
    [0, 1, 2].forEach((i) => {
      const t = i * 0.45;
      tl.to(`#por-m${i}`, { y: 120, duration: 0.8, ease: 'power1.in' }, t);
      tl.to(`#por-m${i}`, { y: 222 + 20, x: [70, 150, 300][i], duration: 0.6, ease: 'power2.out' }, t + 0.8);
      tl.to(`#por-m${i}`, { opacity: 0, duration: 0.3 }, t + 1.6);
      tl.to(`#por-pbp-${[0, 1, 3][i]}`, { opacity: 0.4, duration: 0.3 }, t + 1.4);
    });
    tl.to('[id^="por-pbp-"]', { opacity: 1, duration: 0.4 }, 3.2);
    [0, 1, 2].forEach((i) => tl.to(`#por-plug-${i}`, { scaleY: 1, duration: 0.35, ease: 'back.out(2)' }, 3.5 + i * 0.15));
    [3, 4, 5].forEach((i, k) => {
      const t = 4.8 + k * 0.35;
      tl.to(`#por-m${i}`, { y: 85, duration: 0.6, ease: 'power1.in' }, t);
      tl.to(`#por-m${i}`, { y: 48, x: PORX[i % 3] + (k - 1) * 30, rotate: 140, opacity: 0.3, duration: 0.6, ease: 'power2.out' }, t + 0.6);
    });
    tl.to({}, { duration: 0.5 }, 6.6);
  },
};

/* ------------------------------------------------------------------ 5. Vancomycin vs VRE */
const vanco: Scene = {
  Stage: () => (
    <>
      <Label x={20} y={22} t="WALL BUILDING BLOCK" anchor="start" />
      <rect x={20} y={150} width={140} height={10} rx={5} fill={VIOLET} opacity={0.5} />
      {[0, 1, 2].map((i) => <circle key={i} cx={176 + i * 30} cy={155} r={11} fill={VIOLET} fillOpacity={0.7} stroke="white" strokeWidth={1.2} />)}
      <circle cx={266} cy={155} r={12} fill={TEAL} stroke="white" strokeWidth={1.4} />
      <circle cx={296} cy={155} r={12} fill={TEAL} stroke="white" strokeWidth={1.4} />
      <circle id="van-lac" cx={296} cy={155} r={12} fill={ROSE} stroke="white" strokeWidth={1.4} />
      <text x={266} y={186} textAnchor="middle" fontSize={9} fontFamily="'Chivo Mono', monospace" fill="var(--ink-soft)">D-Ala</text>
      <text id="van-tala" x={296} y={186} textAnchor="middle" fontSize={9} fontFamily="'Chivo Mono', monospace" fill="var(--ink-soft)">D-Ala</text>
      <text id="van-tlac" x={296} y={186} textAnchor="middle" fontSize={9} fontFamily="'Chivo Mono', monospace" fill={ROSE}>D-Lac</text>
      <g id="van-drug">
        <path d="M244 92 Q244 128 262 132 L300 132 Q318 128 318 92 L306 92 Q306 118 296 120 L266 120 Q256 118 256 92 Z" fill={GOLD} stroke="white" strokeWidth={1.4} />
        <text x={281} y={86} textAnchor="middle" fontSize={9} fontFamily="'Chivo Mono', monospace" fill="var(--ink-soft)">VANCOMYCIN</text>
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} id={`van-hb${i}`} x1={258 + i * 11} y1={132} x2={258 + i * 11} y2={143} stroke={GOLD} strokeWidth={2} strokeDasharray="2 2" />
        ))}
      </g>
      <g id="van-cross" opacity={0}><path d="M298 132 l8 8 M306 132 l-8 8" stroke={ROSE} strokeWidth={2.4} strokeLinecap="round" /></g>
      <Label id="van-count" x={180} y={232} t="5 HYDROGEN BONDS" />
      <Label id="van-count4" x={180} y={232} t="4 BONDS · ~1000× WEAKER" />
    </>
  ),
  build: (tl) => {
    tl.set('#van-lac, #van-tlac, #van-count4', { opacity: 0 }, 0);
    tl.set('[id^="van-hb"], #van-count', { opacity: 0 }, 0);
    tl.set('#van-drug', { y: -70, opacity: 0 }, 0);
    tl.to('#van-drug', { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }, 0.8);
    tl.to('[id^="van-hb"]', { opacity: 1, duration: 0.2, stagger: 0.1 }, 1.6);
    tl.to('#van-count', { opacity: 1, duration: 0.3 }, 1.8);
    tl.to('#van-drug', { y: -70, opacity: 0, duration: 0.5, ease: 'power2.in' }, 3.3);
    tl.to('#van-count', { opacity: 0, duration: 0.2 }, 3.3);
    tl.to('#van-lac, #van-tlac', { opacity: 1, duration: 0.4 }, 3.8);
    tl.to('#van-tala', { opacity: 0, duration: 0.4 }, 3.8);
    tl.to('#van-drug', { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 4.4);
    tl.to('#van-hb4', { opacity: 0, duration: 0.01 }, 4.4);
    tl.to('[id^="van-hb"]:not(#van-hb4)', { opacity: 1, duration: 0.2, stagger: 0.08 }, 5.0);
    tl.to('#van-cross', { opacity: 1, duration: 0.2 }, 5.2);
    tl.to('#van-count4', { opacity: 1, duration: 0.3 }, 5.2);
    tl.to('#van-drug, #van-cross', { y: -46, x: 18, rotate: 14, opacity: 0.25, duration: 0.9, ease: 'power2.in' }, 5.9);
    tl.to({}, { duration: 0.5 }, 6.8);
  },
};


/* ------------------------------------------------------------------ 6. KPC vs NDM */
/** Aztreonam: a monobactam, the β-lactam square on its own. */
function Mono({ id, x, y }: { id: string; x: number; y: number }) {
  return <g id={id} transform={`translate(${x} ${y})`}><rect x={-7} y={-7} width={14} height={14} rx={1.5} fill={BLUE} stroke="white" strokeWidth={1.2} /></g>;
}
function Avi({ id, x, y }: { id: string; x: number; y: number }) {
  return <g id={id} transform={`translate(${x} ${y})`}><polygon points="0,-7 6,-3.5 6,3.5 0,7 -6,3.5 -6,-3.5" fill={GOLD} stroke="white" strokeWidth={1.2} /></g>;
}
const carbapenemase: Scene = {
  Stage: () => (
    <>
      <Label x={20} y={22} t="KPC (SERINE ENZYME)" anchor="start" />
      <rect x={0} y={136} width={360} height={1} fill="var(--line)" />
      <Label x={20} y={158} t="NDM (ZINC METALLO-ENZYME)" anchor="start" />
      <Enzyme id="cpe-kpc" colour={ROSE} x={170} y={84} r={24} />
      <Enzyme id="cpe-ndm" colour={VIOLET} x={170} y={214} r={24} />
      <g><circle cx={158} cy={234} r={8} fill="white" stroke={VIOLET} /><text x={158} y={237} textAnchor="middle" fontSize={8} fontFamily="'Chivo Mono', monospace" fill={VIOLET}>Zn</text></g>
      <Enzyme id="cpe-pbp1" colour={BLUE} x={322} y={84} r={16} label="PBP" />
      <Enzyme id="cpe-pbp2" colour={BLUE} x={322} y={214} r={16} label="PBP" />
      <BetaLactam id="cpe-mem" x={-30} y={84} colour={TEAL} />
      <BetaLactam id="cpe-caz1" x={-30} y={84} colour={PINK} />
      <Avi id="cpe-avi1" x={-30} y={60} />
      <BetaLactam id="cpe-caz2" x={-30} y={214} colour={PINK} />
      <Avi id="cpe-avi2" x={-30} y={190} />
      <Mono id="cpe-azt" x={-30} y={214} />
      <Label x={60} y={128} t="MEM · CAZ · AVI" />
      <Label x={60} y={262} t="CAZ · AVI · AZT" />
    </>
  ),
  build: (tl) => {
    tl.to('#cpe-mem', { x: 192, duration: 1, ease: 'power2.out' }, 0);
    tl.to('#cpe-mem-a', { x: -12, y: 20, rotate: -60, duration: 0.4 }, 1.05);
    tl.to('#cpe-mem-b', { x: 10, y: 24, rotate: 60, duration: 0.4 }, 1.05);
    tl.to('#cpe-mem', { opacity: 0, duration: 0.3 }, 1.35);
    tl.to('#cpe-avi1', { x: 186, y: 84, duration: 0.7, ease: 'power2.out' }, 1.6);
    tl.to('#cpe-kpc', { opacity: 0.35, duration: 0.3 }, 2.25);
    tl.to('#cpe-caz1', { x: 300, duration: 0.9, ease: 'power1.inOut' }, 2.2);
    tl.to('#cpe-pbp1', { opacity: 0.4, duration: 0.3 }, 3.0);
    tl.to('#cpe-avi2', { x: 180, y: 206, duration: 0.6, ease: 'power2.out' }, 3.2);
    tl.to('#cpe-avi2', { x: 150, y: 168, rotate: 160, opacity: 0.3, duration: 0.5, ease: 'power2.out' }, 3.8);
    tl.to('#cpe-caz2', { x: 192, duration: 0.7, ease: 'power2.out' }, 3.4);
    tl.to('#cpe-caz2-a', { x: -12, y: 18, rotate: -60, duration: 0.4 }, 4.1);
    tl.to('#cpe-caz2-b', { x: 10, y: 22, rotate: 60, duration: 0.4 }, 4.1);
    tl.to('#cpe-caz2', { opacity: 0, duration: 0.3 }, 4.4);
    tl.to('#cpe-azt', { x: 192, y: 214, duration: 0.6, ease: 'power1.in' }, 4.8);
    tl.to('#cpe-ndm', { rotate: 8, yoyo: true, repeat: 3, duration: 0.08, transformOrigin: '50% 50%' }, 5.3);
    tl.to('#cpe-azt', { x: 302, duration: 0.6, ease: 'power2.out' }, 5.5);
    tl.to('#cpe-pbp2', { opacity: 0.4, duration: 0.3 }, 6.1);
    tl.to({}, { duration: 0.5 }, 6.4);
  },
};

export const scenes: Record<string, Scene> = { pbp, betalactamase, efflux, porin, vanco, carbapenemase };
