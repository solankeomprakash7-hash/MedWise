import { motion } from 'framer-motion';
import { ease, groupVariants, itemVariants, stagger } from '../design/motion';
import { color } from '../design/tokens';
import { RulerBar } from '../components/RulerBar';
import { useReducedMotion } from '../systems/motionPrefs';

export interface TabMeta {
  id: string; label: string; mode: 'lab' | 'light'; phase: number; title: string; teaser: string;
}

const draw = (delay: number) => ({
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { pathLength: { duration: 0.9, ease: ease.enter, delay }, opacity: { duration: 0.2, delay } } },
});

/** Line sketches of what each tab will become. They draw in once, then hold still. */
function Sketch({ id, ink }: { id: string; ink: string }) {
  const reduced = useReducedMotion();
  const common = { fill: 'none', stroke: ink, strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <motion.svg viewBox="0 0 240 160" className="w-full max-w-[300px]" initial={reduced ? 'show' : 'hidden'} animate="show" aria-hidden>
      {id === 'cards' && (
        <>
          <motion.rect x="62" y="22" width="80" height="116" rx="10" {...common} variants={draw(0.1)} transform="rotate(-8 102 80)" />
          <motion.rect x="98" y="18" width="80" height="116" rx="10" {...common} stroke={color.gold} variants={draw(0.25)} transform="rotate(6 138 76)" />
          <motion.circle cx="138" cy="62" r="16" {...common} stroke={color.red} variants={draw(0.45)} />
          <motion.path d="M118 100h40M124 110h28" {...common} variants={draw(0.6)} />
        </>
      )}
      {id === 'missions' && (
        <>
          <motion.rect x="20" y="24" width="200" height="104" rx="12" {...common} variants={draw(0.1)} />
          <motion.path d="M34 86h36l10-28 14 52 12-40 8 16h38l8-12 10 12h26" {...common} stroke={color.red} variants={draw(0.3)} />
          <motion.path d="M34 44h40M178 44h28" {...common} variants={draw(0.55)} />
        </>
      )}
      {id === 'hospital' && (
        <>
          <motion.path d="M30 104l50-26 50 26-50 26z" {...common} variants={draw(0.1)} />
          <motion.path d="M30 104v-34l50-26 50 26v34" {...common} variants={draw(0.25)} />
          <motion.path d="M130 96l40-20 40 20-40 20z M130 96v-26l40-20 40 20v26" {...common} variants={draw(0.4)} />
          <motion.path d="M80 64v14M73 71h14" {...common} stroke={color.red} variants={draw(0.6)} />
        </>
      )}
      {id === 'theatre' && (
        <>
          <motion.circle cx="120" cy="66" r="44" {...common} variants={draw(0.1)} />
          <motion.path d="M108 46l32 20-32 20z" {...common} stroke={color.red} variants={draw(0.35)} />
          <motion.path d="M30 136h180" {...common} variants={draw(0.5)} />
          <motion.circle cx="88" cy="136" r="5" {...common} fill={color.red} stroke="none" variants={draw(0.7)} />
        </>
      )}
    </motion.svg>
  );
}

export function ComingScreen({ tab }: { tab: TabMeta }) {
  const light = tab.mode === 'light';
  const ink = light ? color.ink : color.cream;
  return (
    <motion.div
      className="flex h-full flex-col px-5 pt-2"
      variants={groupVariants(stagger.loose)}
      initial="hidden"
      animate="show"
    >
      <motion.p variants={itemVariants} className="eyebrow text-brand">
        Coming in Phase {tab.phase}
      </motion.p>
      <motion.h1 variants={itemVariants} className={`font-display text-[30px] leading-tight ${light ? 'text-ink' : 'text-cream'}`}>
        {tab.title}
      </motion.h1>
      <motion.p variants={itemVariants} className={`mt-1 text-[15px] ${light ? 'text-ink-soft' : 'text-cream/60'}`}>
        {tab.teaser}
      </motion.p>
      <motion.div variants={itemVariants} className="grid flex-1 place-items-center">
        <Sketch id={tab.id} ink={light ? 'rgba(20,20,20,0.55)' : 'rgba(247,243,234,0.45)'} />
      </motion.div>
      <motion.div variants={itemVariants} className="mb-4 flex items-center gap-3">
        <span className={`eyebrow ${light ? 'text-ink/50' : 'text-cream/45'}`}>Build</span>
        <RulerBar value={1 / 7} tone={light ? 'light' : 'lab'} className="flex-1" label="Build progress" />
        <span className="eyebrow" style={{ color: ink, opacity: 0.5 }}>1 of 7</span>
      </motion.div>
    </motion.div>
  );
}
