import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { useRef, useState } from 'react';
import { ease, groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { useSettings, type MotionPref, type PowerPref } from '../store/settings';
import { useReducedMotion } from '../systems/motionPrefs';
import { haptic, sfx } from '../systems/feedback';
import { Pressable } from './Pressable';
import { CloseIcon } from './Icons';
import { RulerBar } from './RulerBar';
import app from '../data/app.json';

interface Props {
  open: boolean;
  onClose: () => void;
  onOpenReview: () => void;
}

/** Settings and About, as a bottom sheet you can drag down to close. */
export function SettingsSheet({ open, onClose, onOpenReview }: Props) {
  const reduced = useReducedMotion();
  const drag = useDragControls();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: ease.exit } }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.section
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Settings and about"
            className="pb-safe fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88vh] max-w-md overflow-y-auto rounded-t-[22px] bg-cream text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.35)] no-scrollbar"
            initial={reduced ? { opacity: 0 } : { y: '100%' }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: '100%', transition: { duration: 0.24, ease: ease.exit } }}
            transition={reduced ? { duration: 0.2 } : spring.sheet}
            drag={reduced ? false : 'y'}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.9 }}
            onDragEnd={(_, i) => {
              if (i.offset.y > 110 || i.velocity.y > 600) onClose();
            }}
          >
            <div
              className="sticky top-0 z-10 flex cursor-grab touch-none flex-col items-center bg-cream pt-2.5 active:cursor-grabbing"
              onPointerDown={(e) => drag.start(e)}
            >
              <span className="h-1 w-10 rounded-full bg-ink/20" />
              <div className="flex w-full items-center justify-between px-5 pt-3 pb-2">
                <h2 className="font-display text-[24px]">Settings</h2>
                <Pressable onClick={onClose} aria-label="Close" className="-mr-2 grid h-10 w-10 place-items-center rounded-full text-ink/60">
                  <CloseIcon width={20} height={20} />
                </Pressable>
              </div>
              <div className="h-px w-full bg-ink/10" />
            </div>
            <SheetBody onOpenReview={onOpenReview} />
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}

function SheetBody({ onOpenReview }: { onOpenReview: () => void }) {
  const s = useSettings();
  const powerNote = s.power === 'auto' ? (s.autoLowPower ? 'Saver on: this phone' : 'Full: this phone') : null;
  return (
    <motion.div className="px-5 pt-4 pb-6" variants={groupVariants(stagger.base, 0.08)} initial="hidden" animate="show">
      <Row title="Motion" note="System follows your phone.">
        <Segmented<MotionPref>
          id="motion"
          value={s.motion}
          onChange={s.setMotion}
          options={[['system', 'System'], ['reduced', 'Reduced'], ['full', 'Full']]}
        />
      </Row>
      <Row title="Power" note={powerNote ?? 'Saver halves particles for older phones.'}>
        <Segmented<PowerPref>
          id="power"
          value={s.power}
          onChange={s.setPower}
          options={[['auto', 'Auto'], ['saver', 'Saver'], ['full', 'Full']]}
        />
      </Row>
      <Row title="Sound" note="Soft synthesised cues. Off by default.">
        <Switch
          on={s.sound}
          label="Sound"
          onChange={(v) => {
            s.setSound(v);
            if (v) setTimeout(() => sfx.chime(), 30);
          }}
        />
      </Row>
      <Row title="Haptics" note="A tiny buzz on every tap, where supported.">
        <Switch on={s.haptics} label="Haptics" onChange={s.setHaptics} />
      </Row>
      <About onOpenReview={onOpenReview} />
    </motion.div>
  );
}

function Row({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <motion.div variants={itemVariants} className="flex items-center justify-between gap-4 border-b border-ink/10 py-3.5">
      <div className="min-w-0">
        <p className="text-[15px] font-medium">{title}</p>
        <p className="truncate text-[12.5px] text-ink-soft">{note}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </motion.div>
  );
}

function Segmented<T extends string>({ id, value, onChange, options }: { id: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="relative flex rounded-full bg-ink/[0.06] p-0.5" role="radiogroup" aria-label={id}>
      {options.map(([v, label]) => {
        const on = v === value;
        return (
          <Pressable
            key={v}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={`relative rounded-full px-2.5 py-1.5 font-mono text-[11px] tracking-[0.04em] uppercase ${on ? 'text-cream' : 'text-ink/60'}`}
          >
            {on && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-ink" transition={spring.default} />}
            <span className="relative">{label}</span>
          </Pressable>
        );
      })}
    </div>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${on ? 'bg-access' : 'bg-ink/15'}`}
    >
      <motion.span
        className="absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow"
        animate={{ x: on ? 20 : 0 }}
        transition={spring.playful}
      />
    </Pressable>
  );
}

const TAPS_TO_UNLOCK = 7;

function About({ onOpenReview }: { onOpenReview: () => void }) {
  const unlocked = useSettings((s) => s.reviewUnlocked);
  const unlock = useSettings((s) => s.unlockReview);
  const [taps, setTaps] = useState(0);
  const resetRef = useRef<number>();

  const tapVersion = () => {
    if (unlocked) return onOpenReview();
    window.clearTimeout(resetRef.current);
    resetRef.current = window.setTimeout(() => setTaps(0), 2500);
    const n = taps + 1;
    setTaps(n);
    if (n >= TAPS_TO_UNLOCK) {
      haptic(40);
      sfx.chime();
      unlock();
      setTaps(0);
      onOpenReview();
    }
  };
  const left = TAPS_TO_UNLOCK - taps;

  return (
    <motion.div variants={itemVariants} className="pt-6">
      <p className="eyebrow text-brand">About</p>
      <p className="mt-1 font-display text-[22px] leading-snug">{app.tagline}</p>
      <div className="mt-4 rounded-xl border border-ink/15 bg-white/40 px-4 py-3">
        <p className="eyebrow text-reserve">Educational use only</p>
        <p className="mt-1 text-[13.5px] leading-snug text-ink-soft">{app.disclaimer}</p>
      </div>
      <div className="mt-5 flex items-center justify-between">
        <Pressable feedback={false} onPointerDown={() => haptic(8)} onClick={tapVersion} className="-ml-1 rounded-md px-1 py-1 text-left" aria-label={`Version ${app.version}`}>
          <span className="font-mono text-[12px] text-ink/50">
            v{app.version} · {app.phase}
          </span>
        </Pressable>
        <AnimatePresence mode="wait">
          {unlocked ? (
            <motion.div key="open" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={spring.playful}>
              <Pressable onClick={onOpenReview} className="rounded-full border border-ink/20 px-3 py-1.5 font-mono text-[11px] tracking-[0.06em] uppercase">
                Review Mode
              </Pressable>
            </motion.div>
          ) : taps >= 3 ? (
            <motion.span
              key={left}
              className="font-mono text-[11px] text-ink/50"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              {left} more {left === 1 ? 'tap' : 'taps'}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      {taps > 0 && !unlocked && <RulerBar value={taps / TAPS_TO_UNLOCK} tone="light" height={3} className="mt-2" label="Review Mode unlock" />}
      <p className="mt-5 font-mono text-[11px] text-ink/40">MedWise · @medwisee</p>
    </motion.div>
  );
}
