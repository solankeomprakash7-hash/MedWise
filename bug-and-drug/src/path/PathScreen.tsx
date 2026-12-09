import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import pathJson from '../data/path.json';
import lessonsJson from '../data/lessons.json';
import { orgById, districtById, drugById } from '../data';
import { usePath } from '../store/path';
import { useNav } from '../store/nav';
import { useGame } from '../store/game';
import { useProfile, type Role } from '../store/profile';
import { groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { Pressable } from '../components/Pressable';
import { RulerBar } from '../components/RulerBar';
import { Sheet } from '../components/Sheet';
import { BugCharacter } from '../components/BugCharacter';
import { DrugToken } from '../components/AwareChip';
import { GlossText } from '../components/Gloss';
import { CheckIcon, DecideIcon, tabIcons } from '../components/Icons';
import { DailyCard, DailyPlay, dailyById } from '../daily/DailyCase';
import { DrillSession } from '../daily/Drill';
import { Quiz } from '../exam/Quiz';
import { mcqsFor, hookById } from '../exam/content';
import { MissionPlayer } from '../missions/MissionPlayer';
import { GuideFlow } from '../decide/GuideFlow';
import { WardRound } from '../hospital/WardRound';
import { shareCard } from '../share/shareCard';
import { RecallDeck, TodayRecall, recallFor } from '../learn/Recall';

type Step =
  | { kind: 'cards'; label: string; bugs: string[] }
  | { kind: 'theatre'; label: string; id: string }
  | { kind: 'guess'; label: string; drug: string }
  | { kind: 'drill'; label: string; pairs: string[] }
  | { kind: 'quiz'; label: string; chapter: string }
  | { kind: 'daily'; label: string; id: string }
  | { kind: 'mission'; label: string; id: string }
  | { kind: 'lesson'; label: string; id: string }
  | { kind: 'guide'; label: string; id: string }
  | { kind: 'wardround'; label: string }
  | { kind: 'hospital'; label: string };
interface Chapter { id: string; level: number; title: string; line: string; steps: Step[] }
interface Level { n: number; title: string; line: string; who: string }
interface Slide { k: string; t: string; bugs?: string[]; drugs?: string[] }
interface Lesson { id: string; slides: Slide[]; source: string }
const chapters = pathJson.chapters as Chapter[];
const levels = (pathJson as unknown as { levels: Level[] }).levels;
const lessons = Object.fromEntries((lessonsJson as unknown as { lessons: Lesson[] }).lessons.map((l) => [l.id, l])) as Record<string, Lesson>;
const key = (c: string, i: number) => `${c}:${i}`;
const stepIcon: Record<Exclude<Step['kind'], 'guide'>, keyof typeof tabIcons> = { cards: 'cards', theatre: 'theatre', guess: 'map', drill: 'cards', quiz: 'exam', daily: 'missions', mission: 'missions', lesson: 'path', wardround: 'hospital', hospital: 'hospital' };
const stepVerb: Record<Step['kind'], string> = { cards: 'Meet', theatre: 'Watch', guess: 'Guess', drill: 'Drill', quiz: 'Quiz', daily: 'Case', mission: 'Full case', lesson: 'Learn', guide: 'Decide', wardround: 'Practise', hospital: 'Do it' };
const startLevel: Record<Role, number> = { student: 1, final: 2, intern: 2, resident: 3 };
const ofLevel = (n: number) => chapters.filter((c) => c.level === n);

/** Learn: a five-level course from Gram stain to running a stewardship programme. */
export function LearnScreen() {
  const done = usePath((s) => s.done);
  const role = useProfile((s) => s.role);
  const rec = role ? startLevel[role] : 1;
  const count = (c: Chapter) => c.steps.filter((_, i) => done[key(c.id, i)]).length;
  const levelDone = (n: number) => ofLevel(n).reduce((a, c) => a + count(c), 0);
  const levelTotal = (n: number) => ofLevel(n).reduce((a, c) => a + c.steps.length, 0);
  const firstOpen = levels.find((l) => l.n >= rec && levelDone(l.n) < levelTotal(l.n))?.n ?? rec;
  const [lv, setLv] = useState(firstOpen);
  const [open, setOpen] = useState<string | null>(null);
  const [mission, setMission] = useState<{ id: string; key: string } | null>(null);
  const [guide, setGuide] = useState<{ id: string; key: string } | null>(null);
  const [round, setRound] = useState<string | null>(null);
  const [cert, setCert] = useState(false);
  const list = ofLevel(lv);
  const unlocked = (i: number) => i === 0 || count(list[i - 1]) >= Math.ceil(list[i - 1].steps.length / 2);
  const next = list.findIndex((c, i) => unlocked(i) && count(c) < c.steps.length);
  const chapter = chapters.find((c) => c.id === open) ?? null;
  const L = levels.find((l) => l.n === lv)!;
  const complete = levelDone(lv) === levelTotal(lv);

  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-4">
      <motion.div variants={groupVariants(stagger.base)} initial="hidden" animate="show">
        <motion.header variants={itemVariants} className="px-5 pt-1">
          <p className="label text-teal-ink">Learn · five levels</p>
          <h1 className="text-[26px] leading-tight text-ink">From Gram stain to running stewardship.</h1>
        </motion.header>
        <motion.div variants={itemVariants} className="px-3 pt-3"><TodayRecall /></motion.div>
        <motion.div variants={itemVariants} className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-3 pb-1" role="tablist" aria-label="Levels">
          {levels.map((l) => {
            const on = l.n === lv, full = levelDone(l.n) === levelTotal(l.n);
            return (
              <Pressable key={l.n} role="tab" aria-selected={on} onClick={() => setLv(l.n)}
                className={`relative flex w-[74px] shrink-0 flex-col items-center gap-1 rounded-[18px] px-2 py-2 ${on ? 'glass-strong' : 'glass'}`}
                style={{ boxShadow: on ? '0 0 0 2px var(--teal), var(--shadow)' : undefined }}>
                <span className={`grid h-8 w-8 place-items-center rounded-full font-mono text-[14px] ${full ? 'lit' : on ? 'bg-teal/15 text-teal-ink' : 'bg-line text-ink-soft'}`}>{full ? <CheckIcon width={15} height={15} /> : l.n}</span>
                <span className="text-center text-[10px] leading-tight text-ink">{l.title.split(' ')[0]}</span>
                {l.n === rec && <span className="label absolute -top-1.5 rounded-full bg-teal-ink px-1.5 text-[10px] text-white">You</span>}
              </Pressable>
            );
          })}
        </motion.div>
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={lv} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
          <div className="px-5 pt-3">
            <p className="label text-[10px] text-ink-soft">Level {L.n} · {L.who}</p>
            <p className="text-[19px] leading-tight text-ink">{L.title}</p>
            <p className="text-[13.5px] text-ink-soft">{L.line}</p>
            <div className="mt-2 flex items-center gap-3">
              <RulerBar className="flex-1" value={levelDone(lv) / levelTotal(lv)} label={`Level ${lv} progress`} />
              <span className="font-mono text-[12px] text-ink-soft tnum">{levelDone(lv)}/{levelTotal(lv)}</span>
            </div>
            <Pressable onClick={() => setCert(true)} className={`mt-2 min-h-11 w-full rounded-full text-[13.5px] ${complete ? 'lit font-medium' : 'glass text-ink-soft'}`}>
              {complete ? `Your Level ${lv} certificate` : `Certificate when all ${levelTotal(lv)} steps are done`}
            </Pressable>
          </div>
          {lv === 1 && <div className="px-3 pt-3"><DailyCard /></div>}
          <motion.ol className="relative flex flex-col gap-2 px-3 pt-3" variants={groupVariants(stagger.tight, 0.05)} initial="hidden" animate="show">
            <span className="absolute top-8 bottom-8 left-[37px] w-px bg-line" aria-hidden />
            {list.map((c, i) => {
              const n = count(c), full = n === c.steps.length, open_ = unlocked(i), isNext = i === next;
              return (
                <motion.li key={c.id} variants={itemVariants}>
                  <Pressable onClick={() => open_ && setOpen(c.id)} aria-disabled={!open_}
                    className={`relative flex w-full items-center gap-3 rounded-[22px] px-3 py-3 text-left ${isNext ? 'glass-strong' : 'glass'} ${open_ ? '' : 'opacity-55'}`}
                    style={{ boxShadow: isNext ? '0 0 0 2px var(--teal), var(--shadow)' : undefined }}>
                    <span className={`relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full font-mono text-[15px] ${full ? 'lit' : isNext ? 'bg-teal/15 text-teal-ink' : 'bg-line text-ink-soft'}`}>
                      {full ? <CheckIcon width={18} height={18} /> : `${lv}.${i + 1}`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] leading-tight text-ink">{c.title}</p>
                      <p className="truncate text-[12.5px] text-ink-soft">{open_ ? c.line : 'Finish half of the chapter above to open'}</p>
                      <div className="mt-1.5 flex gap-1">{c.steps.map((_, k) => <span key={k} className={`h-1 w-5 rounded-full ${done[key(c.id, k)] ? 'lit' : 'bg-line'}`} />)}</div>
                    </div>
                    {isNext && <span className="lit shrink-0 rounded-full px-3 py-1.5 text-[12.5px]">{n ? 'Continue' : 'Start'}</span>}
                  </Pressable>
                </motion.li>
              );
            })}
          </motion.ol>
        </motion.div>
      </AnimatePresence>

      <ChapterSheet chapter={chapter} onClose={() => setOpen(null)}
        onMission={(id, k) => { setOpen(null); setMission({ id, key: k }); }}
        onGuide={(id, k) => { setOpen(null); setGuide({ id, key: k }); }}
        onRound={(k) => { setOpen(null); setRound(k); }} />
      <AnimatePresence>
        {mission && (
          <MissionPlayer key={mission.id} caseId={mission.id} onClose={() => setMission(null)} onNext={() => setMission(null)}
            onComplete={() => usePath.getState().mark(mission.key)} />
        )}
        {guide && <GuideFlow key={guide.id} id={guide.id} onClose={() => setGuide(null)} onOutcome={() => usePath.getState().mark(guide.key)} />}
        {round && <WardRound key="wr" onClose={() => setRound(null)} onFinish={() => usePath.getState().mark(round)} />}
      </AnimatePresence>
      <Sheet open={cert} onClose={() => setCert(false)} label="Certificate" title={`Level ${lv}: ${L.title}`}>
        <Certificate level={L} complete={complete} />
      </Sheet>
    </div>
  );
}
/** Kept for older imports. */
export const PathScreen = LearnScreen;

