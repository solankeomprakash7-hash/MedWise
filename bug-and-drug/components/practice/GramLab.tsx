'use client';
/* Gram Stain Lab: stain a virtual slide step by step, choose how long to decolourise, then read the result.
   Over- or under-decolourising produces the classic artefacts. Animated SVG; static under "reduce motion". */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Button, cx } from '../ui';

export type LabOrganism = { id: string; short: string; name: string; gram: 'positive' | 'negative'; shape: string };
type Morph = 'clusters' | 'chains' | 'diplococci' | 'rods' | 'coccobacilli' | 'curved' | 'branching';
const MORPH_LABEL: Record<Morph, string> = {
  clusters: 'Cocci in clusters', chains: 'Cocci in chains', diplococci: 'Cocci in pairs (diplococci)',
  rods: 'Rods (bacilli)', coccobacilli: 'Coccobacilli', curved: 'Curved or spiral rods', branching: 'Branching filaments',
};
const READ_OPTIONS: Morph[] = ['clusters', 'chains', 'diplococci', 'rods', 'coccobacilli', 'curved', 'branching'];

export function morphOf(shape: string): Morph {
  const s = shape.toLowerCase();
  if (s.includes('branching')) return 'branching';
  if (s.includes('coccobacill')) return 'coccobacilli';
  if (s.includes('curved') || s.includes('spiral') || s.includes('s-shaped')) return 'curved';
  if (s.includes('cluster')) return 'clusters';
  if (s.includes('chain')) return 'chains';
  if (s.includes('diplococ') || s.includes('pairs')) return 'diplococci';
  if (s.includes('cocci')) return 'clusters';
  return 'rods';
}
/** Organisms a Gram stain can show: not acid-fast, intracellular-only, wall-less or spirochaetes. */
export const stainable = (shape: string) => !/acid-fast|intracellular|no cell wall|spirochaete/i.test(shape);

const REAGENTS = [
  { id: 'cv', name: 'Crystal violet', colour: '#4b2a86', note: 'The primary stain: every cell turns purple.' },
  { id: 'iodine', name: 'Gram’s iodine', colour: '#6b4a2a', note: 'The mordant: it locks crystal violet into a large complex inside every cell.' },
  { id: 'decol', name: 'Decolouriser', colour: '#c9d6de', note: 'Alcohol or acetone. Thick peptidoglycan walls hold the complex; thin Gram-negative walls let it wash out.' },
  { id: 'saf', name: 'Safranin', colour: '#c43c6b', note: 'The counterstain: colourless Gram-negative cells turn pink.' },
] as const;
type RId = (typeof REAGENTS)[number]['id'];
const PURPLE = '#4b2a86', PINK = '#d4587e', BLANK = '#efe8da';

