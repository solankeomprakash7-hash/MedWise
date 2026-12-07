import { AnimatePresence, motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { useSettings, type MotionPref, type PowerPref, type ThemePref } from '../store/settings';
import { haptic, sfx } from '../systems/feedback';
import { Pressable } from './Pressable';
import { RulerBar } from './RulerBar';
import { Segmented } from './Segmented';
import { Sheet } from './Sheet';
import app from '../data/app.json';
import { useProfile, type Role } from '../store/profile';

/** Settings and About, in a frosted sheet. Hidden: tap the version 7 times for Review Mode. */
export function SettingsSheet({ open, onClose, onOpenReview }: { open: boolean; onClose: () => void; onOpenReview: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Settings and about" title={<h2 className="text-[24px] text-ink">Settings</h2>}>
      <SheetBody onOpenReview={onOpenReview} />
    </Sheet>
  );
}

function SheetBody({ onOpenReview }: { onOpenReview: () => void }) {
  const s = useSettings();
  const role = useProfile((p) => p.role);
  const setRole = useProfile((p) => p.setRole);
  const powerNote = s.power === 'auto' ? (s.autoLowPower ? 'Auto chose Saver for this phone.' : 'Auto chose Full for this phone.') : 'Saver halves particles, drops blur.';
  return (
    <motion.div className="px-5 pt-1 pb-6" variants={groupVariants(stagger.base, 0.08)} initial="hidden" animate="show">
      <Row title="I am" note={role === 'intern' || role === 'resident' ? 'Clinical tabs: missions, ward round.' : 'Learning tabs: path and exam.'}>
        <Segmented<Role> id="role" small value={role ?? 'student'} onChange={setRole} options={[['student', 'MBBS'], ['final', 'Final'], ['intern', 'Intern'], ['resident', 'Resident']]} />
      </Row>
      <Row title="Theme" note="System follows your phone.">
        <Segmented<ThemePref> id="theme" small value={s.theme} onChange={s.setTheme} options={[['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} />
      </Row>
      <Row title="Motion" note="Reduced swaps motion for fades.">
        <Segmented<MotionPref> id="motion" small value={s.motion} onChange={s.setMotion} options={[['system', 'Auto'], ['reduced', 'Less'], ['full', 'Full']]} />
      </Row>
      <Row title="Power" note={powerNote}>
        <Segmented<PowerPref> id="power" small value={s.power} onChange={s.setPower} options={[['auto', 'Auto'], ['saver', 'Saver'], ['full', 'Full']]} />
      </Row>
      <Row title="Sound" note="Soft synthesised cues.">
        <Switch on={s.sound} label="Sound" onChange={(v) => { s.setSound(v); if (v) setTimeout(() => sfx.chime(), 30); }} />
      </Row>
      <Row title="Haptics" note="A tiny buzz on every tap.">
        <Switch on={s.haptics} label="Haptics" onChange={s.setHaptics} />
      </Row>
      <About onOpenReview={onOpenReview} />
    </motion.div>
  );
}

function Row({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <motion.div variants={itemVariants} className="flex items-center justify-between gap-3 border-b border-line py-3">
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-ink">{title}</p>
        <p className="truncate text-[12.5px] text-ink-soft">{note}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </motion.div>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${on ? 'lit' : 'bg-line'}`}>
      <motion.span className="absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow" animate={{ x: on ? 20 : 0 }} transition={spring.playful} />
    </Pressable>
  );
}

const TAPS = 7;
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
    if (n >= TAPS) { haptic(40); sfx.chime(); unlock(); setTaps(0); onOpenReview(); }
  };
  const left = TAPS - taps;
  return (
    <motion.div variants={itemVariants} className="pt-6">
      <p className="label text-teal-ink">About</p>
      <p className="mt-1 text-[22px] font-light leading-snug text-ink">{app.tagline}</p>
      <div className="glass mt-4 rounded-2xl px-4 py-3">
        <p className="label text-[10px] text-rose">Educational use only</p>
        <p className="mt-1 text-[13.5px] leading-snug text-ink-soft">{app.disclaimer}</p>
      </div>
      <div className="mt-5 flex items-center justify-between">
        <Pressable feedback={false} onPointerDown={() => haptic(8)} onClick={tapVersion} className="-ml-1 rounded-md px-1 py-1 text-left" aria-label={`Version ${app.version}`}>
          <span className="font-mono text-[12px] text-ink-soft">v{app.version}</span>
        </Pressable>
        <AnimatePresence mode="wait">
          {unlocked ? (
            <motion.div key="open" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={spring.playful}>
              <Pressable onClick={onOpenReview} className="glass-strong rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink">Review Mode</Pressable>
            </motion.div>
          ) : taps >= 3 ? (
            <motion.span key={left} className="font-mono text-[11px] text-ink-soft" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
              {left} more {left === 1 ? 'tap' : 'taps'}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      {taps > 0 && !unlocked && <RulerBar value={taps / TAPS} height={3} className="mt-2" label="Review Mode unlock" />}
      <p className="mt-5 font-mono text-[11px] text-ink-soft">MedWise · @medwisee</p>
    </motion.div>
  );
}