function Certificate({ level, complete }: { level: Level; complete: boolean }) {
  const name = useProfile((s) => s.name);
  const setName = useProfile((s) => s.setName);
  const quiz = usePath((s) => s.quiz);
  const chs = ofLevel(level.n);
  const scored = chs.map((c) => quiz[c.steps.find((s) => s.kind === 'quiz') ? (c.steps.find((s) => s.kind === 'quiz') as { chapter: string }).chapter : ''] ).filter(Boolean) as { right: number; total: number }[];
  const avg = scored.length ? Math.round((scored.reduce((a, q) => a + q.right / q.total, 0) / scored.length) * 100) : 0;
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  if (!complete) {
    return <p className="px-5 pb-6 text-[14.5px] leading-snug text-ink-soft">Finish every step in Level {level.n} to earn it. Quiz scores count toward the certificate.</p>;
  }
  return (
    <div className="flex flex-col gap-3 px-5 pb-6">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name, as it should appear" aria-label="Your name"
        className="glass rounded-2xl px-3 py-2.5 text-[15px] text-ink outline-none placeholder:text-ink-soft" />
      <motion.div className="glass-strong relative overflow-hidden rounded-[26px] px-5 py-6 text-center" initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.playful}
        style={{ boxShadow: '0 0 0 2px var(--teal), var(--shadow)' }}>
        <p className="label text-[10px] text-teal-ink">MedWise stewardship course</p>
        <p className="mt-2 text-[24px] leading-tight text-ink">{name || 'Your name'}</p>
        <p className="mt-1 text-[14px] text-ink-soft">completed Level {level.n}</p>
        <p className="text-[18px] text-ink">{level.title}</p>
        <p className="mt-3 font-mono text-[13px] text-ink">Quiz average {avg}%</p>
        <p className="font-mono text-[11.5px] text-ink-soft">{date}</p>
      </motion.div>
      <Pressable onClick={() => shareCard({ kicker: `Certificate · Level ${level.n}`, title: level.title, score: avg, scoreLabel: 'Quiz average',
        chips: chs.slice(0, 6).map((c) => ({ label: c.title, points: 0 })), line: `${name || 'I'} completed Level ${level.n} of the MedWise stewardship course.` })}
        className="lit rounded-full py-3 text-[15px] font-medium">Share the certificate</Pressable>
      <p className="text-[11px] leading-snug text-ink-soft">Proof of learning in this app. Not yet accredited for CME or CPD credit.</p>
    </div>
  );
}

