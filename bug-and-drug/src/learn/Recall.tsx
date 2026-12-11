import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import lessonsJson from '../data/lessons.json';
import { docs, vivas } from '../exam/content';
import { useSrs } from '../store/srs';
import { twoBodyCards } from '../twobodies/TwoBodies';
import { spring } from '../design/motion';
import { Pressable } from '../components/Pressable';
import { Sheet } from '../components/Sheet';
import { GlossText } from '../components/Gloss';
import { haptic } from '../systems/feedback';

/**
 * Retrieval practice. Every lesson ends with a few "why" questions answered from memory;
 * grading them seeds spaced repetition, and Today's recall brings them back when due.
 */
export interface RecallCard { id: string; q: string; a: string; from: string }

interface LessonJson { id: string; recall?: { q: string; a: string }[] }
const lessonRecall: RecallCard[] = (lessonsJson.lessons as LessonJson[]).flatMap((l) =>
  (l.recall ?? []).map((r, i) => ({ id: `recall:${l.id}-${i}`, q: r.q, a: r.a, from: 'Lesson' })));

export const recallFor = (lessonId: string) => lessonRecall.filter((c) => c.id.startsWith(`recall:${lessonId}-`));

const allCards: RecallCard[] = [
  ...lessonRecall,
  ...docs.map((d) => ({ id: `doc:${d.id}`, q: `Drug of choice: ${d.q}`, a: d.a, from: 'Drug of choice' })),
  ...vivas.map((v) => ({ id: `viva:${v.id}`, q: v.q, a: v.a, from: 'Viva' })),
  ...twoBodyCards,
];
const cardById = Object.fromEntries(allCards.map((c) => [c.id, c])) as Record<string, RecallCard>;

/** Cards that have been seen before and are due now, weakest first, interleaved across sources. */
function useDue() {
  const items = useSrs((s) => s.items);
  return useMemo(() => {
    const now = Date.now();
    const seen = Object.entries(items).filter(([id]) => cardById[id]);
    const due = seen.filter(([, v]) => v.due <= now).sort((a, b) => a[1].ef - b[1].ef).map(([id]) => cardById[id]);
    const next = seen.filter(([, v]) => v.due > now).reduce((m, [, v]) => Math.min(m, v.due), Infinity);
    return { due, seen: seen.length, next };
  }, [items]);
}

/** One card at a time: think, flip, say whether you knew it. */
export function RecallDeck({ cards, onDone, intro }: { cards: RecallCard[]; onDone: () => void; intro?: string }) {
  const grade = useSrs((s) => s.grade);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [knew, setKnew] = useState(0);
  const it = cards[i];
  if (!it) {
    return (
      <div className="flex flex-col items-center gap-3 px-5 pb-5 text-center">
        <div className="glass-strong w-full rounded-[26px] px-5 py-6">
          <p className="label text-[10px] text-teal-ink">Recall done</p>
          <p className="mt-1 text-[26px] leading-tight text-ink tnum">{knew} of {cards.length}</p>
          <p className="mt-1 text-[14px] leading-snug text-ink-soft">Missed cards return today. Known ones return in a day, then a week.</p>
        </div>
        <Pressable onClick={onDone} className="lit w-full rounded-full py-3 text-[15px] font-medium">Done</Pressable>
      </div>
    );
  }
  const answer = (ok: boolean) => {
    grade(it.id, ok ? 5 : 2);
    if (ok) setKnew((k) => k + 1);
    haptic(ok ? 12 : [10, 40, 10]);
    setFlip(false);
    setI(i + 1);
  };
  return (
    <div className="flex flex-col gap-3 px-5 pb-5">
      <div className="flex items-center justify-between px-1">
        <p className="label text-[10px] text-ink-soft">{intro ?? 'From memory'} · {i + 1} of {cards.length}</p>
        <p className="label text-[9.5px] text-ink-soft">{it.from}</p>
      </div>
      <div style={{ perspective: 1000 }}>
        <motion.button type="button" key={it.id} onClick={() => setFlip(!flip)} aria-label={flip ? 'Hide answer' : 'Show answer'}
          className="relative block h-[230px] w-full" style={{ transformStyle: 'preserve-3d' }}
          initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, rotateY: flip ? 180 : 0 }} transition={spring.default}>
          <div className="glass-strong absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[26px] px-6 text-center" style={{ backfaceVisibility: 'hidden' }}>
            <p className="text-[20px] leading-snug text-ink"><GlossText text={it.q} /></p>
            <p className="text-[12.5px] text-ink-soft">Answer in your head, then tap.</p>
          </div>
          <div className="glass-strong absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[26px] px-6 text-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <p className="label text-[10px] text-teal-ink">Answer</p>
            <p className="text-[18px] leading-snug text-ink">{it.a}</p>
          </div>
        </motion.button>
      </div>
      {flip ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-2">
          <Pressable onClick={() => answer(false)} className="glass rounded-2xl py-3 text-[15px] text-rose">Didn't know</Pressable>
          <Pressable onClick={() => answer(true)} className="lit rounded-2xl py-3 text-[15px] font-medium">Knew it</Pressable>
        </motion.div>
      ) : (
        <p className="text-center text-[13px] text-ink-soft">Pulling it from memory is what makes it stick.</p>
      )}
    </div>
  );
}

/** Today's recall: due cards from finished lessons and the exam decks, about 8 seconds each. */
export function TodayRecall() {
  const { due, seen, next } = useDue();
  const [open, setOpen] = useState(false);
  const [deck, setDeck] = useState<RecallCard[]>([]);
  const start = () => { setDeck(due.slice(0, 12)); setOpen(true); };
  const when = Number.isFinite(next) ? new Date(next).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : null;
  return (
    <>
      <div className="glass-strong flex items-center gap-3 rounded-[22px] px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="label text-[9.5px] text-teal-ink">Today's recall · spaced repetition</p>
          {due.length > 0 ? (
            <p className="text-[16px] leading-tight text-ink">{due.length} {due.length === 1 ? 'card' : 'cards'} due · about {Math.max(1, Math.round(Math.min(due.length, 12) * 8 / 60))} min</p>
          ) : seen > 0 ? (
            <p className="text-[15px] leading-tight text-ink">All caught up{when ? `. Next on ${when}` : ''}</p>
          ) : (
            <p className="text-[14.5px] leading-tight text-ink">Finish a lesson to start your deck.</p>
          )}
        </div>
        {due.length > 0 && <Pressable onClick={start} className="lit shrink-0 rounded-full px-4 py-2 text-[14px] font-medium">Start</Pressable>}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} label="Today's recall" title={<h2 className="text-[22px] leading-tight text-ink">Today's recall</h2>}>
        {open && <RecallDeck cards={deck} intro="Due today" onDone={() => setOpen(false)} />}
      </Sheet>
    </>
  );
}
