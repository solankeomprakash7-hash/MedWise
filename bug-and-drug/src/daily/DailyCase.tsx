import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import daily from '../data/daily.json';
import { drugById } from '../data';
import { useDaily, dayKey, liveStreak } from '../store/daily';
import { useGame } from '../store/game';
import { groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { haptic, sfx } from '../systems/feedback';
import { Pressable } from '../components/Pressable';
import { Sheet } from '../components/Sheet';
import { DrugToken } from '../components/AwareChip';
import { ColonyFlame } from './ColonyFlame';
import { shareCard } from '../share/shareCard';
import { GlossText } from '../components/Gloss';

interface Item { id: string; vignette: string; ask: string; options: string[]; answer: string; why: string; source: string; reviewed: boolean }
export const dailyItems = daily.items as Item[];
export const dailyById = Object.fromEntries(dailyItems.map((i) => [i.id, i])) as Record<string, Item>;
const items = dailyItems;
export function todaysItem(d = new Date()) {
  const n = Math.floor(new Date(`${dayKey(d)}T12:00:00`).getTime() / 86_400_000);
  return items[((n % items.length) + items.length) % items.length];
}

/** The daily card on the Missions hub: flame, streak, and today's one-question case. */
export function DailyCard() {
  const st = useDaily();
  const streak = liveStreak(st);
  const today = st.done[dayKey()];
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onClick={() => setOpen(true)} className="glass-strong flex w-full items-center gap-3 rounded-[26px] px-4 py-3 text-left">
        <ColonyFlame streak={streak} size={56} />
        <div className="min-w-0 flex-1">
          <p className="label text-[9.5px] text-teal-ink">Daily case · under 2 min</p>
          <p className="text-[17px] leading-tight text-ink">{today ? (today.right ? 'Done today. Nicely narrow.' : 'Done today. See the why.') : 'Today’s case is ready'}</p>
          <p className="font-mono text-[12px] text-ink-soft tnum">{streak} day streak · best {st.best}</p>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-[13px] ${today ? 'bg-line text-ink' : 'lit'}`}>{today ? 'Review' : 'Play'}</span>
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} label="Daily case" title="Daily case">
        <DailyPlay item={todaysItem()} streakDay onClose={() => setOpen(false)} />
      </Sheet>
    </>
  );
}

/** One micro-case. streakDay: this is today's daily, so it records the streak. */
export function DailyPlay({ item: it, streakDay = false, onClose, onAnswered }: { item: Item; streakDay?: boolean; onClose: () => void; onAnswered?: (right: boolean) => void }) {
  const st = useDaily();
  const done = streakDay ? st.done[dayKey()] : undefined;
  const [pick, setPick] = useState<string | null>(done?.pick ?? null);
  const answered = pick != null;
  const right = pick === it.answer;

  const choose = (d: string) => {
    if (answered) return;
    setPick(d);
    const ok = d === it.answer;
    if (streakDay) st.play(d, ok);
    onAnswered?.(ok);
    useGame.getState().unlock({ kind: 'drug', id: it.answer });
    if (ok) { sfx.chime(); haptic(30); } else haptic([10, 40, 10]);
  };

  return (
    <motion.div className="flex flex-col gap-3 px-5 pb-2" variants={groupVariants(stagger.base)} initial="hidden" animate="show">
      <motion.p variants={itemVariants} className="text-[16px] leading-snug text-ink"><GlossText text={it.vignette} /></motion.p>
      <motion.p variants={itemVariants} className="label text-[10px] text-teal-ink">{it.ask}</motion.p>
      <motion.div variants={groupVariants(stagger.tight)} className="grid grid-cols-2 gap-2">
        {it.options.map((d) => {
          const isAns = d === it.answer;
          const mine = d === pick;
          const tone = !answered ? '' : isAns ? 'ring-2 ring-[#2E9E6A]' : mine ? 'ring-2 ring-rose' : 'opacity-50';
          return (
            <motion.div key={d} variants={itemVariants}
              animate={answered && mine && !isAns ? { x: [0, -6, 6, -4, 4, 0] } : answered && isAns ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 0.45 }}>
              <Pressable onClick={() => choose(d)} disabled={answered} className={`glass flex w-full items-center gap-2.5 rounded-[18px] px-3 py-2.5 text-left ${tone}`}>
                <DrugToken abbr={drugById[d].abbr} group={drugById[d].aware} size={34} />
                <span className="min-w-0 text-[13.5px] leading-tight text-ink">{drugById[d].name}</span>
              </Pressable>
            </motion.div>
          );
        })}
      </motion.div>
      <AnimatePresence>
        {answered && (
          <motion.div key="why" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring.default} className="flex flex-col gap-2">
            <p className={`text-[17px] ${right ? 'text-ok' : 'text-rose'}`}>{right ? 'Right. Narrow and effective.' : `Better: ${drugById[it.answer].name}.`}</p>
            <p className="text-[14.5px] leading-snug text-ink"><GlossText text={it.why.replace(' TODO_VERIFY', '')} /></p>
            <p className="font-mono text-[10.5px] text-ink-soft">{it.source}</p>
            <div className="mt-1 flex gap-2">
              <Pressable
                onClick={() => shareCard({ kicker: 'Daily case', title: it.ask, score: right ? 100 : 0, scoreLabel: right ? 'Got it' : 'Learning', chips: [{ label: `Streak ${liveStreak(useDaily.getState())}`, points: 0 }, { label: drugById[it.answer].name, points: 0 }], line: it.why.replace(' TODO_VERIFY', ''), streak: liveStreak(useDaily.getState()) })}
                className="glass-strong rounded-full px-4 py-3 text-[14px] text-ink"
              >Share</Pressable>
              <Pressable onClick={onClose} className="lit flex-1 rounded-full py-3 text-[14px] font-medium">Done</Pressable>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
