import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import type { Mcq } from './content';
import { spring } from '../design/motion';
import { haptic, sfx } from '../systems/feedback';
import { useSrs } from '../store/srs';
import { Pressable } from '../components/Pressable';
import { GlossText } from '../components/Gloss';
import { SlotNumber } from '../components/SlotNumber';

/** Single-best-answer quiz: pick, see why, next. Misses feed the spaced-repetition store. */
export function Quiz({ items, onDone }: { items: Mcq[]; onDone: (right: number, total: number) => void }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const grade = useSrs((s) => s.grade);
  if (!items.length) return <p className="px-5 pb-6 text-ink-soft">No questions here yet.</p>;
  if (i >= items.length) {
    const good = right / items.length >= 0.7;
    return (
      <div className="flex flex-col items-center gap-2 px-5 pb-5 text-center">
        <p className="label text-[10px] text-ink-soft">Score</p>
        <div className="flex items-end gap-1"><SlotNumber value={right} className="text-[52px] font-light text-ink" /><span className="mb-3 font-mono text-[16px] text-ink-soft">/ {items.length}</span></div>
        <p className="text-[15px] text-ink">{good ? 'Exam-ready on this one.' : 'Missed ones come back in your drill. Try again tomorrow.'}</p>
        <Pressable onClick={() => onDone(right, items.length)} className="lit mt-2 w-full rounded-full py-3 text-[15px] font-medium">Done</Pressable>
      </div>
    );
  }
  const q = items[i];
  const answered = pick != null;
  const choose = (k: number) => {
    if (answered) return;
    setPick(k);
    const ok = k === q.answer;
    grade(`mcq:${q.id}`, ok ? 4 : 2);
    if (ok) { setRight((r) => r + 1); sfx.tick(); haptic(12); } else haptic([10, 40, 10]);
  };
  return (
    <div className="flex flex-col gap-3 px-5 pb-4">
      <div className="flex gap-1" aria-label={`Question ${i + 1} of ${items.length}`}>
        {items.map((_, k) => <span key={k} className={`h-1 flex-1 rounded-full ${k < i ? 'lit' : k === i ? 'bg-teal/50' : 'bg-line'}`} />)}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24, transition: { duration: 0.15 } }} transition={spring.default} className="flex flex-col gap-2">
          <p className="text-[17px] leading-snug text-ink">{q.stem}</p>
          {q.options.map((o, k) => {
            const isAns = k === q.answer, mine = k === pick;
            const ring = !answered ? '' : isAns ? 'ring-2 ring-[#2E9E6A]' : mine ? 'ring-2 ring-rose' : 'opacity-55';
            return (
              <motion.div key={k} animate={answered && mine && !isAns ? { x: [0, -6, 6, -4, 4, 0] } : {}} transition={{ duration: 0.4 }}>
                <Pressable onClick={() => choose(k)} disabled={answered} className={`glass flex w-full items-center gap-3 rounded-[18px] px-3.5 py-3 text-left ${ring}`}>
                  <span className="font-mono text-[12px] text-ink-soft">{'ABCD'[k]}</span>
                  <span className="text-[14.5px] leading-snug text-ink">{o}</span>
                </Pressable>
              </motion.div>
            );
          })}
          {answered && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring.default} className="flex flex-col gap-1.5 pt-1">
              <p className={`text-[16px] ${pick === q.answer ? 'text-ok' : 'text-rose'}`}>{pick === q.answer ? 'Correct.' : `Answer: ${'ABCD'[q.answer]}. ${q.options[q.answer]}.`}</p>
              <p className="text-[14.5px] leading-snug text-ink"><GlossText text={q.why} /></p>
              <p className="font-mono text-[10.5px] text-ink-soft">{q.source}</p>
              <Pressable onClick={() => { setPick(null); setI(i + 1); }} className="lit mt-1 w-full rounded-full py-3 text-[15px] font-medium">{i + 1 < items.length ? 'Next' : 'See score'}</Pressable>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
