import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { drugById, orgById } from '../data';
import { aware } from '../design/tokens';
import { spring, ease } from '../design/motion';
import { useReducedMotion } from '../systems/motionPrefs';
import { haptic, sfx } from '../systems/feedback';
import { useNav } from '../store/nav';
import { useGame } from '../store/game';
import { Pressable } from '../components/Pressable';
import { CloseIcon } from '../components/Icons';
import { BugBack, BugFront, DrugBack, DrugFront } from './CardFaces';
import { useTilt } from './useTilt';

/** The card, big: it morphs out of the grid (shared layoutId), tilts with a holo sheen and flips on a spring. */
export function CardDetail() {
  const detail = useNav((s) => s.detail);
  const openDetail = useNav((s) => s.openDetail);
  const openTheatre = useNav((s) => s.openTheatre);
  const bugs = useGame((s) => s.bugs);
  const seen = useGame((s) => s.drugsSeen);
  const [flipped, setFlipped] = useState(false);
  const [nope, setNope] = useState(0);
  const reduced = useReducedMotion();
  const tilt = useTilt();

  useEffect(() => setFlipped(false), [detail?.id]);

  const owned = detail ? (detail.kind === 'bug' ? !!bugs[detail.id] : !!seen[detail.id]) : false;
  const goTo = (kind: 'bug' | 'drug', id: string) => {
    const ok = kind === 'bug' ? bugs[id] : seen[id];
    if (!ok) { setNope((n) => n + 1); haptic(20); return; }
    openDetail({ kind, id });
  };
  const close = () => openDetail(null);

  return (
    <AnimatePresence>
      {detail && (
        <motion.div key="wrap" className="fixed inset-0 z-[55] flex flex-col items-center justify-center px-5" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2, ease: ease.exit } }} onClick={close} />
          {owned ? (
            <motion.div
              key={`${detail.kind}-${detail.id}`}
              layoutId={`card-${detail.kind}-${detail.id}`}
              className="relative w-full max-w-[320px]"
              style={{ aspectRatio: '310 / 450', perspective: 1100 }}
              transition={spring.default}
            >
              <motion.div
                className="relative h-full w-full"
                style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY, transformStyle: 'preserve-3d' }}
                {...tilt.handlers}
                onPointerDown={tilt.askGyro}
              >
                <motion.div
                  className="relative h-full w-full"
                  style={{ transformStyle: 'preserve-3d' }}
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={reduced ? { duration: 0 } : spring.playful}
                >
                  <Face>
                    {detail.kind === 'bug'
                      ? <BugFront o={orgById[detail.id]} big />
                      : <DrugFront d={drugById[detail.id]} big onTheatre={openTheatre} />}
                    <Sheen tilt={tilt} accent={detail.kind === 'drug' ? aware[drugById[detail.id].aware] : '#e2a946'} />
                  </Face>
                  <Face back>
                    {detail.kind === 'bug'
                      ? <BugBack o={orgById[detail.id]} onDrug={(id) => goTo('drug', id)} onTheatre={openTheatre} />
                      : <DrugBack d={drugById[detail.id]} onBug={(id) => goTo('bug', id)} />}
                  </Face>
                </motion.div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div layoutId={`card-${detail.kind}-${detail.id}`} className="glass-strong relative grid w-full max-w-[320px] place-items-center rounded-[28px] p-8 text-center" style={{ aspectRatio: '310 / 450' }}>
              <p className="text-[18px] text-ink">Locked</p>
              <p className="mt-1 text-[13.5px] text-ink-soft">{detail.kind === 'bug' ? 'Cover it with a wave on the Map to collect it.' : 'Fire it on the Map to collect it.'}</p>
            </motion.div>
          )}
          <motion.div className="relative mt-4 flex gap-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.15, duration: 0.3, ease: ease.enter }}>
            {owned && (
              <Pressable onClick={() => { setFlipped((f) => !f); sfx.tick(); }} className="lit rounded-full px-5 py-2.5 text-[14px] font-medium">
                {flipped ? 'Front' : 'Flip'}
              </Pressable>
            )}
            <Pressable onClick={close} aria-label="Close card" className="glass-strong grid h-11 w-11 place-items-center rounded-full text-ink"><CloseIcon width={20} height={20} /></Pressable>
          </motion.div>
          <AnimatePresence>
            {nope > 0 && (
              <motion.p key={nope} className="relative mt-2 text-[12.5px] text-white" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: [0, -5, 5, 0] }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                Not collected yet. Find it on the Map.
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Face({ children, back = false }: { children: React.ReactNode; back?: boolean }) {
  return (
    <div
      className="glass-strong absolute inset-0 overflow-hidden rounded-[28px] p-5"
      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: back ? 'rotateY(180deg)' : undefined, boxShadow: 'var(--shadow), inset 0 0 0 1.5px rgba(226,169,70,0.55)' }}
    >
      {children}
    </div>
  );
}

function Sheen({ tilt, accent }: { tilt: ReturnType<typeof useTilt>; accent: string }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute -inset-y-4 -left-1/2 w-[200%] mix-blend-soft-light"
      style={{
        x: tilt.sheenX,
        opacity: tilt.sheenOpacity,
        background: `linear-gradient(110deg, transparent 25%, rgba(255,140,210,0.55) 38%, rgba(140,230,255,0.6) 46%, ${accent}99 53%, rgba(255,245,170,0.55) 60%, transparent 72%)`,
      }}
    />
  );
}
