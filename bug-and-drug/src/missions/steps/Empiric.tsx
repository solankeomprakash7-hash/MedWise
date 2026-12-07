import { AnimatePresence, motion } from 'framer-motion';
import { useRef, useState } from 'react';
import type { Case } from '../model';
import { drugById, spectrum } from '../../data';
import { aware } from '../../design/tokens';
import { spring } from '../../design/motion';
import { DrugToken } from '../../components/AwareChip';
import { Pressable } from '../../components/Pressable';
import { RulerBar } from '../../components/RulerBar';
import { haptic, tapFeedback, sfx } from '../../systems/feedback';
import { PatientFigure } from '../PatientFigure';

/** Drag drugs from the tray onto the patient (or tap them). The spectrum meter fills as you add. */
export function Empiric({ c, regimen, setRegimen, onNext, allowNone = false }: { c: Case; regimen: string[]; setRegimen: (r: string[]) => void; onNext: () => void; allowNone?: boolean }) {
  const dropRef = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);
  const add = (id: string) => {
    if (regimen.includes(id) || regimen.length >= 3) { haptic(20); return; }
    setRegimen([...regimen, id]);
    sfx.tick();
    haptic(15);
  };
  const remove = (id: string) => setRegimen(regimen.filter((d) => d !== id));
  const inside = (x: number, y: number) => {
    const r = dropRef.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const sp = spectrum(regimen);

  return (
    <div className="flex h-full flex-col px-4 pb-4">
      <p className="label text-[10px] text-teal-ink">{c.syndrome}</p>
      <h2 className="text-[22px] leading-tight text-ink">What do you start now?</h2>
      <motion.div
        ref={dropRef}
        className="glass relative mt-3 rounded-[24px] px-4 pt-2 pb-3"
        animate={{ scale: over ? 1.02 : 1, boxShadow: over ? '0 0 0 2px var(--teal), var(--shadow)' : 'var(--shadow)' }}
        transition={spring.default}
      >
        <PatientFigure drip={regimen.map((d) => aware[drugById[d].aware])} />
        <div className="flex min-h-[48px] items-center gap-2">
          <AnimatePresence initial={false}>
            {regimen.length === 0 && (
              <motion.p key="hint" className="text-[13px] text-ink-soft" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Drag a drug onto the patient, or tap it.
              </motion.p>
            )}
            {regimen.map((d) => (
              <motion.button
                key={d}
                type="button"
                layout
                aria-label={`Remove ${drugById[d].name}`}
                onClick={() => remove(d)}
                className="flex items-center gap-1.5 rounded-full bg-line py-1 pr-2.5 pl-1"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={spring.playful}
              >
                <DrugToken abbr={drugById[d].abbr} group={drugById[d].aware} size={32} />
                <span className="text-[12.5px] text-ink">{drugById[d].name.split(/[- ]/)[0]}</span>
                <span className="text-ink-soft">×</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="label w-16 shrink-0 text-[9.5px] text-ink-soft">Spectrum</span>
          <RulerBar value={sp} className="flex-1" height={5} label="Regimen spectrum" />
          <span className="w-9 text-right font-mono text-[11px] text-ink-soft">{Math.round(sp * 100)}%</span>
        </div>
      </motion.div>

      <p className="label mt-4 text-[10px] text-ink-soft">Drug tray</p>
      <div className="mt-2 grid grid-cols-5 gap-y-3">
        {c.tray.map((id) => {
          const d = drugById[id];
          const used = regimen.includes(id);
          return (
            <div key={id} className="flex flex-col items-center gap-1">
              <motion.div
                drag={!used}
                dragSnapToOrigin
                dragElastic={0.9}
                whileDrag={{ scale: 1.15, zIndex: 30 }}
                whileTap={{ scale: 0.96 }}
                onPointerDown={tapFeedback}
                onDrag={(_, i) => setOver(inside(i.point.x - window.scrollX, i.point.y - window.scrollY))}
                onDragEnd={(_, i) => { setOver(false); if (inside(i.point.x - window.scrollX, i.point.y - window.scrollY)) add(id); }}
                onTap={() => !used && add(id)}
                className={`relative touch-none ${used ? 'opacity-30' : 'cursor-grab'}`}
                role="button"
                aria-label={`Give ${d.name}`}
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') add(id); }}
              >
                <DrugToken abbr={d.abbr} group={d.aware} size={48} />
              </motion.div>
              <span className="w-full truncate text-center text-[10px] text-ink-soft">{d.name.split(/[- ]/)[0]}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-auto pt-4">
        {!regimen.length && allowNone ? (
          <Pressable onClick={onNext} className="glass-strong w-full rounded-full py-3 text-[15px] text-ink">Hold antibiotics and watch 48 hours</Pressable>
        ) : (
          <Pressable disabled={!regimen.length} onClick={onNext} className={`w-full rounded-full py-3 text-[15px] font-medium ${regimen.length ? 'lit' : 'glass text-ink-soft'}`}>
            {regimen.length ? 'Give it, and fast-forward 48 hours' : 'Choose at least one drug'}
          </Pressable>
        )}
      </div>
    </div>
  );
}
