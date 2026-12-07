import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { drugById, orgById } from '../data';
import { ease, spring } from '../design/motion';
import { useGame, type Unlock } from '../store/game';
import { useNav } from '../store/nav';
import { useReducedMotion, isLowPower } from '../systems/motionPrefs';
import { haptic, sfx } from '../systems/feedback';
import { BugCharacter } from '../components/BugCharacter';
import { DrugToken } from '../components/AwareChip';
import { useUnderIntro } from '../systems/introContext';

/**
 * A newly collected card drops in from above, lands with a squash-and-stretch and bursts gold.
 * Unlocks are gathered for a moment, so one wave that collects six bugs shows one card and "+5".
 */
export function UnlockDrop() {
  const queue = useGame((s) => s.queue);
  const underIntro = useUnderIntro();
  const [show, setShow] = useState<{ first: Unlock; more: number } | null>(null);
  const timer = useRef<number>();
  const reduced = useReducedMotion();
  const go = useNav((s) => s.go);
  const openDetail = useNav((s) => s.openDetail);

  useEffect(() => {
    window.clearTimeout(timer.current);
    if (!queue.length || show || underIntro) return;
    timer.current = window.setTimeout(() => {
      const q = useGame.getState().queue;
      if (!q.length) return;
      setShow({ first: q[0], more: q.length - 1 });
      useGame.setState({ queue: [] });
      haptic(25);
      window.setTimeout(() => sfx.chime(), 420);
    }, 1300);
    return () => window.clearTimeout(timer.current);
  }, [queue, show, underIntro]);

  useEffect(() => {
    if (!show) return;
    const id = window.setTimeout(() => setShow(null), 3200);
    return () => window.clearTimeout(id);
  }, [show]);

  const u = show?.first;
  const sparks = isLowPower() ? 8 : 16;
  return (
    <AnimatePresence>
      {show && u && (
        <motion.div
          key={`${u.kind}-${u.id}`}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center"
          onClick={() => setShow(null)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: ease.exit } }}
        >
          <div className="absolute inset-0 bg-navy/35" />
          <motion.p className="label relative mb-3 text-[11px] text-white" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            New card collected
          </motion.p>
          <div className="relative">
            {!reduced &&
              Array.from({ length: sparks }, (_, i) => {
                const a = (i / sparks) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    className="absolute bottom-2 left-1/2 h-2 w-2 rounded-full"
                    style={{ background: i % 3 ? '#e2a946' : '#f6dc9a' }}
                    initial={{ x: 0, y: 0, opacity: 0, scale: 0.6 }}
                    animate={{ x: Math.cos(a) * (90 + (i % 4) * 18), y: Math.sin(a) * 70 - 30, opacity: [0, 1, 0], scale: 1 }}
                    transition={{ delay: 0.42, duration: 0.9, ease: ease.enter }}
                  />
                );
              })}
            <motion.div
              className="glass-strong relative flex h-[210px] w-[150px] flex-col items-center justify-center gap-2 rounded-[22px] p-3"
              style={{ boxShadow: 'var(--shadow), inset 0 0 0 1.5px rgba(226,169,70,0.8), 0 0 40px -6px rgba(226,169,70,0.7)', originY: 1 }}
              initial={reduced ? { opacity: 0 } : { y: -460, rotate: -10 }}
              animate={reduced ? { opacity: 1 } : { y: 0, rotate: 0, scaleY: [1, 1, 0.84, 1.05, 1], scaleX: [1, 1, 1.12, 0.97, 1] }}
              transition={reduced ? { duration: 0.2 } : { y: spring.playful, rotate: spring.playful, scaleY: { duration: 0.8, times: [0, 0.45, 0.6, 0.8, 1] }, scaleX: { duration: 0.8, times: [0, 0.45, 0.6, 0.8, 1] } }}
            >
              {u.kind === 'bug' ? <BugCharacter look={orgById[u.id]} size={84} mood="cheer" /> : <DrugToken abbr={drugById[u.id].abbr} group={drugById[u.id].aware} size={80} />}
              <p className="text-center text-[15px] font-medium leading-tight text-ink">{u.kind === 'bug' ? orgById[u.id].short : drugById[u.id].name}</p>
            </motion.div>
          </div>
          <motion.div className="relative mt-4 flex items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            {show.more > 0 && <span className="text-[13px] text-white">+{show.more} more</span>}
            <button
              type="button"
              className="lit rounded-full px-4 py-2 text-[13px] font-medium"
              onClick={(e) => { e.stopPropagation(); setShow(null); go('cards'); openDetail({ kind: u.kind, id: u.id }); }}
            >
              View card
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