function ChapterSheet({ chapter, onClose, onMission, onGuide, onRound }: {
  chapter: Chapter | null; onClose: () => void; onMission: (id: string, key: string) => void; onGuide: (id: string, key: string) => void; onRound: (key: string) => void;
}) {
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
    if (s.kind === 'guide') { onGuide(s.id, kk); setActive(null); return; }
    if (s.kind === 'wardround') { onRound(kk); setActive(null); return; }
    if (s.kind === 'hospital') { mark(kk); close(); nav.go('hospital'); return; }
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
                const Icon = s.kind === 'guide' ? DecideIcon : tabIcons[stepIcon[s.kind]];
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
              {st.kind === 'lesson' && lessons[st.id] && <LessonPlayer lesson={lessons[st.id]} onDone={finish} />}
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

/** A five-minute lesson: one headline and one line per slide, with the bugs or drugs it is about. */
function LessonPlayer({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [recall, setRecall] = useState(false);
  const cards = recallFor(lesson.id);
  if (recall) return <RecallDeck cards={cards} intro="Now from memory" onDone={onDone} />;
  const sl = lesson.slides[i];
  const last = i + 1 === lesson.slides.length;
  return (
    <div className="flex flex-col gap-3 px-5 pb-5">
      <div className="flex gap-1" aria-label={`Slide ${i + 1} of ${lesson.slides.length}`}>
        {lesson.slides.map((_, k) => <span key={k} className={`h-1 flex-1 rounded-full ${k <= i ? 'lit' : 'bg-line'}`} />)}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={i} className="glass-strong flex min-h-[230px] flex-col justify-center gap-3 rounded-[26px] px-5 py-6"
          initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28, transition: { duration: 0.12 } }} transition={spring.default}>
          <p className="label text-[9.5px] text-teal-ink">{i + 1} of {lesson.slides.length}</p>
          <p className="text-[23px] leading-tight text-ink"><GlossText text={sl.k} /></p>
          <p className="text-[15.5px] leading-snug text-ink-soft"><GlossText text={sl.t} /></p>
          {(sl.bugs || sl.drugs) && (
            <motion.div className="flex flex-wrap gap-2 pt-1" variants={groupVariants(stagger.base, 0.15)} initial="hidden" animate="show">
              {sl.bugs?.map((b) => orgById[b] && <motion.span key={b} variants={itemVariants}><BugCharacter look={orgById[b]} size={48} mood="idle" /></motion.span>)}
              {sl.drugs?.map((d) => drugById[d] && <motion.span key={d} variants={itemVariants}><DrugToken abbr={drugById[d].abbr} group={drugById[d].aware} size={42} /></motion.span>)}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-[10.5px] text-ink-soft">{lesson.source}</p>
        {i > 0 && <Pressable onClick={() => setI(i - 1)} className="glass-strong rounded-full px-4 py-2.5 text-[14px] text-ink">Back</Pressable>}
        <Pressable onClick={() => (last ? (cards.length ? setRecall(true) : onDone()) : setI(i + 1))} className="lit rounded-full px-5 py-2.5 text-[14px] font-medium">{last ? (cards.length ? 'Recall' : 'Done') : 'Next'}</Pressable>
      </div>
    </div>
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
