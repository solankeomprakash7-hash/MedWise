import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cover, drugById, organisms, orgById, spectrum, type CoverKind } from '../data';
import { awareGlow } from '../design/tokens';
import { ease, groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { useReducedMotion } from '../systems/motionPrefs';
import { useUnderIntro } from '../systems/introContext';
import { useThemeMode } from '../systems/theme';
import { sfx, haptic } from '../systems/feedback';
import { useGame } from '../store/game';
import { useSrs } from '../store/srs';
import { useNav } from '../store/nav';
import { usePath } from '../store/path';
import { useTrack } from '../store/profile';
import { TermButton } from '../components/Gloss';
import { Pressable } from '../components/Pressable';
import { RulerBar } from '../components/RulerBar';
import { Segmented } from '../components/Segmented';
import { layoutMap } from './layout';
import { BugNode, COMPARE, type BugView } from './BugNode';
import { WaveCanvas } from './WaveCanvas';
import { DrugDrawer } from './DrugDrawer';
import { BugInfo } from './BugInfo';

type Mode = 'fire' | 'compare' | 'guess';
type Verdict = 'right' | 'wrong' | 'missed' | 'ok';

const WAVE_S = 1.15;

export function MapScreen() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<WaveCanvas | null>(null);
  const timers = useRef<number[]>([]);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const track = useTrack();
  const [mode, setMode] = useState<Mode>(() => (track === 'student' ? 'guess' : 'fire'));
  const stepKey = useRef<string | null>(null);
  const [drugA, setDrugA] = useState<string | null>(null);
  const [drugB, setDrugB] = useState<string | null>(null);
  const [hitA, setHitA] = useState<Record<string, CoverKind>>({});
  const [hitB, setHitB] = useState<Record<string, CoverKind>>({});
  const [stamp, setStamp] = useState(0);
  const [picks, setPicks] = useState<Record<string, true>>({});
  const [verdicts, setVerdicts] = useState<Record<string, Verdict> | null>(null);
  const [score, setScore] = useState<{ right: number; total: number } | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const underIntro = useUnderIntro();
  const theme = useThemeMode();
  const unlock = useGame((s) => s.unlock);
  const countWave = useGame((s) => s.countWave);
  const grade = useSrs((s) => s.grade);

  useEffect(() => {
    const p = useNav.getState().takeMapPreset();
    if (!p) return;
    setMode(p.mode);
    setDrugA(p.drug);
    stepKey.current = p.stepKey ?? null;
  }, []);
  useEffect(() => {
    const el = stageRef.current!;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    engine.current = new WaveCanvas(canvasRef.current!);
    return () => {
      engine.current?.destroy();
      timers.current.forEach(clearTimeout);
    };
  }, []);
  useEffect(() => {
    if (size) engine.current?.resize(size.w, size.h, theme === 'dark');
  }, [size, theme]);

  const { spots, areas } = useMemo(() => (size ? layoutMap(size.w, size.h) : { spots: [], areas: [] }), [size]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  /** Fire one drug's wave from its chip; each bug reacts as the wavefront reaches it. */
  const fire = useCallback(
    (drugId: string, slot: 'a' | 'b', origin: { x: number; y: number }, after?: (hits: Record<string, CoverKind>) => void) => {
      const d = drugById[drugId];
      const hex = slot === 'b' ? COMPARE.b : mode === 'compare' ? COMPARE.a : awareGlow[d.aware];
      const setHit = slot === 'a' ? setHitA : setHitB;
      setHit({});
      setStamp((s) => s + 1);
      unlock({ kind: 'drug', id: drugId });
      countWave();
      sfx.thrum();
      haptic(18);
      const far = Math.max(...spots.map((p) => Math.hypot(p.x - origin.x, p.y - origin.y))) + 30;
      const final: Record<string, CoverKind> = {};
      for (const p of spots) final[p.id] = cover(drugId, p.id).kind;
      if (reduced) {
        setHit(final);
        for (const p of spots) if (final[p.id] === 'covered') unlock({ kind: 'bug', id: p.id });
        after?.(final);
        return;
      }
      engine.current?.wave(origin.x, origin.y, far, WAVE_S, hex);
      const eng = engine.current!;
      for (const p of spots) {
        const dist = Math.hypot(p.x - origin.x, p.y - origin.y);
        // easeEnter wavefront: invert roughly by sqrt for arrival timing
        const k = dist / far;
        const tArr = WAVE_S * (1 - Math.pow(1 - k, 1 / 3)) * 1000;
        timers.current.push(
          window.setTimeout(() => {
            const kind = final[p.id];
            setHit((h) => ({ ...h, [p.id]: kind }));
            if (kind === 'covered') {
              eng.burst(p.x, p.y, hex, 20 + Math.floor(Math.random() * 20));
              unlock({ kind: 'bug', id: p.id });
            } else if (kind === 'resistant') eng.deflect(p.x, p.y, origin.x, origin.y, 26, hex);
            else if (kind === 'variable') eng.burst(p.x, p.y, '#E0A526', 8);
          }, tArr),
        );
      }
      if (after) timers.current.push(window.setTimeout(() => after(final), WAVE_S * 1000 + 250));
    },
    [spots, reduced, mode, unlock, countWave],
  );

  const originOf = (el: HTMLElement | null) => {
    const st = stageRef.current!.getBoundingClientRect();
    if (!el) return { x: st.width / 2, y: st.height + 30 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - st.left, y: r.top + r.height / 2 - st.top };
  };

  const onDrug = (id: string, el: HTMLElement | null) => {
    if (mode === 'fire') {
      clearTimers();
      setDrugA(id);
      fire(id, 'a', originOf(el));
    } else if (mode === 'compare') {
      if (id === drugA) { setDrugA(drugB); setHitA(hitB); setDrugB(null); setHitB({}); return; }
      if (id === drugB) { setDrugB(null); setHitB({}); return; }
      if (!drugA) { setDrugA(id); fire(id, 'a', originOf(el)); }
      else { setDrugB(id); fire(id, 'b', originOf(el)); }
    } else {
      clearTimers();
      setDrugA(id);
      setHitA({});
      setPicks({});
      setVerdicts(null);
      setScore(null);
    }
  };

  const fireGuess = () => {
    if (!drugA) return;
    const el = document.querySelector<HTMLElement>(`[data-drug="${drugA}"]`);
    fire(drugA, 'a', originOf(el), (final) => {
      const v: Record<string, Verdict> = {};
      let right = 0;
      for (const o of organisms) {
        const truth = final[o.id];
        const picked = !!picks[o.id];
        let verdict: Verdict;
        if (truth === 'variable') verdict = 'ok';
        else if (truth === 'covered') verdict = picked ? 'right' : 'missed';
        else verdict = picked ? 'wrong' : 'ok';
        v[o.id] = verdict;
        if (verdict === 'right' || verdict === 'ok') right++;
        if (truth !== 'variable') grade(`${drugA}:${o.id}`, verdict === 'right' || verdict === 'ok' ? 4 : 2);
      }
      setVerdicts(v);
      setScore({ right, total: organisms.length });
      if (stepKey.current) { usePath.getState().mark(stepKey.current); stepKey.current = null; }
      if (!reduced) for (const p of spots) if (v[p.id] === 'right') engine.current?.confetti(p.x, p.y);
      if (right / organisms.length >= 0.85) sfx.chime();
      haptic(right / organisms.length >= 0.85 ? 30 : 12);
    });
  };

  const switchMode = (m: Mode) => {
    clearTimers();
    engine.current?.clear();
    setMode(m);
    setDrugA(null); setDrugB(null); setHitA({}); setHitB({});
    setPicks({}); setVerdicts(null); setScore(null);
  };

  const onBug = useCallback(
    (id: string) => {
      if (mode === 'guess' && drugA && !verdicts) {
        setPicks((p) => {
          const n = { ...p };
          if (n[id]) delete n[id]; else n[id] = true;
          return n;
        });
        return;
      }
      setInfo(id);
    },
    [mode, drugA, verdicts],
  );

  const views = useMemo(() => {
    const out: Record<string, BugView> = {};
    for (const o of organisms) {
      const v: BugView = {};
      if (mode === 'compare') {
        if (hitA[o.id] || hitB[o.id]) v.compare = { a: hitA[o.id], b: drugB ? hitB[o.id] : undefined };
      } else if (hitA[o.id] && drugA) {
        const c = cover(drugA, o.id);
        v.single = { kind: c.kind, mechanism: c.mechanism, hex: awareGlow[drugById[drugA].aware] };
      }
      if (mode === 'guess' && drugA) v.guess = { picked: !!picks[o.id], verdict: verdicts?.[o.id] };
      out[o.id] = v;
    }
    return out;
  }, [mode, hitA, hitB, drugA, drugB, picks, verdicts]);

  const onlyCounts = useMemo(() => {
    if (mode !== 'compare' || !drugA || !drugB) return null;
    let a = 0, b = 0;
    for (const o of organisms) {
      const ka = cover(drugA, o.id).kind, kb = cover(drugB, o.id).kind;
      if (ka === 'covered' && kb !== 'covered') a++;
      if (kb === 'covered' && ka !== 'covered') b++;
    }
    return { a, b };
  }, [mode, drugA, drugB]);

  const status = (() => {
    if (mode === 'guess') {
      if (!drugA) return 'Pick a drug, then predict who falls.';
      if (score) return null;
      return `Tap every bug ${drugById[drugA].abbr} will kill, then fire.`;
    }
    if (mode === 'compare') {
      if (!drugA) return 'Pick two drugs to overlay their coverage.';
      if (!drugB) return 'Now pick a second drug.';
      return null;
    }
    if (!drugA) return 'Tap an antibiotic to fire its wave.';
    return null;
  })();

  return (
    <motion.div className="flex h-full flex-col" variants={groupVariants(stagger.base)} initial={underIntro ? false : 'hidden'} animate="show">
      <motion.header variants={itemVariants} className="flex items-end justify-between gap-3 px-5 pt-1">
        <div className="min-w-0">
          <p className="label text-teal-ink">Coverage Map</p>
          <h1 className="text-[26px] text-ink">Who does it <span className="gradient-text">really</span> cover?</h1>
        </div>
      </motion.header>
      <motion.div variants={itemVariants} className="px-5 pt-2">
        <Segmented<Mode> id="map-mode" value={mode} onChange={switchMode} options={[['fire', 'Fire'], ['compare', 'Compare'], ['guess', 'Guess first']]} />
      </motion.div>

      <div ref={stageRef} id="map-stage" className="relative mx-1 mt-1 min-h-0 flex-1">
        {areas.map((a) => (
          <div key={a.district.id} className="pointer-events-none absolute" style={{ left: a.cx - a.rx, top: a.cy - a.ry, width: a.rx * 2, height: a.ry * 2 }}>
            <div className="absolute inset-0 rounded-[40%]" style={{ background: `radial-gradient(closest-side, ${a.district.hue}2e 0%, ${a.district.hue}12 60%, ${a.district.hue}00 100%)` }} />
            <span className="label pointer-events-auto absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px]" style={{ color: a.district.hue }}>
              <TermButton id={a.district.id === 'nonferm' ? 'nonferm' : a.district.id === 'anaerobes' ? 'anaerobe' : a.district.id === 'atypicals' ? 'atypical' : a.district.id}>{a.district.short}</TermButton>
            </span>
          </div>
        ))}
        {size &&
          spots.map((p) => (
            <BugNode key={p.id} org={orgById[p.id]} x={p.x} y={p.y} view={views[p.id]} stamp={stamp} onTap={onBug} showLabel />
          ))}
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden />
      </div>

      <motion.div variants={itemVariants} className="glass mx-2 mb-2 rounded-[24px] px-3 pt-3 pb-1">
        <div className="min-h-[40px] px-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${mode}-${drugA}-${drugB}-${!!score}-${!!status}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: ease.enter }}
            >
              {status ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[14px] text-ink-soft">{status}</p>
                  {mode === 'guess' && drugA && !score && (
                    <Pressable onClick={fireGuess} className="lit shrink-0 rounded-full px-4 py-2 text-[13px] font-medium">
                      Fire {drugById[drugA].abbr}
                    </Pressable>
                  )}
                </div>
              ) : mode === 'compare' && drugA && drugB ? (
                <div className="space-y-1.5">
                  <Meter label={drugById[drugA].abbr} colour={COMPARE.a} value={spectrum([drugA])} />
                  <Meter label={drugById[drugB].abbr} colour={COMPARE.b} value={spectrum([drugB])} />
                  {onlyCounts && (
                    <p className="text-[12.5px] text-ink-soft">
                      Only {drugById[drugA].abbr}: <b className="text-ink">{onlyCounts.a}</b> · Only {drugById[drugB].abbr}: <b className="text-ink">{onlyCounts.b}</b> · pulsing bugs
                    </p>
                  )}
                </div>
              ) : score && drugA ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-medium text-ink">
                      You called <motion.span key={score.right} initial={{ scale: 1.4 }} animate={{ scale: 1 }} transition={spring.playful} className="inline-block tnum text-teal-ink">{score.right}</motion.span> of {score.total}
                    </p>
                    <p className="text-[12px] text-ink-soft">Green rings: bugs you missed. Amber ?: depends on your antibiogram.</p>
                  </div>
                  <Pressable onClick={() => onDrug(drugA, null)} className="glass-strong shrink-0 rounded-full px-3 py-2 text-[12.5px]">Again</Pressable>
                </div>
              ) : drugA ? (
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[15px] font-medium text-ink">{drugById[drugA].name}</p>
                    <p className="label shrink-0 text-[10px] text-ink-soft">Spectrum {Math.round(spectrum([drugA]) * 100)}%</p>
                  </div>
                  <RulerBar value={spectrum([drugA])} className="mt-1.5" label="Spectrum breadth" />
                  <p className="mt-1 truncate text-[12px] text-ink-soft">{drugById[drugA].stewardship}</p>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
        <DrugDrawer selected={[drugA, drugB].filter(Boolean) as string[]} compare={mode === 'compare'} onPick={onDrug} />
      </motion.div>

      <BugInfo id={info} drugId={mode === 'compare' ? null : drugA} onClose={() => setInfo(null)} />
    </motion.div>
  );
}

function Meter({ label, colour, value }: { label: string; colour: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="label w-10 shrink-0 text-[10px]" style={{ color: colour }}>{label}</span>
      <RulerBar value={value} className="flex-1" height={5} label={`${label} spectrum`} />
      <span className="w-9 shrink-0 text-right font-mono text-[11px] text-ink-soft tnum">{Math.round(value * 100)}%</span>
    </div>
  );
}
