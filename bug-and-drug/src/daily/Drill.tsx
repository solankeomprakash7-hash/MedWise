import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { cover, drugById, orgById, drugs, organisms, type CoverKind } from '../data';
import { useSrs } from '../store/srs';
import { useGame } from '../store/game';
import { spring } from '../design/motion';
import { haptic, sfx } from '../systems/feedback';
import { Pressable } from '../components/Pressable';
import { Sheet } from '../components/Sheet';
import { BugCharacter } from '../components/BugCharacter';
import { DrugToken } from '../components/AwareChip';
import { GlossText } from '../components/Gloss';
import { hookById } from '../exam/content';

type Answer = 'yes' | 'depends' | 'no';
const SESSION = 10;
const truthOf = (k: CoverKind): Answer => (k === 'covered' ? 'yes' : k === 'variable' ? 'depends' : 'no');

/** Builds a drill: SM-2 due items first, then fresh pairs from the cards the player owns. */
function buildDeck(due: string[], items: Record<string, unknown>, bugs: Record<string, true>, seen: Record<string, true>) {
  const deck = due.filter((id) => { const [d, o] = id.split(':'); return drugById[d] && orgById[o]; }).slice(0, SESSION);
  const ds = drugs.filter((d) => seen[d.id] || ['amox', 'cro', 'mem', 'van', 'dox', 'cip', 'tzp', 'azm'].includes(d.id));
  const os = organisms.filter((o) => bugs[o.id]);
  let guard = 0;
  while (deck.length < SESSION && guard++ < 400) {
    const d = ds[Math.floor(Math.random() * ds.length)], o = os[Math.floor(Math.random() * os.length)];
    const id = `${d.id}:${o.id}`;
    if (!items[id] && !deck.includes(id)) deck.push(id);
  }
  return deck;
}

