import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import pathJson from '../data/path.json';
import { drugById } from '../data';
import { mcqs, mcqsFor, docs, vivas } from './content';
import { usePath } from '../store/path';
import { useSrs } from '../store/srs';
import { groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { haptic } from '../systems/feedback';
import { Pressable } from '../components/Pressable';
import { Segmented } from '../components/Segmented';
import { Sheet } from '../components/Sheet';
import { DrugToken } from '../components/AwareChip';
import { Quiz } from './Quiz';

type Mode = 'mcq' | 'doc' | 'viva';
const chapters = pathJson.chapters as { id: string; title: string }[];
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** Exam: single-best-answer MCQs, drug-of-choice flashcards, and viva questions. */
export function ExamScreen() {
  const [mode, setMode] = useState<Mode>('mcq');
  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-4">
      <motion.div variants={groupVariants(stagger.base)} initial="hidden" animate="show">
        <motion.header variants={itemVariants} className="px-5 pt-1">
          <p className="label text-teal-ink">Exam room</p>
          <h1 className="text-[26px] leading-tight text-ink">What the examiner will ask.</h1>
        </motion.header>
        <motion.div variants={itemVariants} className="px-5 pt-2">
          <Segmented<Mode> id="exam-mode" value={mode} onChange={setMode} options={[['mcq', 'MCQs'], ['doc', 'Drug of choice'], ['viva', 'Viva']]} />
        </motion.div>
      </motion.div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={mode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }} transition={spring.default}>
          {mode === 'mcq' && <McqHub />}
          {mode === 'doc' && <Flash kind="doc" />}
          {mode === 'viva' && <Flash kind="viva" />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function McqHub() {
  const stats = usePath((s) => s.quiz);
  const record = usePath((s) => s.recordQuiz);
  const [set, setSet] = useState<{ id: string; title: string; items: typeof mcqs } | null>(null);
  return (
    <div className="px-3 pt-3">
      <Pressable onClick={() => setSet({ id: 'mixed', title: 'Mixed 10', items: shuffle(mcqs).slice(0, 10) })} className="glass-strong flex w-full items-center gap-3 rounded-[24px] px-4 py-3 text-left">
        <div className="flex-1">
          <p className="label text-[9.5px] text-teal-ink">Timed-exam warm-up</p>
          <p className="text-[17px] text-ink">Mixed 10 from every chapter</p>
          <p className="font-mono text-[11.5px] text-ink-soft">{mcqs.length} questions in the bank</p>
        </div>
        <span className="lit rounded-full px-3 py-1.5 text-[13px]">Start</span>
      </Pressable>
      <p className="label px-2 pt-4 text-[10px] text-ink-soft">By chapter</p>
      <motion.div className="mt-2 grid grid-cols-2 gap-2" variants={groupVariants(stagger.tight)} initial="hidden" animate="show">
        {chapters.map((c) => {
          const n = mcqsFor(c.id).length, s = stats[c.id];
          return (
            <motion.div key={c.id} variants={itemVariants}>
              <Pressable onClick={() => setSet({ id: c.id, title: c.title, items: mcqsFor(c.id) })} className="glass flex h-full w-full flex-col items-start gap-1 rounded-[20px] px-3 py-2.5 text-left">
                <p className="text-[14px] leading-tight text-ink">{c.title}</p>
                <p className="font-mono text-[11px] text-ink-soft tnum">{s ? `Best ${s.right}/${s.total}` : `${n} questions`}</p>
                {s && <span className="mt-auto h-1 w-full overflow-hidden rounded-full bg-line"><span className="lit block h-full rounded-full" style={{ width: `${(s.right / s.total) * 100}%` }} /></span>}
              </Pressable>
            </motion.div>
          );
        })}
      </motion.div>
      <p className="px-2 pt-4 text-[11.5px] leading-snug text-ink-soft">Written in the style of NEET-PG and NExT single-best-answer questions. Every question shows its source.</p>
      <Sheet open={!!set} onClose={() => setSet(null)} label={set?.title ?? 'Quiz'} title={set && <h2 className="text-[20px] text-ink">{set.title}</h2>}>
        {set && <Quiz key={set.id + set.items[0]?.id} items={set.items} onDone={(r, t) => { if (set.id !== 'mixed') record(set.id, r, t); setSet(null); }} />}
      </Sheet>
    </div>
  );
}

/** One-at-a-time flashcards: tap to flip, then say whether you knew it. */
function Flash({ kind }: { kind: 'doc' | 'viva' }) {
  const grade = useSrs((s) => s.grade);
  const deck = useMemo(() => {
    const items = kind === 'doc' ? docs : vivas;
    const srs = useSrs.getState().items;
    // weakest first: unseen or low ease
    return [...items].sort((a, b) => (srs[`${kind}:${a.id}`]?.ef ?? 2.4) - (srs[`${kind}:${b.id}`]?.ef ?? 2.4));
  }, [kind]);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [knew, setKnew] = useState(0);
  const it = deck[i % deck.length];
  const doc = kind === 'doc' ? (it as (typeof docs)[number]) : null;
  const answer = (ok: boolean) => {
    grade(`${kind}:${it.id}`, ok ? 5 : 2);
    if (ok) setKnew((k) => k + 1);
    haptic(ok ? 12 : [10, 40, 10]);
    setFlip(false);
    setI(i + 1);
  };
  return (
    <div className="flex flex-col gap-3 px-4 pt-4">
      <div className="flex items-center justify-between px-1">
        <p className="label text-[10px] text-ink-soft">{kind === 'doc' ? 'Drug of choice' : 'Viva voce'} · card {(i % deck.length) + 1} of {deck.length}</p>
        <p className="font-mono text-[11.5px] text-ink-soft tnum">knew {knew}</p>
      </div>
      <div style={{ perspective: 1000 }}>
        <motion.button type="button" onClick={() => setFlip(!flip)} aria-label={flip ? 'Hide answer' : 'Show answer'}
          className="relative block h-[260px] w-full" style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: flip ? 180 : 0 }} transition={spring.default} key={it.id}>
          <div className="glass-strong absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[28px] px-6 text-center" style={{ backfaceVisibility: 'hidden' }}>
            <p className="label text-[10px] text-teal-ink">{kind === 'doc' ? 'Drug of choice for' : 'The examiner asks'}</p>
            <p className="text-[22px] leading-tight text-ink">{it.q}</p>
            <p className="text-[12.5px] text-ink-soft">Say it out loud, then tap to check.</p>
          </div>
          <div className="glass-strong absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[28px] px-6 text-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            {doc && drugById[doc.drug] && <DrugToken abbr={drugById[doc.drug].abbr} group={drugById[doc.drug].aware} size={52} />}
            <p className="text-[19px] leading-snug text-ink">{it.a}</p>
            <p className="font-mono text-[10.5px] text-ink-soft">{it.source}</p>
          </div>
        </motion.button>
      </div>
      {flip ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-2">
          <Pressable onClick={() => answer(false)} className="glass rounded-2xl py-3 text-[15px] text-rose">Didn't know</Pressable>
          <Pressable onClick={() => answer(true)} className="lit rounded-2xl py-3 text-[15px] font-medium">Knew it</Pressable>
        </motion.div>
      ) : (
        <p className="text-center text-[13px] text-ink-soft">Cards you miss come back sooner.</p>
      )}
    </div>
  );
}
