import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { caseById, cases, pickVariant, scoreMission, finalRegimen, type Option, type Result } from './model';
import { useHospital } from '../store/hospital';
import { useMissions } from '../store/missions';
import { useGame } from '../store/game';
import { useTrack } from '../store/profile';
import { spring, ease } from '../design/motion';
import { Pressable } from '../components/Pressable';
import { CloseIcon } from '../components/Icons';
import { Triage } from './steps/Triage';
import { Empiric } from './steps/Empiric';
import { FastForward } from './steps/FastForward';
import { Results } from './steps/Results';
import { Decide } from './steps/Decide';
import { Outcome } from './steps/Outcome';
import { shareCard } from '../share/shareCard';

const STEPS = ['Triage', 'Start', '48 h', 'Culture', 'Decide', 'Outcome'] as const;

/** A full-screen Casualty Mission: one step at a time, with a ruler showing progress. */
export function MissionPlayer({ caseId, onClose, onNext, onComplete }: { caseId: string; onClose: () => void; onNext: (id: string) => void; onComplete?: (score: number) => void }) {
  const c = caseById[caseId];
  const clinician = useTrack() === 'clinician';
  const attempts = useMissions((s) => s.attempts[caseId] ?? 0);
  const v = useMemo(() => pickVariant(c, useHospital.getState().prev[c.department], attempts + Date.now() % 997), [caseId]); // eslint-disable-line react-hooks/exhaustive-deps
  const [step, setStep] = useState(0);
  const [cultures, setCultures] = useState(true);
  const [empiric, setEmpiric] = useState<string[]>([]);
  const [option, setOption] = useState<Option | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const effective = useMemo(() => v.targets.every((t) => empiric.some((d) => t.drugs.includes(d))), [v, empiric]);

  const pending = useRef<{ kind: 'bug' | 'drug'; id: string }[]>([]);
  useEffect(() => () => { const g = useGame.getState(); pending.current.forEach((u) => g.unlock(u)); }, []);
  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const finish = () => {
    if (!option || days == null) return;
    const r = scoreMission(c, v, { cultures, empiric, option, days });
    setResult(r);
    useHospital.getState().applyMission({ caseId, dept: c.department, score: r.total, drugDays: r.drugDays });
    useMissions.getState().record(caseId, r.total);
    onComplete?.(r.total);
    // new cards drop in once the player leaves the outcome, so they never cover the score
    if (v.culprit) pending.current.push({ kind: 'bug', id: v.culprit });
    for (const d of new Set([...empiric, ...finalRegimen(option, empiric)])) pending.current.push({ kind: 'drug', id: d });
    next();
  };
  const nextCase = () => {
    const i = cases.findIndex((x) => x.id === caseId);
    onNext(cases[(i + 1) % cases.length].id);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[55] flex flex-col bg-sky/70 backdrop-blur-xl"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40, transition: { duration: 0.25, ease: ease.exit } }}
      transition={spring.default}
      role="dialog"
      aria-label={`Mission: ${c.title}`}
    >
      <div className="flex items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+12px)] pb-2">
        <Pressable onClick={onClose} aria-label="Close mission" className="glass-strong grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink"><CloseIcon /></Pressable>
        <div className="min-w-0 flex-1">
          <p className="label truncate text-[9.5px] text-ink-soft">{STEPS[step]} · {c.syndrome}</p>
          <div className="mt-1.5 flex gap-1" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
            {STEPS.map((s, i) => (
              <div key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <motion.div className="lit h-full origin-left rounded-full" initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={spring.default} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="relative flex-1 overflow-y-auto overflow-x-hidden pt-2 pb-[calc(env(safe-area-inset-bottom)+12px)]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28, transition: { duration: 0.18, ease: ease.exit } }}
            transition={spring.default}
          >
            {step === 0 && <Triage c={c} cultures={cultures} setCultures={setCultures} onNext={next} />}
            {step === 1 && <Empiric c={c} regimen={empiric} setRegimen={setEmpiric} onNext={next} allowNone={clinician} />}
            {step === 2 && <FastForward c={c} v={v} effective={effective} cultures={cultures} onDone={next} />}
            {step === 3 && <Results v={v} cultures={cultures} effective={effective} onNext={next} />}
            {step === 4 && <Decide c={c} v={v} empiric={empiric} option={option} setOption={setOption} days={days} setDays={setDays} onFinish={finish} clinician={clinician} />}
            {step === 5 && result && option && (
              <Outcome
                c={c} v={v} r={result} option={option} empiric={empiric}
                onShare={() => shareCard({ kicker: 'Casualty Mission', title: c.title, score: result.total, scoreLabel: 'Stewardship score', chips: result.chips, line: 'Narrowest drug that works, for the shortest time that works.' })}
                onBack={onClose}
                onNext={nextCase}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
