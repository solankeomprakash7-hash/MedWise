import { motion } from 'framer-motion';
import { useEffect } from 'react';
import type { Case, Option, Result, Variant } from '../model';
import { finalRegimen } from '../model';
import { drugById, orgById } from '../../data';
import { ease, spring } from '../../design/motion';
import { useReducedMotion, isLowPower } from '../../systems/motionPrefs';
import { haptic, sfx } from '../../systems/feedback';
import { BugCharacter } from '../../components/BugCharacter';
import { DrugToken } from '../../components/AwareChip';
import { Pressable } from '../../components/Pressable';
import { RulerBar } from '../../components/RulerBar';
import { SlotNumber } from '../../components/SlotNumber';
import { PatientFigure } from '../PatientFigure';
import { GlossText } from '../../components/Gloss';
import app from '../../data/app.json';

export function Outcome({ c, v, r, option, empiric, onShare, onBack, onNext }: {
  c: Case; v: Variant; r: Result; option: Option; empiric: string[]; onShare: () => void; onBack: () => void; onNext: () => void;
}) {
  const reduced = useReducedMotion();
  const great = r.total >= 80;
  useEffect(() => {
    const id = window.setTimeout(() => { if (option.best || great) sfx.chime(); haptic(great ? 35 : 12); }, 900);
    return () => window.clearTimeout(id);
  }, [option.best, great]);
  const bestReg = finalRegimen(r.best, empiric);
  const n = isLowPower() ? 10 : 22;

  return (
    <div className="flex flex-col gap-3 px-4 pb-6">
      <div className="glass relative overflow-hidden rounded-[24px] px-4 pt-3 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-36 shrink-0"><PatientFigure state={r.good ? 'better' : 'worse'} drip={finalRegimen(option, empiric).map(() => r.good ? '#2E9E6A' : '#d9576f')} /></div>
          {v.culprit && (
            <motion.div initial={{ scale: 1 }} animate={r.good ? { scaleY: [1, 0.7, 0.85], scaleX: [1, 1.15, 1.05], opacity: [1, 1, 0.55] } : { scale: [1, 1.1, 1] }} transition={{ duration: 0.9, delay: 0.4 }}>
              <BugCharacter look={orgById[v.culprit]} size={64} mood={r.good ? 'hit' : 'shield'} />
            </motion.div>
          )}
        </div>
        <p className="mt-1 text-[16px] leading-snug text-ink">{r.good ? c.outcome.good : c.outcome.poor}</p>
        {(r.events.cdiff || r.events.aki) && (
          <p className="mt-1 text-[13.5px] text-rose">{[r.events.cdiff && 'Day 6: C. difficile diarrhoea.', r.events.aki && 'Creatinine climbs: acute kidney injury.'].filter(Boolean).join(' ')}</p>
        )}
      </div>

      <div className="relative flex items-end justify-between px-1">
        <div>
          <p className="label text-[10px] text-ink-soft">Stewardship score</p>
          <SlotNumber value={r.total} className="text-[52px] font-light text-ink" />
        </div>
        <p className="mb-3 font-mono text-[14px] text-ink-soft">/ 100</p>
        {great && !reduced && Array.from({ length: n }, (_, i) => {
          const a = -Math.PI / 2 + (i / n - 0.5) * 2.4;
          return (
            <motion.span key={i} className="pointer-events-none absolute bottom-6 left-10 h-2 w-1.5 rounded-sm" style={{ background: i % 2 ? '#2E9E6A' : '#7fd3a8' }}
              initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
              animate={{ x: Math.cos(a) * (80 + (i % 5) * 20), y: Math.sin(a) * (70 + (i % 3) * 25), opacity: [0, 1, 0], rotate: 200 }}
              transition={{ delay: 1.6, duration: 1.1, ease: ease.enter }} />
          );
        })}
      </div>
      <RulerBar value={r.total / 100} label="Stewardship score" />

      <div className="flex flex-wrap gap-1.5">
        {r.chips.map((ch, i) => (
          <motion.span
            key={ch.label}
            className={`rounded-full px-2.5 py-1 text-[12.5px] ${ch.points > 0 ? 'bg-access/15 text-ok' : ch.points < 0 ? 'bg-rose/15 text-rose' : 'bg-line text-ink-soft'}`}
            initial={{ opacity: 0, scale: 0.6, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ ...spring.playful, delay: reduced ? 0 : 1.2 + i * 0.06 }}
          >
            {ch.label}{ch.points ? ` ${ch.points > 0 ? '+' : ''}${ch.points}` : ''}
          </motion.span>
        ))}
      </div>

      {!option.best && (
        <motion.div
          className="relative rounded-[20px] p-[2px]"
          style={{ background: 'linear-gradient(120deg, #2E9E6A, #18ab97, #3f8fd6, #2E9E6A)', backgroundSize: '300% 100%' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, backgroundPositionX: ['0%', '100%'] }}
          transition={{ opacity: { delay: 1.6 }, backgroundPositionX: { duration: 2.5, repeat: Infinity, ease: 'linear' } }}
        >
          <div className="glass-strong flex items-center gap-3 rounded-[18px] px-3.5 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="label text-[9.5px] text-ok">The steward's move</p>
              <p className="text-[14px] leading-snug text-ink">{r.best.label}, for {c.duration.best} days</p>
            </div>
            <div className="flex -space-x-2">{bestReg.map((d) => <DrugToken key={d} abbr={drugById[d].abbr} group={drugById[d].aware} size={30} />)}</div>
          </div>
        </motion.div>
      )}

      <p className="text-[14px] leading-snug text-ink"><span className="text-ink-soft">Your choice: </span><GlossText text={option.verdict} /></p>
      <p className="text-[14px] leading-snug text-ink-soft"><GlossText text={c.empiric.explain} /></p>
      <p className="text-[14px] leading-snug text-ink-soft"><GlossText text={c.duration.explain.replace(' TODO_VERIFY', '')} /></p>
      <p className="text-[11.5px] leading-snug text-ink-soft">{app.disclaimer}</p>

      <div className="mt-1 flex gap-2">
        <Pressable onClick={onShare} className="glass-strong rounded-full px-4 py-3 text-[14px] text-ink">Share</Pressable>
        <Pressable onClick={onBack} className="glass-strong rounded-full px-4 py-3 text-[14px] text-ink">Missions</Pressable>
        <Pressable onClick={onNext} className="lit flex-1 rounded-full py-3 text-[14px] font-medium">Next case</Pressable>
      </div>
    </div>
  );
}
