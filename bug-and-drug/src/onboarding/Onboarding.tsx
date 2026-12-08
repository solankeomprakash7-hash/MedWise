import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useProfile, trackOf, type Role } from '../store/profile';
import { groupVariants, itemVariants, spring, stagger, ease } from '../design/motion';
import { Pressable } from '../components/Pressable';
import { tabIcons } from '../components/Icons';
import logoMark from '../assets/logo-mark.png';
import type { TabId } from '../store/nav';

const ROLES: { id: Role; title: string; line: string }[] = [
  { id: 'student', title: '2nd–3rd year MBBS', line: 'Learning micro and pharmac for exams' },
  { id: 'final', title: 'Final year MBBS', line: 'Revising, starting to think clinically' },
  { id: 'intern', title: 'Intern', line: 'Writing the first antibiotic orders' },
  { id: 'resident', title: 'Resident', line: 'Running wards, ICU and stewardship' },
];

const TOUR: Record<'student' | 'clinician', { tab: TabId; title: string; line: string }[]> = {
  student: [
    { tab: 'learn', title: 'Learn', line: 'Five levels, from Gram stain to running stewardship. Start at Level 1.' },
    { tab: 'decide', title: 'Decide', line: 'The bedside answer: no antibiotic, or which one and how long.' },
    { tab: 'practice', title: 'Practice', line: 'Cases, daily challenge, MCQs and viva.' },
    { tab: 'library', title: 'Library', line: 'Bug and drug cards, the coverage map and mechanism animations.' },
  ],
  clinician: [
    { tab: 'decide', title: 'Decide', line: 'Problem first: no antibiotic, or the drug, dose and stop date.' },
    { tab: 'learn', title: 'Learn', line: 'Start at Level 3: sepsis, cultures, time-outs, resistant bugs.' },
    { tab: 'practice', title: 'Practice', line: 'Messy cases: kidneys, allergies, "don’t treat".' },
    { tab: 'hospital', title: 'Hospital', line: 'Ward round, your antibiogram, resistance creep.' },
  ],
};

/** First run: who are you? Then a four-line tour of the tabs that matter for you. */
export function Onboarding({ onDone }: { onDone: (start: TabId) => void }) {
  const setRole = useProfile((s) => s.setRole);
  const [role, pick] = useState<Role | null>(null);
  const [step, setStep] = useState(0);
  const track = trackOf(role);
  return (
    <motion.div className="fixed inset-0 z-[70] overflow-y-auto bg-sky/80 backdrop-blur-2xl"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3, ease: ease.exit } }}
      role="dialog" aria-label="Welcome">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-5 pt-[calc(env(safe-area-inset-top)+28px)] pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div key="who" className="flex flex-1 flex-col" variants={groupVariants(stagger.base)} initial="hidden" animate="show" exit={{ opacity: 0, x: -24 }}>
              <motion.img variants={itemVariants} src={logoMark} alt="" width={36} height={40} className="h-10 w-auto self-start" />
              <motion.h1 variants={itemVariants} className="mt-4 text-[30px] leading-tight text-ink">Who's learning today?</motion.h1>
              <motion.p variants={itemVariants} className="mt-1 text-[15px] text-ink-soft">We'll set the depth and the tabs for you. Change it any time in Settings.</motion.p>
              <div className="mt-5 flex flex-col gap-2.5">
                {ROLES.map((r) => (
                  <motion.div key={r.id} variants={itemVariants}>
                    <Pressable onClick={() => pick(r.id)} aria-pressed={role === r.id}
                      className={`flex w-full items-center gap-3 rounded-[22px] px-4 py-3.5 text-left ${role === r.id ? 'glass-strong' : 'glass'}`}
                      style={{ boxShadow: role === r.id ? '0 0 0 2px var(--teal), var(--shadow)' : undefined }}>
                      <div className="flex-1">
                        <p className="text-[17px] text-ink">{r.title}</p>
                        <p className="text-[13px] text-ink-soft">{r.line}</p>
                      </div>
                      <span className={`grid h-6 w-6 place-items-center rounded-full ${role === r.id ? 'lit' : 'bg-line'}`} aria-hidden>
                        {role === r.id && <svg width="12" height="12" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>}
                      </span>
                    </Pressable>
                  </motion.div>
                ))}
              </div>
              <div className="mt-auto pt-6">
                <Pressable disabled={!role} onClick={() => setStep(1)} className={`w-full rounded-full py-3.5 text-[16px] font-medium ${role ? 'lit' : 'glass text-ink-soft'}`}>Continue</Pressable>
              </div>
            </motion.div>
          ) : (
            <motion.div key="tour" className="flex flex-1 flex-col" variants={groupVariants(stagger.loose)} initial="hidden" animate="show">
              <motion.p variants={itemVariants} className="label text-[10px] text-teal-ink">{track === 'student' ? 'Your learning set-up' : 'Your clinical set-up'}</motion.p>
              <motion.h1 variants={itemVariants} className="mt-1 text-[28px] leading-tight text-ink">{track === 'student' ? 'Start on the Path. It builds chapter by chapter.' : 'Start with a Mission. The patients are messy on purpose.'}</motion.h1>
              <div className="mt-5 flex flex-col gap-2">
                {TOUR[track].map((t) => {
                  const Icon = tabIcons[t.tab];
                  return (
                    <motion.div key={t.tab} variants={itemVariants} className="glass flex items-center gap-3 rounded-[20px] px-3.5 py-3">
                      <span className="lit grid h-10 w-10 shrink-0 place-items-center rounded-2xl"><Icon width={20} height={20} /></span>
                      <div>
                        <p className="text-[16px] text-ink">{t.title}</p>
                        <p className="text-[13px] text-ink-soft">{t.line}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              <motion.p variants={itemVariants} className="mt-4 text-[14px] text-ink-soft">
                Words with a <span className="underline decoration-teal decoration-dotted underline-offset-[3px]">dotted underline</span> explain themselves when tapped.
              </motion.p>
              <motion.div variants={itemVariants} transition={spring.default} className="mt-auto flex gap-2 pt-6">
                <Pressable onClick={() => setStep(0)} className="glass-strong rounded-full px-5 py-3.5 text-[15px] text-ink">Back</Pressable>
                <Pressable onClick={() => { setRole(role!); onDone(TOUR[track][0].tab); }} className="lit flex-1 rounded-full py-3.5 text-[16px] font-medium">Let's go</Pressable>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
