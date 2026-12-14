/* The Bug & Drug motion system: one set of durations and curves used everywhere.
   UI responses are fast, page and step changes are smooth, teaching animations take their time and can be replayed.
   CSS mirrors these values in globals.css (--ease-calm, .page-enter, .reveal, .lift). */
export const EASE = [0.22, 1, 0.36, 1] as const; // calm: quick start, soft landing
export const DUR = {
  ui: 0.2, // buttons, toggles, sheets (150–250 ms)
  step: 0.38, // page and lesson-step transitions (300–450 ms)
  teach: 2.4, // coverage sweeps and mechanisms (1–4 s), always replayable
} as const;
export const SPRING = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 } as const;
export const STAGGER = 0.06; // seconds between items in a cascade

/** Slide-in for one step of a flow (welcome, lesson steps). */
export const stepVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 28 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -28 }),
};