function rand(seed: number) { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

function Cells({ morph, fill, seed, reduce }: { morph: Morph; fill: string; seed: number; reduce: boolean | null }) {
  const shapes = useMemo(() => {
    const r = rand(seed);
    const out: { kind: 'c' | 'r' | 'p'; x: number; y: number; a: number; w?: number; d?: string }[] = [];
    const groups = 7;
    for (let g = 0; g < groups; g++) {
      const cx0 = 40 + r() * 160, cy0 = 40 + r() * 160, a = r() * 180;
      if (morph === 'clusters') for (let k = 0; k < 7; k++) out.push({ kind: 'c', x: cx0 + (r() - 0.5) * 22, y: cy0 + (r() - 0.5) * 22, a: 0 });
      else if (morph === 'chains') for (let k = 0; k < 6; k++) out.push({ kind: 'c', x: cx0 + k * 9 * Math.cos(a / 57.3) + Math.sin(k) * 2, y: cy0 + k * 9 * Math.sin(a / 57.3), a: 0 });
      else if (morph === 'diplococci') { out.push({ kind: 'c', x: cx0, y: cy0, a: 0 }); out.push({ kind: 'c', x: cx0 + 8.5 * Math.cos(a / 57.3), y: cy0 + 8.5 * Math.sin(a / 57.3), a: 0 }); }
      else if (morph === 'rods') for (let k = 0; k < 2; k++) out.push({ kind: 'r', x: cx0 + (r() - 0.5) * 40, y: cy0 + (r() - 0.5) * 40, a: r() * 180, w: 18 });
      else if (morph === 'coccobacilli') for (let k = 0; k < 3; k++) out.push({ kind: 'r', x: cx0 + (r() - 0.5) * 40, y: cy0 + (r() - 0.5) * 40, a: r() * 180, w: 10 });
      else if (morph === 'curved') for (let k = 0; k < 2; k++) { const x = cx0 + (r() - 0.5) * 40, y = cy0 + (r() - 0.5) * 40; out.push({ kind: 'p', x, y, a: r() * 180, d: 'M-9 0 Q-4 -6 0 0 T9 0' }); }
      else for (let k = 0; k < 1; k++) out.push({ kind: 'p', x: cx0, y: cy0, a: a, d: 'M-16 0 L0 0 L8 -8 M0 0 L12 6 L20 4' });
    }
    return out;
  }, [morph, seed]);
  const t = { duration: reduce ? 0 : 0.9 };
  return (
    <g>
      {shapes.map((s, i) => s.kind === 'c'
        ? <motion.circle key={i} cx={s.x} cy={s.y} r="4.4" animate={{ fill }} transition={t} stroke="#00000026" strokeWidth="0.6" />
        : s.kind === 'r'
          ? <motion.rect key={i} x={s.x - s.w! / 2} y={s.y - 3} width={s.w} height="6" rx="3" transform={`rotate(${s.a} ${s.x} ${s.y})`} animate={{ fill }} transition={t} stroke="#00000026" strokeWidth="0.6" />
          : <motion.path key={i} d={s.d} transform={`translate(${s.x} ${s.y}) rotate(${s.a})`} fill="none" strokeWidth="3.2" strokeLinecap="round" animate={{ stroke: fill }} transition={t} />)}
    </g>
  );
}

export function GramLab({ organisms }: { organisms: LabOrganism[] }) {
  const pool = useMemo(() => organisms.filter((o) => stainable(o.shape)), [organisms]);
  const [n, setN] = useState(0);
  const [order, setOrder] = useState(() => pool.map((_, i) => i));
  useEffect(() => { setOrder((o) => [...o].sort(() => Math.random() - 0.5)); }, []);
  const org = pool[order[n % order.length]];
  const morph = morphOf(org.shape);
  const [done, setDone] = useState<RId[]>([]);
  const [secs, setSecs] = useState(8);
  const [decolTime, setDecolTime] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [gramGuess, setGramGuess] = useState<string | null>(null);
  const [shapeGuess, setShapeGuess] = useState<Morph | null>(null);
  const reduce = useReducedMotion();

  const under = decolTime !== null && decolTime < 3;
  const overdone = decolTime !== null && decolTime > 20;
  const fill = (() => {
    if (!done.includes('cv')) return BLANK;
    if (!done.includes('decol')) return PURPLE;
    const keepsPurple = (org.gram === 'positive' && !overdone) || (org.gram === 'negative' && under);
    if (keepsPurple) return PURPLE;
    return done.includes('saf') ? PINK : BLANK;
  })();
  const stained = done.length === 4;
  const artefact = stained && (under || overdone);

  const apply = (id: RId) => {
    const next = REAGENTS[done.length]?.id;
    if (id !== next) {
      const want = REAGENTS.find((r) => r.id === next)!;
      setMsg(done.includes(id) ? `${REAGENTS.find((r) => r.id === id)!.name} is already on the slide.` : `Not yet: ${want.name} comes next.`);
      return;
    }
    if (id === 'decol') setDecolTime(secs);
    setDone([...done, id]);
    setMsg(REAGENTS.find((r) => r.id === id)!.note);
  };
  const restain = () => { setDone([]); setDecolTime(null); setMsg(''); setGramGuess(null); setShapeGuess(null); };
  const nextSlide = () => {
    restain();
    if ((n + 1) % order.length === 0) setOrder((o) => [...o].sort(() => Math.random() - 0.5));
    setN((x) => x + 1);
  };

  const correct = gramGuess === org.gram && shapeGuess === morph;
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <figure className="mx-auto w-full max-w-[26rem]">
        <svg viewBox="0 0 240 240" className="w-full" role="img" aria-label={stained ? `Stained slide: ${fill === PURPLE ? 'purple' : 'pink'} ${MORPH_LABEL[morph].toLowerCase()}` : 'Microscope field'}>
          <defs>
            <radialGradient id="field" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#fffdf7" /><stop offset="85%" stopColor="#f1ead9" /><stop offset="100%" stopColor="#d9ccb0" /></radialGradient>
            <clipPath id="lens"><circle cx="120" cy="120" r="112" /></clipPath>
          </defs>
          <rect width="240" height="240" fill="#1c1a17" />
          <circle cx="120" cy="120" r="112" fill="url(#field)" />
          <g clipPath="url(#lens)"><Cells morph={morph} fill={fill} seed={n * 31 + 7} reduce={reduce} /></g>
          <circle cx="120" cy="120" r="112" fill="none" stroke="#000" strokeWidth="2" />
        </svg>
        <figcaption className="label mt-2 text-center !text-[0.56rem] text-muted">Oil immersion · ×1000 · slide {n + 1}</figcaption>
      </figure>

      <div>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {REAGENTS.map((r, i) => {
            const on = done.includes(r.id);
            return (
              <li key={r.id}>
                <button type="button" onClick={() => apply(r.id)} disabled={stained}
                  className={cx('flex min-h-20 w-full flex-col items-center justify-center gap-1.5 border px-2 py-2 text-center transition-colors', on ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-cream-raised hover:border-ink', stained && 'cursor-default')}>
                  <span className="size-5 rounded-full border border-black/20" style={{ background: r.colour }} aria-hidden />
                  <span className="text-[0.95rem] leading-tight">{r.name}</span>
                  <span className="label !text-[0.5rem] opacity-70">{on ? 'Done' : `Step ${i + 1}?`}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {done.length === 2 && (
          <label className="mt-4 block border border-rule bg-cream-raised p-3">
            <span className="label !text-[0.58rem] text-muted">Decolourise for <strong className="text-ink">{secs} seconds</strong></span>
            <input type="range" min={1} max={30} value={secs} onChange={(e) => setSecs(Number(e.target.value))} className="mt-2 block w-full accent-[var(--color-red)]" aria-label="Decolourising time in seconds" />
          </label>
        )}
        <p className="mt-4 min-h-12 text-[1.02rem] leading-snug text-ink-soft" aria-live="polite">{msg || 'Apply the reagents in the right order. Tap a bottle.'}</p>

        {artefact && (
          <div className="mt-4 border-l-[3px] border-red bg-red-wash/50 px-4 py-3" role="status">
            <p className="label !text-[0.6rem] text-red">{overdone ? 'Over-decolourised' : 'Under-decolourised'}</p>
            <p className="mt-1">{overdone
              ? `At ${decolTime} seconds the alcohol stripped the dye even from thick walls. ${org.gram === 'positive' ? 'These Gram-positive cells now look pink: a false Gram-negative.' : 'Gram-negatives look right, but Gram-positives on this slide would turn pink too.'}`
              : `At ${decolTime} seconds the dye did not wash out. ${org.gram === 'negative' ? 'These Gram-negative cells still look purple: a false Gram-positive.' : 'Gram-positives look right, but Gram-negatives on this slide would stay purple too.'}`}
              {' '}Most protocols decolourise for about 5–15 seconds, until the run-off is clear.</p>
            <Button className="mt-3" variant="secondary" onClick={restain}><RotateCcw className="size-4" aria-hidden /> Stain a fresh smear</Button>
          </div>
        )}

        {stained && !artefact && (
          <div className="mt-4 border-2 border-ink bg-cream-raised p-4">
            <p className="font-display text-xl">Read your slide</p>
            <p className="label mt-3 !text-[0.58rem] text-muted">Gram reaction</p>
            <div className="mt-1 flex gap-2">
              {['positive', 'negative'].map((g) => (
                <button key={g} type="button" onClick={() => setGramGuess(g)} aria-pressed={gramGuess === g}
                  className={cx('label min-h-11 flex-1 border px-3 !text-[0.6rem]', gramGuess === g ? 'border-ink bg-ink text-cream' : 'border-rule-strong hover:border-ink')}>Gram-{g}</button>
              ))}
            </div>
            <p className="label mt-3 !text-[0.58rem] text-muted">Shape and arrangement</p>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {READ_OPTIONS.map((m) => (
                <button key={m} type="button" onClick={() => setShapeGuess(m)} aria-pressed={shapeGuess === m}
                  className={cx('min-h-11 border px-2 text-left text-[0.95rem] leading-tight', shapeGuess === m ? 'border-ink bg-ink text-cream' : 'border-rule-strong hover:border-ink')}>{MORPH_LABEL[m]}</button>
              ))}
            </div>
            {gramGuess && shapeGuess && (
              <motion.div initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cx('mt-4 border-l-[3px] px-4 py-3', correct ? 'border-green bg-green/5' : 'border-red bg-red-wash/50')} role="status">
                <p className={cx('label !text-[0.6rem]', correct ? 'text-green' : 'text-red')}>{correct ? 'Correct reading' : 'Not quite'}</p>
                <p className="mt-1">This was <Link href={`/reference/organisms/${org.id}`} className="font-medium underline underline-offset-4 hover:text-red"><em>{org.name}</em></Link>: Gram-{org.gram}, {org.shape.toLowerCase()}.
                  {!correct && gramGuess !== org.gram && ` ${org.gram === 'positive' ? 'Purple' : 'Pink'} means Gram-${org.gram}.`}
                  {!correct && shapeGuess !== morph && ` The arrangement is ${MORPH_LABEL[morph].toLowerCase()}.`}</p>
                <Button className="mt-3" onClick={nextSlide}>Next slide</Button>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
