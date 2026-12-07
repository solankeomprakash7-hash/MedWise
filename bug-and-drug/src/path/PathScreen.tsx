import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import pathJson from '../data/path.json';
import { orgById, districtById } from '../data';
import { usePath } from '../store/path';
import { useNav } from '../store/nav';
import { useGame } from '../store/game';
import { groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { Pressable } from '../components/Pressable';
import { RulerBar } from '../components/RulerBar';
import { Sheet } from '../components/Sheet';
import { BugCharacter } from '../components/BugCharacter';
import { GlossText } from '../components/Gloss';
import { CheckIcon, tabIcons } from '../components/Icons';
import { DailyCard, DailyPlay, dailyById } from '../daily/DailyCase';
import { DrillSession } from '../daily/Drill';
import { Quiz } from '../exam/Quiz';
import { mcqsFor, hookById } from '../exam/content';
import { MissionPlayer } from '../missions/MissionPlayer';

type Step =
  | { kind: 'cards'; label: string; bugs: string[] }
  | { kind: 'theatre'; label: string; id: string }
  | { kind: 'guess'; label: string; drug: string }
  | { kind: 'drill'; label: string; pairs: string[] }
  | { kind: 'quiz'; label: string; chapter: string }
  | { kind: 'daily'; label: string; id: string }
  | { kind: 'mission'; label: string; id: string };
interface Chapter { id: string; title: string; line: string; steps: Step[] }
const chapters = pathJson.chapters as Chapter[];
const key = (c: string, i: number) => `${c}:${i}`;
const stepIcon: Record<Step['kind'], keyof typeof tabIcons> = { cards: 'cards', theatre: 'theatre', guess: 'map', drill: 'cards', quiz: 'exam', daily: 'missions', mission: 'missions' };
const stepVerb: Record<Step['kind'], string> = { cards: 'Meet', theatre: 'Watch', guess: 'Guess', drill: 'Drill', quiz: 'Quiz', daily: 'Case', mission: 'Full case' };

/** The student's road: ten chapters in syllabus order, each a short loop of watch, guess, drill, quiz, case. */
export function PathScreen() {
  const done = usePath((s) => s.done);
  const [open, setOpen] = useState<string | null>(null);
  const [mission, setMission] = useState<{ id: string; key: string } | null>(null);
  const count = (c: Chapter) => c.steps.filter((_, i) => done[key(c.id, i)]).length;
  const total = chapters.reduce((a, c) => a + c.steps.length, 0);
  const all = chapters.reduce((a, c) => a + count(c), 0);
  const unlocked = (i: number) => i === 0 || count(chapters[i - 1]) >= Math.ceil(chapters[i - 1].steps.length / 2);
  const next = chapters.findIndex((c, i) => unlocked(i) && count(c) < c.steps.length);
  const chapter = chapters.find((c) => c.id === open) ?? null;

  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-4">
      <motion.div variants={groupVariants(stagger.base)} initial="hidden" animate="show">
        <motion.header variants={itemVariants} className="px-5 pt-1">
          <p className="label text-teal-ink">Your path</p>
          <h1 className="text-[26px] leading-tight text-ink">From Gram stain to steward, in ten chapters.</h1>
        </motion.header>
        <motion.div variants={itemVariants} className="flex items-center gap-3 px-5 pt-2">
          <RulerBar className="flex-1" value={all / total} label="Path progress" />
          <span className="font-mono text-[12px] text-ink-soft tnum">{all}/{total}</span>
        </motion.div>
        <motion.div variants={itemVariants} className="px-3 pt-3"><DailyCard /></motion.div>
      </motion.div>

      <motion.ol className="relative flex flex-col gap-2 px-3 pt-4" variants={groupVariants(stagger.tight, 0.12)} initial="hidden" animate="show">
        <span className="absolute top-8 bottom-8 left-[37px] w-px bg-line" aria-hidden />
        {chapters.map((c, i) => {
          const n = count(c), full = n === c.steps.length, open_ = unlocked(i), isNext = i === next;
          return (
            <motion.li key={c.id} variants={itemVariants}>
              <Pressable onClick={() => open_ && setOpen(c.id)} aria-disabled={!open_}
                className={`relative flex w-full items-center gap-3 rounded-[22px] px-3 py-3 text-left ${isNext ? 'glass-strong' : 'glass'} ${open_ ? '' : 'opacity-55'}`}
                style={{ boxShadow: isNext ? '0 0 0 2px var(--teal), var(--shadow)' : undefined }}>
                <span className={`relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full font-mono text-[15px] ${full ? 'lit' : isNext ? 'bg-teal/15 text-teal-ink' : 'bg-line text-ink-soft'}`}>
                  {full ? <CheckIcon width={18} height={18} /> : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] leading-tight text-ink">{c.title}</p>
                  <p className="truncate text-[12.5px] text-ink-soft">{open_ ? c.line : `Finish half of chapter ${i} to open`}</p>
                  <div className="mt-1.5 flex gap-1">{c.steps.map((_, k) => <span key={k} className={`h-1 w-5 rounded-full ${done[key(c.id, k)] ? 'lit' : 'bg-line'}`} />)}</div>
                </div>
                {isNext && <span className="lit shrink-0 rounded-full px-3 py-1.5 text-[12.5px]">{n ? 'Continue' : 'Start'}</span>}
              </Pressable>
            </motion.li>
          );
        })}
      </motion.ol>

      <ChapterSheet chapter={chapter} onClose={() => setOpen(null)} onMission={(id, k) => { setOpen(null); setMission({ id, key: k }); }} />
      <AnimatePresence>
        {mission && (
          <MissionPlayer key={mission.id} caseId={mission.id} onClose={() => setMission(null)} onNext={() => setMission(null)}
            onComplete={() => usePath.getState().mark(mission.key)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function ChapterSheet({ chapter, onClose, onMission }: { chapter: Chapter | null; onClose: () => void; onMission: (id: string, key: string) => void }) {
  const done = usePath((s) => s.done);
  const mark = usePath((s) => s.mark);
  const nav = useNav();
  const [active, setActive] = useState<number | null>(null);
  const close = () => { setActive(null); onClose(); };
  const c = chapter;
  const st = c && active != null ? c.steps[active] : null;
  const k = c && active != null ? key(c.id, active) : '';
  const finish = () => { mark(k); setActive(null); };

  const run = (i: number) => {
    const s = c!.steps[i], kk = key(c!.id, i);
    if (s.kind === 'theatre') { mark(kk); close(); nav.openTheatre(s.id); return; }
    if (s.kind === 'guess') { close(); nav.openMap({ mode: 'guess', drug: s.drug, stepKey: kk }); return; }
    if (s.kind === 'mission') { onMission(s.id, kk); setActive(null); return; }
    if (s.kind === 'cards') { const g = useGame.getState(); s.bugs.forEach((b) => g.unlock({ kind: 'bug', id: b })); }
    setActive(i);
  };

  return (
    <Sheet open={!!c} onClose={close} label={c?.title ?? 'Chapter'} title={c && <h2 className="text-[22px] leading-tight text-ink">{st ? st.label : c.title}</h2>}>
      {c && (
        <AnimatePresence mode="wait" initial={false}>
          {!st ? (
            <motion.div key="list" className="flex flex-col gap-2 px-5 pb-5" variants={groupVariants(stagger.tight)} initial="hidden" animate="show" exit={{ opacity: 0 }}>
              <p className="text-[15px] text-ink-soft"><GlossText text={c.line} /></p>
              {c.steps.map((s, i) => {
                const Icon = tabIcons[stepIcon[s.kind]];
                const ok = done[key(c.id, i)];
                return (
                  <motion.div key={i} variants={itemVariants}>
                    <Pressable onClick={() => run(i)} className="glass flex w-full items-center gap-3 rounded-[18px] px-3 py-2.5 text-left">
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-2xl ${ok ? 'lit' : 'bg-teal/12 text-teal-ink'}`}>{ok ? <CheckIcon width={16} height={16} /> : <Icon width={18} height={18} />}</span>
                      <div className="min-w-0 flex-1">
                        <p className="label text-[9px] text-ink-soft">{stepVerb[s.kind]}</p>
                        <p className="text-[15px] text-ink">{s.label}</p>
                      </div>
                    </Pressable>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div key={`s${active}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={spring.default}>
              {st.kind === 'cards' && <MeetBugs bugs={st.bugs} onDone={finish} />}
              {st.kind === 'drill' && <DrillSession pairs={st.pairs} onClose={() => setActive(null)} onFinish={() => mark(k)} />}
              {st.kind === 'quiz' && <Quiz items={mcqsFor(st.chapter)} onDone={(r, t) => { usePath.getState().recordQuiz(st.chapter, r, t); finish(); }} />}
              {st.kind === 'daily' && dailyById[st.id] && <DailyPlay item={dailyById[st.id]} onAnswered={() => mark(k)} onClose={() => setActive(null)} />}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </Sheet>
  );
}

const SHAPES: Record<string, string> = {
  cluster: 'cocci in clusters', chain: 'cocci in chains', lancet: 'lancet-shaped diplococci', pair: 'cocci in pairs', diplo: 'kidney-bean diplococci',
  rod: 'rods', 'short-rod': 'short rods', 'pleo-rod': 'variable rods', pleo: 'variable shapes', cocco: 'coccobacilli', bipolar: 'rods with safety-pin staining',
  fusi: 'spindle-shaped rods', spore: 'spore-forming rods', spiro: 'spirochaete', thin: 'thin rods', intracell: 'lives inside cells',
  'intracell-rod': 'rods inside cells', inclusion: 'forms inclusions inside cells',
};

/** Meet a few bugs: one at a time, with Gram stain, shape and a memory hook. */
function MeetBugs({ bugs, onDone }: { bugs: string[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const openDetail = useNav((s) => s.openDetail);
  const o = orgById[bugs[i]];
  const d = districtById[o.district];
  const gram = o.gram === '+' ? 'Gram-positive (purple)' : o.gram === '-' ? 'Gram-negative (pink)' : 'Not seen on Gram stain';
  const shape = SHAPES[o.morphology] ?? o.morphology;
  return (
    <div className="flex flex-col gap-3 px-5 pb-5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={o.id} className="glass-strong flex flex-col items-center gap-2 rounded-[26px] px-4 py-5 text-center"
          initial={{ opacity: 0, rotateY: -30, scale: 0.95 }} animate={{ opacity: 1, rotateY: 0, scale: 1 }} exit={{ opacity: 0, rotateY: 30, transition: { duration: 0.15 } }} transition={spring.playful}>
          <BugCharacter look={o} size={88} mood="cheer" />
          <p className="text-[22px] leading-tight text-ink">{o.short}</p>
          <p className="text-[13px] italic text-ink-soft">{o.name}</p>
          <p className="label text-[10px]" style={{ color: d.hue }}>{d.name}</p>
          <p className="text-[14.5px] text-ink">{gram} · {shape}</p>
          {hookById[o.id] && <p className="text-[13.5px] text-teal-ink">{hookById[o.id]}</p>}
          <Pressable onClick={() => openDetail({ kind: 'bug', id: o.id })} className="text-[13px] text-ink-soft underline underline-offset-4">Open the full card</Pressable>
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[12px] text-ink-soft">{i + 1}/{bugs.length}</span>
        <div className="flex-1" />
        {i > 0 && <Pressable onClick={() => setI(i - 1)} className="glass-strong rounded-full px-4 py-2.5 text-[14px] text-ink">Back</Pressable>}
        <Pressable onClick={() => (i + 1 < bugs.length ? setI(i + 1) : onDone())} className="lit rounded-full px-5 py-2.5 text-[14px] font-medium">{i + 1 < bugs.length ? 'Next bug' : 'Done'}</Pressable>
      </div>
    </div>
  );
}
