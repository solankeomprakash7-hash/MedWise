import { motion } from 'framer-motion';
import { useReducedMotion } from '../systems/motionPrefs';

/** A slot-machine number: each digit reel spins down to its value, left to right. */
export function SlotNumber({ value, className = '', height = 56 }: { value: number; className?: string; height?: number }) {
  const reduced = useReducedMotion();
  const digits = String(value).split('');
  return (
    <span className={`inline-flex overflow-hidden font-mono tnum ${className}`} style={{ height, lineHeight: `${height}px` }} aria-label={String(value)}>
      {digits.map((d, i) => {
        const n = Number(d);
        const spins = 2 + i; // later reels spin longer
        const stops = spins * 10 + n;
        return (
          <motion.span
            key={i}
            className="flex flex-col"
            initial={{ y: 0 }}
            animate={{ y: -stops * height }}
            transition={reduced ? { duration: 0 } : { duration: 1.1 + i * 0.35, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            aria-hidden
          >
            {Array.from({ length: stops + 1 }, (_, k) => <span key={k} style={{ height }}>{k % 10}</span>)}
          </motion.span>
        );
      })}
    </span>
  );
}
