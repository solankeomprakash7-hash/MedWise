import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { gsap } from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import theatre from '../data/theatre.json';
import { drugs, organisms, powerById } from '../data';
import { useNav } from '../store/nav';
import { groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { useReducedMotion } from '../systems/motionPrefs';
import { Pressable } from '../components/Pressable';
import { BugCharacter } from '../components/BugCharacter';
import { DrugToken } from '../components/AwareChip';
import { GlossText } from '../components/Gloss';
import { scenes } from './scenes';

interface SceneMeta { id: string; title: string; kicker: string; captions: { t: number; text: string }[]; source: string; reviewed: boolean }
const metas = theatre.scenes as SceneMeta[];

/** Mechanism Theatre: five scrubbable timelines. Drag the bar to move through time. */
export function TheatreScreen() {
  const want = useNav((s) => s.theatre);
  const [id, setId] = useState(want ?? metas[0].id);
  useEffect(() => { if (want) setId(want); }, [want]);
  const meta = metas.find((m) => m.id === id)!;
  const openDetail = useNav((s) => s.openDetail);
  const bugs = organisms.filter((o) => o.powers.some((p) => powerById[p]?.theatre === id));
  const drugList = drugs.filter((d) => d.theatre.includes(id));

  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-4">
      <motion.div variants={groupVariants(stagger.base)} initial="hidden" animate="show">
        <motion.header variants={itemVariants} className="px-5 pt-1">
          <p className="label text-teal-ink">Mechanism Theatre</p>
          <h1 className="text-[26px] text-ink">How drugs win, how bugs fight back.</h1>
        </motion.header>
        <motion.div variants={itemVariants} className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto px-4 py-1" role="tablist" aria-label="Scenes">
          {metas.map((m, i) => (
            <Pressable key={m.id} role="tab" aria-selected={m.id === id} onClick={() => setId(m.id)}
              className={`relative shrink-0 rounded-full px-3 py-1.5 text-[13px] ${m.id === id ? 'text-white' : 'glass text-ink'}`}>
              {m.id === id && <motion.span layoutId="theatre-pill" className="lit absolute inset-0 rounded-full" transition={spring.default} />}
              <span className="relative"><span className="font-mono text-[10px] opacity-70">{i + 1} </span>{m.title}</span>
            </Pressable>
          ))}
        </motion.div>
        <motion.div variants={itemVariants}>
          <Player key={id} meta={meta} />
        </motion.div>
        {(bugs.length > 0 || drugList.length > 0) && (
          <motion.div variants={itemVariants} className="px-4 pt-3">
            <p className="label text-[9.5px] text-ink-soft">Seen in</p>
            <div className="no-scrollbar mt-1.5 flex gap-2 overflow-x-auto pb-1">
              {bugs.map((o) => (
                <Pressable key={o.id} onClick={() => openDetail({ kind: 'bug', id: o.id })} aria-label={o.name} className="glass flex shrink-0 flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5">
                  <BugCharacter look={o} size={34} />
                  <span className="text-[10.5px] text-ink">{o.short}</span>
                </Pressable>
              ))}
              {drugList.map((d) => (
                <Pressable key={d.id} onClick={() => openDetail({ kind: 'drug', id: d.id })} aria-label={d.name} className="glass flex shrink-0 flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5">
                  <DrugToken abbr={d.abbr} group={d.aware} size={34} />
                  <span className="max-w-16 truncate text-[10.5px] text-ink">{d.name.split(/[- ]/)[0]}</span>
                </Pressable>
              ))}
            </div>
          </motion.div>
        )}
        <motion.p variants={itemVariants} className="px-5 pt-3 font-mono text-[10px] leading-snug text-ink-soft">{meta.source}</motion.p>
      </motion.div>
    </div>
  );
}

function Player({ meta }: { meta: SceneMeta }) {
  const scene = scenes[meta.id];
  const stage = useRef<SVGSVGElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const reduced = useReducedMotion();
  const progress = useMotionValue(0);
  const fill = useTransform(progress, (p) => `scaleX(${p})`);
  const [cap, setCap] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [range, setRange] = useState(0);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const t = gsap.timeline({
        paused: true,
        onUpdate: () => {
          progress.set(t.progress());
          setRange(Math.round(t.progress() * 1000));
          const now = t.time();
          let k = 0;
          meta.captions.forEach((c, i) => { if (now >= c.t) k = i; });
          setCap(k);
        },
        onComplete: () => setPlaying(false),
      });
      scene.build(t);
      tl.current = t;
      if (!reduced) { t.play(); setPlaying(true); }
    }, stage);
    return () => { ctx.revert(); tl.current = null; };
  }, [meta, scene, reduced, progress]);

  const toggle = () => {
    const t = tl.current;
    if (!t) return;
    if (t.isActive()) { t.pause(); setPlaying(false); return; }
    if (t.progress() >= 1) t.restart(); else t.play();
    setPlaying(true);
  };
  const scrub = (v: number) => {
    const t = tl.current;
    if (!t) return;
    t.pause();
    setPlaying(false);
    t.progress(v / 1000);
  };

  return (
    <div className="px-3 pt-2">
      <div className="glass-strong overflow-hidden rounded-[28px]">
        <div className="px-4 pt-3">
          <p className="label text-[9.5px] text-ink-soft">{meta.kicker}</p>
        </div>
        <svg ref={stage} viewBox="0 0 360 280" className="block w-full" role="img" aria-label={`${meta.title}. ${meta.captions.map((c) => c.text).join(' ')}`}>
          <scene.Stage />
        </svg>
        <div className="min-h-[52px] px-4" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={cap} className="text-[16px] leading-snug text-ink"
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }} transition={{ duration: 0.25 }}>
              <GlossText text={meta.captions[cap].text} />
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-3 px-4 pt-1 pb-4">
          <Pressable onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="lit grid h-11 w-11 shrink-0 place-items-center rounded-full">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
              {playing ? <><rect x="3" y="2" width="3.5" height="12" rx="1" fill="white" /><rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="white" /></> : <path d="M4 2.5v11l9.5-5.5z" fill="white" />}
            </svg>
          </Pressable>
          <div className="relative h-11 flex-1">
            <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-line">
              <motion.div className="lit h-full w-full origin-left rounded-full" style={{ transform: fill }} />
            </div>
            {meta.captions.map((c, i) => {
              const total = tl.current?.duration() || 1;
              return <span key={i} className="pointer-events-none absolute top-1/2 h-3 w-px -translate-y-1/2 bg-ink-soft/40" style={{ left: `${(c.t / total) * 100}%` }} />;
            })}
            <input
              type="range" min={0} max={1000} value={range}
              onChange={(e) => scrub(Number(e.target.value))}
              aria-label="Scrub through the animation"
              className="scrub absolute inset-0 h-full w-full cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
