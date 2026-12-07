import { motion } from 'framer-motion';
import { ruler } from '../design/tokens';
import { ease, spring } from '../design/motion';
import { useReducedMotion } from '../systems/motionPrefs';

interface Props {
  /** 0–1. Ignored when loading. */
  value?: number;
  loading?: boolean;
  /** Track colour behind empty segments. */
  tone?: 'lab' | 'light';
  height?: number;
  className?: string;
  label?: string;
}

/**
 * The MedWise signature: a five-segment ruler, pink to deep red.
 * Used as progress bar, resistance meter and loading indicator.
 */
export function RulerBar({ value = 0, loading = false, tone = 'lab', height = 6, className = '', label }: Props) {
  const reduced = useReducedMotion();
  const track = tone === 'lab' ? 'rgba(247,243,234,0.08)' : 'rgba(20,20,20,0.08)';
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      className={`flex gap-[3px] ${className}`}
      role={loading ? 'progressbar' : 'meter'}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={loading ? undefined : Math.round(v * 100)}
      style={{ height }}
    >
      {ruler.map((c, i) => {
        const fill = Math.max(0, Math.min(1, v * 5 - i));
        return (
          <div key={c} className="relative flex-1 overflow-hidden rounded-[1px]" style={{ background: track }}>
            {loading ? (
              <motion.div
                className="absolute inset-0 origin-left"
                style={{ background: c }}
                initial={{ opacity: 0.15 }}
                animate={reduced ? { opacity: 0.6 } : { opacity: [0.15, 1, 0.15] }}
                transition={reduced ? { duration: 0.3 } : { duration: 1.1, ease: 'easeInOut', repeat: Infinity, delay: i * 0.12 }}
              />
            ) : (
              <motion.div
                className="absolute inset-0 origin-left"
                style={{ background: c }}
                initial={false}
                animate={{ scaleX: fill }}
                transition={reduced ? { duration: 0.2 } : { ...spring.default, delay: i * 0.04 }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Small static ruler mark, for headers. */
export function RulerMark({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={`flex gap-[2px] ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: ease.enter }}
      aria-hidden
    >
      {ruler.map((c) => (
        <span key={c} className="block h-[3px] w-3 rounded-[1px]" style={{ background: c }} />
      ))}
    </motion.div>
  );
}
