import { AnimatePresence, motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useRef, useState } from 'react';
import { cases } from './model';
import { orgById } from '../data';
import { useMissions } from '../store/missions';
import { useHospital, deptIndex } from '../store/hospital';
import { groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { haptic } from '../systems/feedback';
import { useReducedMotion } from '../systems/motionPrefs';
import { Pressable } from '../components/Pressable';
import { RulerBar } from '../components/RulerBar';
import { BugCharacter } from '../components/BugCharacter';
import { DailyCard } from '../daily/DailyCase';
import { MissionPlayer } from './MissionPlayer';

const deptName = { casualty: 'Casualty', ward: 'Ward', icu: 'ICU' } as const;
const PULL = 72;

/** Missions hub: daily case, a "case of the shift", then every case. Pull down to re-plate the shift. */
export function MissionsScreen() {
  const best = useMissions((s) => s.best);
  const played = useMissions((s) => s.played);
  const prev = useHospital((s) => s.prev);
  const [active, setActive] = useState<string | null>(null);
  const [shift, setShift] = useState(() => played % cases.length);
  const reduced = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const pull = useMotionValue(0);
  const swirl = useTransform(pull, [0, PULL], [0, 300]);
  const plateOpacity = useTransform(pull, [0, PULL * 0.5, PULL], [0, 0.6, 1]);
  const start = useRef<number | null>(null);
  const done = Object.keys(best).length;
  const featured = cases[shift];

  const onDown = (e: React.PointerEvent) => { if ((scroller.current?.scrollTop ?? 0) <= 0) start.current = e.clientY; };
  const onMove = (e: React.PointerEvent) => {
    if (start.current == null) return;
    const dy = e.clientY - start.current;
    pull.set(dy > 0 ? Math.min(PULL * 1.3, dy * 0.5) : 0);
  };
  const onUp = () => {
    if (start.current == null) return;
    start.current = null;
    if (pull.get() >= PULL) {
      haptic(15);
      animate(pull, PULL, { duration: 0.01 });
      setTimeout(() => {
        setShift((s) => (s + 1 + Math.floor(Math.random() * (cases.length - 1))) % cases.length);
        animate(pull, 0, spring.default);
      }, reduced ? 0 : 650);
    } else animate(pull, 0, spring.default);
  };

  return (
    <div
      ref={scroller}
      className="no-scrollbar relative h-full overflow-y-auto pb-4"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
    >
      {/* pull-to-refresh: a petri dish swirls */}
      <motion.div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center" style={{ opacity: plateOpacity, height: pull }} aria-hidden>
        <motion.svg width="40" height="40" viewBox="-20 -20 40 40" className="mt-2" style={{ rotate: swirl }}>
          <circle r="17" fill="var(--agar-b, #f3e2c0)" stroke="var(--line)" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} r={2.4 - i * 0.2} cx={Math.cos(i * 1.4) * (4 + i * 2)} cy={Math.sin(i * 1.4) * (4 + i * 2)} fill={['#8C74E6', '#F0839C', '#18ab97'][i % 3]} />
          ))}
        </motion.svg>
      </motion.div>
      <motion.div style={{ y: pull }}>
        <motion.div variants={groupVariants(stagger.base)} initial="hidden" animate="show">
          <motion.header variants={itemVariants} className="px-5 pt-1">
            <p className="label text-teal-ink">Casualty Missions</p>
            <h1 className="text-[26px] text-ink">Narrowest drug. Shortest time.</h1>
          </motion.header>
          <motion.div variants={itemVariants} className="flex items-center gap-3 px-5 pt-2">
            <RulerBar className="flex-1" value={done / cases.length} label="Cases cleared" />
            <span className="font-mono text-[12px] text-ink-soft tnum">{done}/{cases.length}</span>
          </motion.div>
          <motion.div variants={itemVariants} className="px-3 pt-3"><DailyCard /></motion.div>
          <motion.div variants={itemVariants} className="px-3 pt-3">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={featured.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={spring.default}>
                <Pressable onClick={() => setActive(featured.id)} className="glass-strong relative w-full overflow-hidden rounded-[28px] px-4 pt-3 pb-4 text-left">
                  <p className="label text-[9.5px] text-ink-soft">Case of the shift · {deptName[featured.department]}</p>
                  <p className="mt-0.5 text-[22px] leading-tight text-ink">{featured.title}</p>
                  <p className="mt-0.5 text-[13.5px] text-ink-soft">{featured.patient.name}, {featured.patient.age} · {featured.patient.place}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="lit rounded-full px-4 py-2 text-[14px] font-medium">Take the case</span>
                    <span className="label text-[9px] text-ink-soft">Pull down to swap</span>
                  </div>
                </Pressable>
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <motion.p variants={itemVariants} className="label px-5 pt-4 text-[10px] text-ink-soft">All cases</motion.p>
        </motion.div>
        <motion.div className="flex flex-col gap-2 px-3 pt-2" variants={groupVariants(stagger.tight, 0.15)} initial="hidden" animate="show">
          {cases.map((c) => {
            const b = best[c.id];
            const heat = deptIndex(prev, c.department);
            const culprit = c.variants[0].culprit;
            return (
              <motion.div key={c.id} variants={itemVariants}>
                <Pressable onClick={() => setActive(c.id)} className="glass flex w-full items-center gap-3 rounded-[22px] px-3 py-2.5 text-left">
                  <span className="grid h-11 w-11 shrink-0 place-items-center">
                    {culprit && b != null ? <BugCharacter look={orgById[culprit]} size={40} /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-line font-mono text-[13px] text-ink-soft">?</span>}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] text-ink">{c.level === 'clinician' && <span className="label mr-1.5 rounded-full bg-rose/15 px-1.5 py-0.5 align-middle text-[8.5px] text-rose">Hard</span>}{c.title}</p>
                    <p className="truncate text-[12px] text-ink-soft">{c.syndrome}</p>
                  </div>
                  <span className="label shrink-0 rounded-full px-2 py-0.5 text-[9px]" style={{ background: heat > 0.3 ? 'rgba(217,87,111,0.16)' : 'var(--line)', color: heat > 0.3 ? 'var(--rose)' : 'var(--ink-soft)' }}>{deptName[c.department]}</span>
                  <span className="w-9 shrink-0 text-right font-mono text-[15px] tnum text-ink">{b ?? '–'}</span>
                </Pressable>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>
      <AnimatePresence>
        {active && <MissionPlayer key={active} caseId={active} onClose={() => setActive(null)} onNext={(id) => setActive(id)} />}
      </AnimatePresence>
    </div>
  );
}
