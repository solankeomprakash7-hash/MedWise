'use client';
/* Applies the learner's "Animations: on / reduced" setting to every Framer Motion animation.
   "On" still respects the phone's own reduce-motion setting. */
import { MotionConfig } from 'framer-motion';
import { useProfile } from '@/lib/profile';
import { DUR, EASE } from '@/lib/motion';

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const p = useProfile();
  return (
    <MotionConfig reducedMotion={p.motion === 'reduced' ? 'always' : 'user'} transition={{ duration: DUR.step, ease: EASE }}>
      {children}
    </MotionConfig>
  );
}