export function DrillEntry() {
  const items = useSrs((s) => s.items);
  const dueCount = useMemo(() => Object.entries(items).filter(([k, v]) => !k.startsWith('mcq:') && v.due <= Date.now()).length, [items]);
  const known = Object.values(items).filter((v) => v.reps >= 2).length;
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onClick={() => setOpen(true)} className="glass-strong flex w-full items-center gap-3 rounded-[24px] px-4 py-3 text-left">
        <div className="relative h-11 w-12 shrink-0" aria-hidden>
          {[2, 1, 0].map((i) => (
            <span key={i} className="glass absolute top-0 left-1 h-10 w-8 rounded-lg" style={{ transform: `translate(${i * 4}px, ${i * 2}px) rotate(${(i - 1) * 6}deg)` }} />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="label text-[9.5px] text-teal-ink">Drill · spaced repetition</p>
          <p className="text-[16px] leading-tight text-ink">{dueCount ? `${dueCount} card${dueCount === 1 ? '' : 's'} due` : 'Ten quick pairs'}</p>
          <p className="font-mono text-[11.5px] text-ink-soft tnum">{known} facts locked in</p>
        </div>
        <span className="lit rounded-full px-3 py-1.5 text-[13px]">Drill</span>
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} label="Drill" title="Does it cover it?">
        <DrillSession onClose={() => setOpen(false)} />
      </Sheet>
    </>
  );
}

/** A drill session. Pass pairs ("drug:bug") for a fixed deck, as a path chapter does. */
export function DrillSession({ onClose, pairs, onFinish }: { onClose: () => void; pairs?: string[]; onFinish?: (right: number, total: number) => void }) {
  const grade = useSrs((s) => s.grade);
  const [deck] = useState(() => {
    if (pairs) return pairs;
    const s = useSrs.getState(), g = useGame.getState();
    return buildDeck(s.due(), s.items, g.bugs, g.drugsSeen);
  });
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<Answer | null>(null);
  const [shownAt, setShownAt] = useState(() => performance.now());
  const [right, setRight] = useState(0);

  if (i >= deck.length) {
    return (
      <div className="flex flex-col items-center gap-3 px-5 pb-4 text-center">
        <p className="font-mono text-[44px] font-light text-ink tnum">{right}/{deck.length}</p>
        <p className="text-[15px] text-ink">Cards you missed come back sooner. The rest wait longer.</p>
        <Pressable onClick={() => { onFinish?.(right, deck.length); onClose(); }} className="lit w-full rounded-full py-3 text-[15px] font-medium">Done</Pressable>
      </div>
    );
  }
  const [dId, oId] = deck[i].split(':');
  const d = drugById[dId], o = orgById[oId];
  const c = cover(dId, oId);
  const truth = truthOf(c.kind);
  const ok = pick === truth;

  const answer = (a: Answer) => {
    if (pick) return;
    setPick(a);
    const good = a === truth;
    const fast = performance.now() - shownAt < 4000;
    if (truth !== 'depends') grade(deck[i], good ? (fast ? 5 : 4) : 2);
    if (good) { setRight((r) => r + 1); sfx.tick(); haptic(12); } else haptic([10, 40, 10]);
  };
  const next = () => { setPick(null); setI(i + 1); setShownAt(performance.now()); };

  return (
    <div className="flex flex-col gap-3 px-5 pb-3">
      <div className="flex gap-1" aria-label={`Card ${i + 1} of ${deck.length}`}>
        {deck.map((_, k) => <span key={k} className={`h-1 flex-1 rounded-full ${k < i ? 'lit' : k === i ? 'bg-teal/50' : 'bg-line'}`} />)}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={i}
          className="glass-strong relative flex items-center justify-center gap-5 rounded-[26px] py-6"
          initial={{ opacity: 0, rotateY: -25, x: 30 }}
          animate={pick && !ok ? { opacity: 1, rotateY: 0, x: [0, -8, 8, -5, 5, 0] } : { opacity: 1, rotateY: 0, x: 0 }}
          exit={{ opacity: 0, rotateY: 25, x: -30, transition: { duration: 0.16 } }}
          transition={pick && !ok ? { duration: 0.4 } : spring.default}
          style={{ boxShadow: pick ? (ok ? '0 0 0 2px #2E9E6A, 0 0 24px #2E9E6A55' : '0 0 0 2px var(--rose)') : undefined }}
        >
          <div className="flex flex-col items-center gap-1"><DrugToken abbr={d.abbr} group={d.aware} size={52} /><span className="text-[12.5px] text-ink">{d.name}</span></div>
          <span className="label text-[10px] text-ink-soft">vs</span>
          <div className="flex flex-col items-center gap-1">
            <BugCharacter look={o} size={56} mood={!pick ? 'idle' : truth === 'yes' ? 'hit' : truth === 'depends' ? 'variable' : c.kind === 'resistant' ? 'shield' : 'ghost'} />
            <span className="text-[12.5px] text-ink">{o.short}</span>
          </div>
        </motion.div>
      </AnimatePresence>
      {!pick ? (
        <div className="grid grid-cols-3 gap-2">
          {([['yes', 'Covers'], ['depends', 'Depends'], ['no', 'Doesn’t']] as [Answer, string][]).map(([a, l]) => (
            <Pressable key={a} onClick={() => answer(a)} className="glass rounded-2xl py-3 text-[15px] text-ink">{l}</Pressable>
          ))}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring.default} className="flex flex-col gap-2">
          <p className={`text-[16px] ${ok ? 'text-ok' : 'text-rose'}`}>
            {ok ? 'Right.' : 'Not quite.'} {truth === 'yes' ? 'It covers.' : truth === 'depends' ? 'Depends on local susceptibility.' : c.kind === 'resistant' ? `Resistant${c.mechanism ? `: ${c.mechanism}` : ''}.` : 'Not covered.'}
          </p>
          {c.note && <p className="text-[13.5px] leading-snug text-ink-soft"><GlossText text={c.note} /></p>}
          {hookById[dId] && <p className="text-[13px] leading-snug text-teal-ink">Memory hook: {hookById[dId]}</p>}
          <Pressable onClick={next} className="lit w-full rounded-full py-3 text-[15px] font-medium">{i + 1 < deck.length ? 'Next' : 'Finish'}</Pressable>
        </motion.div>
      )}
    </div>
  );
}
