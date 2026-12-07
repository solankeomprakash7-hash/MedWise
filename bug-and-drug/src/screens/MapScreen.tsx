import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { districts, layoutColonies, type District } from '../launch/colonyLayout';
import { ease, groupVariants, itemVariants, particles, spring, stagger } from '../design/motion';
import { useLowPower } from '../systems/motionPrefs';
import { useUnderIntro } from '../systems/introContext';
import { RulerBar } from '../components/RulerBar';
import { Pressable } from '../components/Pressable';

/** Phase 0 Coverage Map: the districts the launch colonies settle into. The wave arrives in Phase 1. */
export function MapScreen() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [active, setActive] = useState<District | null>(null);
  const low = useLowPower();
  const underIntro = useUnderIntro();

  useEffect(() => {
    const el = stageRef.current!;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const count = low ? Math.round(particles.launchColonies / 2) : particles.launchColonies;
  const colonies = useMemo(() => (size ? layoutColonies(size.w, size.h, count) : []), [size, count]);
  const unit = size ? Math.min(size.w, size.h) : 0;

  return (
    <motion.div
      className="flex h-full flex-col"
      variants={groupVariants(stagger.base)}
      initial={underIntro ? false : 'hidden'}
      animate="show"
    >
      <motion.header variants={itemVariants} className="px-5 pt-2">
        <p className="eyebrow text-brand">Coverage Map</p>
        <h1 className="font-display text-[28px] leading-tight text-cream">Six districts. One question.</h1>
        <p className="mt-1 text-[14px] text-cream/60">Tap a district to meet its residents.</p>
      </motion.header>

      <div ref={stageRef} id="map-stage" className="relative mx-2 mt-2 min-h-0 flex-1">
        {size && (
          <svg width={size.w} height={size.h} className="absolute inset-0" aria-hidden>
            <defs>
              {districts.map((d) => (
                <radialGradient id={`glow-${d.id}`} key={`g-${d.id}`}>
                  <stop offset="0%" stopColor={d.hue} stopOpacity="0.16" />
                  <stop offset="100%" stopColor={d.hue} stopOpacity="0" />
                </radialGradient>
              ))}
              {districts.map((d) => (
                <radialGradient id={`col-${d.id}`} key={`c-${d.id}`}>
                  <stop offset="0%" stopColor={d.hue} stopOpacity="0.95" />
                  <stop offset="60%" stopColor={d.hue} stopOpacity="0.85" />
                  <stop offset="100%" stopColor={d.hue} stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>
            {districts.map((d) => (
              <motion.circle
                key={d.id}
                cx={d.x * size.w}
                cy={d.y * size.h}
                r={d.r * unit}
                fill={`url(#glow-${d.id})`}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                animate={{ scale: active?.id === d.id ? 1.18 : 1, opacity: active && active.id !== d.id ? 0.4 : 1 }}
                transition={spring.default}
              />
            ))}
            {colonies.map((c, i) => (
              <motion.circle
                key={i}
                cx={c.tx}
                cy={c.ty}
                r={c.tr * 1.3}
                fill={`url(#col-${c.district.id})`}
                animate={{ opacity: active && active.id !== c.district.id ? 0.25 : 0.95 }}
                transition={{ duration: 0.25, ease: ease.enter }}
              />
            ))}
          </svg>
        )}
        {size &&
          districts.map((d) => (
            <Pressable
              key={d.id}
              aria-label={d.name}
              aria-pressed={active?.id === d.id}
              onClick={() => setActive((a) => (a?.id === d.id ? null : d))}
              className="absolute grid place-items-center rounded-full"
              style={{
                left: d.x * size.w - d.r * unit,
                top: d.y * size.h - d.r * unit,
                width: d.r * unit * 2,
                height: d.r * unit * 2,
              }}
            >
              <span
                className="eyebrow rounded-full px-2 py-1 text-[10px]"
                style={{ color: d.hue, background: 'rgba(14,15,18,0.55)' }}
              >
                {d.short}
              </span>
            </Pressable>
          ))}
      </div>

      <motion.div variants={itemVariants} className="mx-3 mb-3 rounded-2xl border border-white/10 bg-lab-raised/80 px-4 py-3 backdrop-blur">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active?.id ?? 'none'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: ease.enter }}
            className="flex items-baseline justify-between gap-3"
          >
            {active ? (
              <>
                <span className="font-display text-[18px] text-cream">{active.name}</span>
                <span className="eyebrow shrink-0" style={{ color: active.hue }}>Phase 1</span>
              </>
            ) : (
              <>
                <span className="eyebrow text-cream/60">Antibiotic drawer</span>
                <span className="eyebrow text-cream/35">Opens in Phase 1</span>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="mt-3 flex items-center gap-3">
          <span className="eyebrow w-16 shrink-0 text-cream/45">Spectrum</span>
          <RulerBar value={0} className="flex-1" label="Spectrum breadth" />
        </div>
      </motion.div>
    </motion.div>
  );
}
