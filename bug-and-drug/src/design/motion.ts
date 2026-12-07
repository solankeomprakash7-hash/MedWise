/**
 * MOTION BIBLE constants. Every animation in the app takes its numbers from here.
 * Framer Motion uses the spring/transition objects directly; GSAP and canvas use the
 * cubic-bezier arrays and ms values.
 */
import type { Transition } from 'framer-motion';

/** Springs for anything the user touches. */
export const spring = {
  default: { type: 'spring', stiffness: 380, damping: 30 } as Transition,
  playful: { type: 'spring', stiffness: 260, damping: 18 } as Transition,
  /** Sheets and large surfaces: same feel, a touch heavier. */
  sheet: { type: 'spring', stiffness: 380, damping: 36, mass: 0.9 } as Transition,
};

/** Choreography curves. */
export const ease = {
  enter: [0.16, 1, 0.3, 1] as [number, number, number, number],
  exit: [0.7, 0, 0.84, 0] as [number, number, number, number],
};
export const easeCss = {
  enter: 'cubic-bezier(0.16, 1, 0.3, 1)',
  exit: 'cubic-bezier(0.7, 0, 0.84, 0)',
};

export const duration = {
  /** Upper bound for tap feedback to start. */
  tapResponse: 0.1,
  fast: 0.18,
  base: 0.32,
  slow: 0.56,
  launch: 1.8,
};

/** Group reveals: 30–60 ms per item. */
export const stagger = { tight: 0.03, base: 0.045, loose: 0.06 };

export const press = { scale: 0.96 };

/** Ready-made transitions. */
export const enter = (delay = 0): Transition => ({ duration: duration.base, ease: ease.enter, delay });
export const exit: Transition = { duration: duration.fast, ease: ease.exit };

/** Variants for a staggered group: parent gets `group`, children get `item`. */
export const groupVariants = (each = stagger.base, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren: delay } },
});
export const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.enter } },
};

/** Particle budgets before low-power halving. */
export const particles = {
  launchColonies: 110,
  burstMin: 20,
  burstMax: 40,
};

/** Evaluate a cubic-bezier easing at t (0–1), for canvas loops. */
export function bezier([x1, y1, x2, y2]: [number, number, number, number]) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-5 || d === 0) break;
      t -= e / d;
    }
    return sy(t);
  };
}
export const easeEnter = bezier(ease.enter);
export const easeExit = bezier(ease.exit);
