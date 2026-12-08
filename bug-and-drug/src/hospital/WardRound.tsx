import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import data from '../data/wardround.json';
import { drugById } from '../data';
import { useHospital, type Dept } from '../store/hospital';
import { ease, groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { haptic, sfx } from '../systems/feedback';
import { Pressable } from '../components/Pressable';
import { DrugToken } from '../components/AwareChip';
import { CloseIcon } from '../components/Icons';
import { GlossText } from '../components/Gloss';
import { SlotNumber } from '../components/SlotNumber';

interface Option { label: string; regimen: string[]; days: number; points: number; best?: boolean; verdict: string }
interface Patient { id: string; dept: Dept; bed: string; day: number; who: string; now: string[]; status: string; micro: string; options: Option[]; source: string; reviewed: boolean }
export const wardPatients = (data as unknown as { patients: Patient[] }).patients;

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ROUND = 6;

/** Ward Round: six inpatients on day 2 to 6. Switch, narrow, stop or continue. Every choice feeds the hospital. */
export function WardRound({ onClose, onFinish }: { onClose: () => void; onFinish?: (score: number) => void }) {
  const round = useMemo(() => shuffle(wardPatients).slice(0, ROUND).map((p) => ({ ...p, options: shuffle(p.options) })), []);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => round.map(() => null));
  const [done, setDone] = useState(false);
  const p = round[i];
  const pick = picks[i];

  const choose = (k: number) => {
    if (pick != null) return;
    const o = p.options[k];
    haptic(o.best ? [10, 40, 10] : 18);
    if (o.best) sfx.chime(); else sfx.tick();
    setPicks((x) => x.map((v, j) => (j === i ? k : v)));
  };

  const score = Math.round((picks.reduce<number>((a, k, j) => a + (k == null ? 0 : round[j].options[k].points), 0) / (round.length * 100)) * 100);

  const finish = () => {
    const drugDays: Record<string, number> = {};
    round.forEach((pt, j) => { const o = pt.options[picks[j]!]; for (const d of o.regimen) drugDays[d] = (drugDays[d] ?? 0) + o.days; });
    useHospital.getState().applyMission({ caseId: 'wardround', dept: 'ward', score, drugDays });
    setDone(true);
    onFinish?.(score);
  };

  return (
    <motion.div className="fixed inset-0 z-[55] flex flex-col bg-sky/70 backdrop-blur-xl" role="dialog" aria-label="Ward Round"
      initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40, transition: { duration: 0.25, ease: ease.exit } }} transition={spring.default}>
      <div className="flex items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+12px)] pb-2">
        <Pressable onClick={onClose} aria-label="Close ward round" className="glass-strong grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink"><CloseIcon /></Pressable>
        <div className="min-w-0 flex-1">
          <p className="label truncate text-[9.5px] text-ink-soft">{done ? 'Round complete' : `Ward Round · patient ${i + 1} of ${round.length}`}</p>
          <div className="mt-1.5 flex gap-1">
            {round.map((pt, j) => {
              const k = picks[j];
              const c = k == null ? 'bg-line' : pt.options[k].best ? 'bg-ok' : pt.options[k].points > 0 ? 'bg-watch' : 'bg-rose';
              return <span key={pt.id} className={`h-1.5 flex-1 rounded-full ${c}`} />;
            })}
          </div>
        </div>
      </div>
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+16px)]">
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.div key="done" className="flex flex-col items-center gap-3 pt-6 text-center" variants={groupVariants(stagger.loose)} initial="hidden" animate="show">
              <motion.p variants={itemVariants} className="label text-teal-ink">Round score</motion.p>
              <motion.div variants={itemVariants}><SlotNumber value={score} height={64} className="text-[56px] text-ink" /></motion.div>
              <motion.p variants={itemVariants} className="max-w-[300px] text-[15px] leading-snug text-ink">
                {score >= 80 ? 'A tight round. Switched, narrowed and stopped on time.' : score >= 50 ? 'Mostly sound. Look again at the reds.' : 'Too many drugs kept going. Day 3 is the time to act.'}
              </motion.p>
              <motion.p variants={itemVariants} className="max-w-[300px] text-[12.5px] leading-snug text-ink-soft">Your prescribing went into the Ward. Check the hospital meters.</motion.p>
              <motion.div variants={itemVariants} className="mt-2 flex gap-2">
                <Pressable onClick={onClose} className="lit rounded-full px-5 py-2.5 text-[15px]">{onFinish ? 'Done' : 'Back to hospital'}</Pressable>
              </motion.div>
              <motion.p variants={itemVariants} className="mt-4 max-w-[320px] text-[11px] leading-snug text-ink-soft">Educational use only, not a prescribing tool. Follow local antibiogram and institutional policy.</motion.p>
            </motion.div>
          ) : (
            <motion.div key={p.id} className="flex flex-col gap-3" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30, transition: { duration: 0.15 } }} transition={spring.default}>
              <div className="glass-strong rounded-[24px] px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="label text-[9.5px] text-teal-ink">{p.bed} · day {p.day}</span>
                  <span className="label text-[9.5px] text-ink-soft">{p.dept === 'icu' ? 'ICU' : 'Ward'}</span>
                </div>
                <p className="mt-0.5 text-[19px] leading-tight text-ink">{p.who}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="label text-[9px] text-ink-soft">On</span>
                  {p.now.map((d) => <DrugToken key={d} abbr={drugById[d].abbr} group={drugById[d].aware} size={28} />)}
                  <span className="truncate text-[12.5px] text-ink-soft">{p.now.map((d) => drugById[d].name.split(/[- ]/)[0]).join(' + ')}</span>
                </div>
                <p className="mt-2 text-[14px] leading-snug text-ink"><GlossText text={p.status} /></p>
                <p className="mt-1 text-[14px] leading-snug text-teal-ink"><GlossText text={p.micro} /></p>
              </div>
              <p className="label px-1 text-[10px] text-ink-soft">Your call today</p>
              <div className="flex flex-col gap-2">
                {p.options.map((o, k) => {
                  const chosen = pick === k, shown = pick != null;
                  const tone = !shown ? '' : o.best ? 'ring-2 ring-ok' : chosen ? (o.points > 0 ? 'ring-2 ring-watch' : 'ring-2 ring-rose') : 'opacity-60';
                  return (
                    <Pressable key={k} onClick={() => choose(k)} disabled={shown} className={`glass rounded-[20px] px-4 py-3 text-left transition-opacity ${tone}`}>
                      <div className="flex items-center gap-2">
                        <span className="flex-1 text-[14.5px] leading-snug text-ink">{o.label}</span>
                        {shown && (o.best || chosen) && <span className={`label shrink-0 text-[9px] ${o.best ? 'text-ok' : o.points > 0 ? 'text-ink' : 'text-rose'}`}>{o.best ? 'Best' : o.points > 0 ? 'Defensible' : 'Avoid'}</span>}
                      </div>
                      {shown && (o.best || chosen) && (
                        <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.3, ease: ease.enter }} className="mt-1 text-[12.5px] leading-snug text-ink-soft">{o.verdict}</motion.p>
                      )}
                    </Pressable>
                  );
                })}
              </div>
              {pick != null && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between gap-3 pt-1">
                  <p className="min-w-0 flex-1 text-[10.5px] leading-snug text-ink-soft">{p.source}</p>
                  <Pressable onClick={() => (i + 1 < round.length ? setI(i + 1) : finish())} className="lit shrink-0 rounded-full px-5 py-2.5 text-[15px]">
                    {i + 1 < round.length ? 'Next bed' : 'Finish round'}
                  </Pressable>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
