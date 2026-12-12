'use client';
/* Flashcards with spaced repetition: "Got it" moves a card to 1, then 3, 7 and 14 days; "Again" brings it back this session.
   Card boxes are saved on this device. */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, RotateCcw } from 'lucide-react';
import { isDue, reviewCard, SRS_DAYS, type CardState } from '@/lib/practice';
import { KEYS, readStore, useStore, writeStore } from '@/lib/store';
import { Button, cx } from '../ui';

type Card = { id: string; deck: string; front: string; back: string; hint?: string; source: string };
type Deck = { id: string; name: string; blurb: string };
type Boxes = Record<string, CardState>;
const NO_BOXES: Boxes = {};
const NEW_PER_SESSION = 20;

export function Flashcards({ cards, decks, sources }: { cards: Card[]; decks: Deck[]; sources: Record<string, string> }) {
  const boxes = useStore<Boxes>(KEYS.cards, NO_BOXES);
  const [deck, setDeck] = useState<string | null>(null);
  const [queue, setQueue] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const reduce = useReducedMotion();
  const now = Date.now();

  const stats = useMemo(() => Object.fromEntries(decks.map((d) => {
    const inDeck = cards.filter((c) => c.deck === d.id);
    return [d.id, { total: inDeck.length, due: inDeck.filter((c) => boxes[c.id] && isDue(boxes[c.id], now)).length, fresh: inDeck.filter((c) => !boxes[c.id]).length, learned: inDeck.filter((c) => (boxes[c.id]?.box ?? -1) >= 2).length }];
  })), [cards, decks, boxes, now]);

  const open = (id: string) => {
    const inDeck = cards.filter((c) => c.deck === id);
    const due = inDeck.filter((c) => boxes[c.id] && isDue(boxes[c.id], now));
    const fresh = inDeck.filter((c) => !boxes[c.id]).slice(0, NEW_PER_SESSION);
    setDeck(id); setQueue([...due, ...fresh]); setFlipped(false); setDoneCount(0);
  };

  const answer = (gotIt: boolean) => {
    const c = queue[0];
    const all = readStore<Boxes>(KEYS.cards, NO_BOXES);
    const next = reviewCard(all[c.id], gotIt, Date.now());
    writeStore(KEYS.cards, NO_BOXES, { ...all, [c.id]: next });
    setFlipped(false);
    setQueue((q) => (gotIt ? q.slice(1) : [...q.slice(1), c]));
    if (gotIt) setDoneCount((n) => n + 1);
  };

  if (!deck) {
    return (
      <ul className="mt-8 grid gap-px border border-rule bg-rule sm:grid-cols-2">
        {decks.map((d) => {
          const s = stats[d.id];
          return (
            <li key={d.id} className="flex flex-col bg-cream p-5">
              <h2 className="text-2xl">{d.name}</h2>
              <p className="mt-1 flex-1 text-ink-soft">{d.blurb}</p>
              <div className="mt-3 h-1.5 bg-rule" aria-hidden><div className="h-1.5 bg-green" style={{ width: `${(s.learned / Math.max(s.total, 1)) * 100}%` }} /></div>
              <p className="label mt-2 !text-[0.75rem] text-muted">{s.total} cards · {s.due} due · {s.fresh} new · {s.learned} learned</p>
              <Button className="mt-4 self-start" disabled={!s.due && !s.fresh} onClick={() => open(d.id)}>{s.due ? `Review ${s.due} due` : s.fresh ? 'Start' : 'All done for today'}</Button>
            </li>
          );
        })}
      </ul>
    );
  }

  const c = queue[0];
  const deckName = decks.find((d) => d.id === deck)?.name;
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between border-b-2 border-ink pb-3">
        <p className="label !text-[0.75rem] text-muted">{deckName} · {doneCount} done · {queue.length} left</p>
        <button type="button" onClick={() => setDeck(null)} className="label !text-[0.75rem] text-muted underline underline-offset-4 hover:text-red">All decks</button>
      </div>
      {!c ? (
        <div className="mt-8 border-2 border-ink bg-cream-raised p-6">
          <p className="font-display text-3xl">Deck finished for today</p>
          <p className="mt-2 text-ink-soft">Cards you got right come back in {SRS_DAYS.join(', ')} days as you keep getting them right.</p>
          <Button className="mt-5" variant="secondary" onClick={() => setDeck(null)}>Back to decks</Button>
        </div>
      ) : (
        <>
          <div className="mt-6 [perspective:1200px]">
            <motion.button
              type="button"
              key={c.id + String(queue.length)}
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? 'Show the question' : 'Show the answer'}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, rotateY: reduce ? 0 : flipped ? 180 : 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative block min-h-64 w-full text-left [transform-style:preserve-3d]"
            >
              <div className={cx('absolute inset-0 flex flex-col border-2 border-ink bg-cream-raised p-6 [backface-visibility:hidden]', reduce && flipped && 'hidden')}>
                <p className="label !text-[0.75rem] text-red">{c.hint ?? deckName}</p>
                <p className="mt-4 flex-1 font-display text-[1.65rem] leading-tight">{c.front}</p>
                <p className="label !text-[0.75rem] text-muted">Tap to reveal</p>
              </div>
              <div className={cx('absolute inset-0 flex flex-col border-2 border-red bg-cream p-6 [backface-visibility:hidden]', !reduce && '[transform:rotateY(180deg)]', reduce && !flipped && 'hidden')}>
                <p className="label !text-[0.75rem] text-red">Answer</p>
                <p className="mt-4 flex-1 text-[1.25rem] leading-snug">{c.back}</p>
                <p className="label !text-[0.75rem] text-muted">Source: {sources[c.source] ?? c.source}</p>
              </div>
            </motion.button>
          </div>
          <AnimatePresence>
            {flipped && (
              <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 grid grid-cols-2 gap-3">
                <Button variant="secondary" onClick={() => answer(false)}><RotateCcw className="size-4" aria-hidden /> Again</Button>
                <Button onClick={() => answer(true)}><Check className="size-4" aria-hidden /> Got it</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
