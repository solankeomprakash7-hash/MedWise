import { AnimatePresence, motion } from 'framer-motion';
import { memo } from 'react';
import { BugCharacter, type BugMood } from '../components/BugCharacter';
import { Typewriter } from '../components/Typewriter';
import type { CoverKind, Organism } from '../data';
import { spring } from '../design/motion';
import { tapFeedback } from '../systems/feedback';

export const COMPARE = { a: '#3f8fd6', b: '#e2a946' } as const;
export const SIZE = 40;

export interface BugView {
  single?: { kind: CoverKind; mechanism?: string; hex: string };
  compare?: { a?: CoverKind; b?: CoverKind };
  guess?: { picked: boolean; verdict?: 'right' | 'wrong' | 'missed' | 'ok' };
  dimAll?: boolean;
}

interface Props {
  org: Organism;
  x: number;
  y: number;
  view: BugView;
  stamp: number; // changes on every new wave, to replay one-shot animations
  onTap: (id: string) => void;
  showLabel: boolean;
}

function moodOf(v: BugView): BugMood {
  if (v.guess?.verdict === 'right') return 'cheer';
  const k = v.single?.kind;
  if (k === 'covered') return 'hit';
  if (k === 'resistant') return 'shield';
  if (k === 'none') return 'ghost';
  if (k === 'variable') return 'variable';
  if (v.compare) {
    const { a, b } = v.compare;
    if (a === 'covered' || b === 'covered') return 'hit';
    if (a === 'resistant' || b === 'resistant') return 'shield';
    if (a || b) return 'ghost';
  }
  return 'idle';
}

/** One organism on the map, reacting to whatever wave last reached it. */
export const BugNode = memo(function BugNode({ org, x, y, view, stamp, onTap, showLabel }: Props) {
  const s = view.single;
  const c = view.compare;
  const mood = moodOf(view);
  const covered = s?.kind === 'covered';
  const ghost = s?.kind === 'none' || (c && (c.a || c.b) && c.a !== 'covered' && c.b !== 'covered' && c.a !== 'variable' && c.b !== 'variable');
  const onlyA = c && c.a === 'covered' && c.b !== 'covered' && c.b !== undefined;
  const onlyB = c && c.b === 'covered' && c.a !== 'covered';
  const both = c && c.a === 'covered' && c.b === 'covered';
  const glowHex = s ? s.hex : onlyA || (c?.a === 'covered' && c.b === undefined) ? COMPARE.a : onlyB ? COMPARE.b : both ? COMPARE.a : null;
  const glowOn = covered || both || onlyA || onlyB || (c?.a === 'covered' && c.b === undefined);
  const variable = s?.kind === 'variable' || (c && (c.a === 'variable' || c.b === 'variable') && !glowOn);
  const verdict = view.guess?.verdict;

  return (
    <div
      className="absolute"
      style={{ left: x - SIZE / 2, top: y - SIZE / 2, width: SIZE, height: SIZE }}
    >
      {/* steady glow: opacity only */}
      <motion.div
        className="pointer-events-none absolute -inset-3 rounded-full"
        style={{ background: `radial-gradient(circle, ${glowHex ?? '#ffffff'}66 0%, ${glowHex ?? '#ffffff'}00 70%)` }}
        initial={false}
        animate={{ opacity: glowOn ? 1 : variable ? 0.35 : 0 }}
        transition={{ duration: 0.3 }}
      />
      {/* both-drugs ring in compare */}
      {both && <div className="pointer-events-none absolute -inset-1 rounded-full" style={{ boxShadow: `0 0 0 2px ${COMPARE.a}, 0 0 0 4px ${COMPARE.b}` }} />}
      {/* compare: bugs only one drug covers pulse */}
      {(onlyA || onlyB) && (
        <motion.div
          key={`p${stamp}`}
          className="pointer-events-none absolute -inset-1 rounded-full"
          style={{ boxShadow: `0 0 0 2.5px ${onlyA ? COMPARE.a : COMPARE.b}` }}
          animate={{ scale: [1, 1.35, 1], opacity: [1, 0.2, 1] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {/* outline flash on a covered hit */}
      {covered && (
        <motion.div
          key={`f${stamp}`}
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ boxShadow: `0 0 0 2px ${s!.hex}` }}
          initial={{ scale: 0.8, opacity: 1 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
      {/* resistance hex-shield */}
      <AnimatePresence>
        {s?.kind === 'resistant' && (
          <motion.svg
            key={`s${stamp}`}
            viewBox="-30 -30 60 60"
            className="pointer-events-none absolute -inset-2.5"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={spring.playful}
          >
            <path d="M0 -27 L23.4 -13.5 L23.4 13.5 L0 27 L-23.4 13.5 L-23.4 -13.5Z" fill="rgba(160,200,255,0.16)" stroke="rgba(170,205,255,0.9)" strokeWidth={1.4} />
            <path d="M0 -27 L23.4 -13.5 L23.4 13.5 L0 27 L-23.4 13.5 L-23.4 -13.5Z" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={0.6} transform="scale(0.82)" />
          </motion.svg>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={org.name}
        className="relative grid h-full w-full place-items-center rounded-full"
        onPointerDown={tapFeedback}
        onClick={() => onTap(org.id)}
        whileTap={{ scale: 0.92 }}
        initial={false}
        animate={
          verdict === 'wrong'
            ? { x: [0, -5, 5, -4, 4, 0], opacity: 1, scale: 1 }
            : {
                x: 0,
                opacity: view.dimAll ? 0.35 : ghost ? 0.3 : 1,
                scaleX: covered ? [1, 1.16, 0.97, 1.04] : 1,
                scaleY: covered ? [1, 0.76, 1.06, 0.9] : 1,
              }
        }
        transition={covered ? { duration: 0.55, times: [0, 0.3, 0.65, 1] } : { duration: 0.35 }}
      >
        <BugCharacter look={org} mood={mood} size={SIZE} />
        {variable && (
          <motion.span
            key={`v${stamp}`}
            className="label absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-watch text-[9px] text-navy"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.3, 1] }}
            transition={{ duration: 0.4 }}
          >
            ?
          </motion.span>
        )}
      </motion.button>

      {view.guess?.picked && !verdict && (
        <motion.div
          className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-dashed border-teal"
          initial={{ scale: 1.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={spring.playful}
        />
      )}
      {verdict === 'missed' && (
        <motion.div
          className="pointer-events-none absolute -inset-2 rounded-full"
          style={{ boxShadow: '0 0 0 2px #2E9E6A, 0 0 18px 4px #2E9E6A88' }}
          animate={{ opacity: [0, 1, 0.6, 1] }}
          transition={{ duration: 1.2 }}
        />
      )}

      {showLabel && (
        <span className="pointer-events-none absolute top-full left-1/2 -mt-0.5 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] leading-none text-ink-soft">
          {org.tag}
        </span>
      )}
      {s?.kind === 'resistant' && s.mechanism && (
        <motion.span
          key={`m${stamp}`}
          className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy/90 px-1.5 py-0.5 font-mono text-[8.5px] text-white"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ delay: 2.6, duration: 0.5 }}
        >
          <Typewriter text={s.mechanism} delay={150} />
        </motion.span>
      )}
    </div>
  );
});
