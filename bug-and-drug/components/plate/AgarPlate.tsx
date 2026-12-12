'use client';
/* The landing page's working agar plate.
   A lawn of the chosen organism (a live Vanta CELLS texture, clipped to the dish) sits on amber agar.
   Tap an antibiotic disc: it lands on the plate and a clear zone grows to the size of its Spectrum Matrix rating.
   Two discs that both cover the lawn get a red overlap ring: the Redundancy Detector.
   The zone sizes are a picture of the rating, not CLSI millimetres; the plate says so. */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { RATING_META } from '@/lib/ratings';
import type { Rating } from '@/lib/schema';

export type PlateDrug = { id: string; name: string; code: string; short: string };
export type PlateOrg = { id: string; short: string; name: string };
export type PlateCell = { rating: Rating; reason: string };
export type PlateData = { drugs: PlateDrug[]; orgs: PlateOrg[]; cells: Record<string, PlateCell> };

/** Zone radius, as a percentage of the dish width, for each rating. Not-active discs get no zone at all. */
const ZONE: Record<Rating, number> = { preferred: 21, active: 17, variable: 11, urinary_only: 8, combination_only: 6.5, not_active: 0 };
/** Edge softness: a variable result has a hazy edge, like a mixed population. */
const EDGE: Record<Rating, number> = { preferred: 1.3, active: 1.3, variable: 3.6, urinary_only: 1.1, combination_only: 1.1, not_active: 0.5 };
const COVERS = new Set<Rating>(['preferred', 'active']);
/** Where the three discs sit, in % of the dish. Spaced so two big zones overlap and small ones do not. */
const SLOTS = [
  { x: 33, y: 35 },
  { x: 67, y: 38 },
  { x: 49, y: 68 },
];
const DISC = 9.5; // disc diameter, % of dish

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(q.matches);
    const on = () => setReduce(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return reduce;
}

/** The living lawn: Vanta CELLS, started only while the dish is on screen, never for reduced motion. */
function useLawn(el: React.RefObject<HTMLDivElement | null>, reduce: boolean) {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const node = el.current;
    if (!node || reduce) return;
    let effect: { destroy: () => void; resize?: () => void } | null = null;
    let cancelled = false;
    let starting = false;
    const start = async () => {
      if (effect || starting) return;
      starting = true;
      try {
        const [THREE, mod] = await Promise.all([import('three'), import('vanta/dist/vanta.cells.min')]);
        if (cancelled || effect) return;
        effect = mod.default({
          el: node, THREE,
          mouseControls: false, touchControls: false, gyroControls: false,
          minHeight: 100, minWidth: 100, scale: 1, scaleMobile: 1,
          color1: 0xd9c289, color2: 0xf6efdc, size: 0.7, speed: 0.5,
        });
        setLive(true);
      } catch {
        setLive(false); // no WebGL: the drawn lawn underneath stays
      } finally {
        starting = false;
      }
    };
    const stop = () => { effect?.destroy(); effect = null; setLive(false); };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '120px' });
    io.observe(node);
    // The dish settles after fonts and layout load: keep the live lawn's canvas the size of the dish.
    const ro = new ResizeObserver(() => effect?.resize?.());
    ro.observe(node);
    return () => { cancelled = true; io.disconnect(); ro.disconnect(); stop(); };
  }, [el, reduce]);
  return live;
}

/** A ruled scale under each reading: how wide the zone grew, against the widest a rating can give. */
function ZoneGauge({ rating }: { rating: Rating }) {
  const max = ZONE.preferred;
  const pct = (ZONE[rating] / max) * 100;
  return (
    <span className="mt-2 block max-w-[16rem]" aria-hidden>
      <span className="relative block h-2.5">
        <span className="absolute inset-x-0 bottom-0 h-px bg-bench-rule" />
        {Array.from({ length: 21 }, (_, k) => (
          <span key={k} className="absolute bottom-0 w-px bg-bench-rule" style={{ left: `${k * 5}%`, height: k % 5 === 0 ? 10 : 5 }} />
        ))}
        <span className="absolute bottom-0 left-0 h-[3px] bg-lawn transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </span>
      <span className="mt-1 block font-mono text-[0.75rem] text-bench-muted">zone {ZONE[rating] === 0 ? 'none' : `${Math.round(pct)}% of the widest`}</span>
    </span>
  );
}

export function AgarPlate({ data, defaultOrg, demo }: { data: PlateData; defaultOrg: string; demo: string[] }) {
  const reduce = useReducedMotion();
  const [org, setOrg] = useState(defaultOrg);
  const [placed, setPlaced] = useState<(string | null)[]>([null, null, null]);
  const lawnRef = useRef<HTMLDivElement>(null);
  const agarRef = useRef<HTMLDivElement>(null);
  const discRefs = useRef<(HTMLDivElement | null)[]>([]);
  const radii = useRef([0, 0, 0]);
  useLawn(lawnRef, reduce);
  const organism = data.orgs.find((o) => o.id === org)!;
  const cellOf = useCallback((drug: string | null) => (drug ? data.cells[`${drug}|${org}`] : undefined), [data.cells, org]);

  // Grow (or shrink) each slot's zone to its rating. The zone is a hole in the lawn's mask, driven by CSS variables.
  const setZones = useCallback((next: (string | null)[], instant = false) => {
    const lawn = agarRef.current; // zone sizes live as CSS variables on the agar layer
    if (!lawn) return;
    next.forEach((drug, i) => {
      const c = cellOf(drug);
      const r = c ? ZONE[c.rating] : 0;
      lawn.style.setProperty(`--e${i}`, String(c ? EDGE[c.rating] : 0.5));
      const state = { r: radii.current[i] };
      gsap.killTweensOf(state);
      if (instant || reduce) {
        radii.current[i] = r;
        lawn.style.setProperty(`--r${i}`, String(r));
        return;
      }
      gsap.to(state, {
        r, duration: r > radii.current[i] ? 1.5 : 0.45, delay: r > radii.current[i] ? 0.28 : 0, ease: 'expo.out',
        onUpdate: () => { radii.current[i] = state.r; lawn.style.setProperty(`--r${i}`, state.r.toFixed(2)); },
      });
    });
  }, [cellOf, reduce]);

  useEffect(() => { setZones(placed); }, [placed, org, setZones]);

  // The plate demonstrates itself once: two discs land on the default lawn.
  useEffect(() => {
    const ids = demo.slice(0, 2);
    if (reduce) { setPlaced([ids[0] ?? null, ids[1] ?? null, null]); return; }
    const t1 = setTimeout(() => setPlaced((p) => (p.some(Boolean) ? p : [ids[0], null, null])), 900);
    const t2 = setTimeout(() => setPlaced((p) => (p[0] === ids[0] && !p[1] && !p[2] ? [ids[0], ids[1], null] : p)), 2600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [demo, reduce]);

  // A disc landing: drops in from above and settles.
  const land = (i: number) => {
    const el = discRefs.current[i];
    if (!el || reduce) return;
    gsap.fromTo(el, { y: -26, scale: 1.25, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.42, ease: 'power3.out' });
  };

  const toggle = (drug: string) => {
    setPlaced((p) => {
      const at = p.indexOf(drug);
      if (at >= 0) { const n = [...p]; n[at] = null; return n; }
      const free = p.indexOf(null);
      const n = [...p];
      const slot = free >= 0 ? free : 0;
      n[slot] = drug;
      return n;
    });
  };

  const prev = useRef(placed);
  useEffect(() => {
    placed.forEach((d, i) => { if (d && prev.current[i] !== d) land(i); });
    prev.current = placed;
  }, [placed]); // eslint-disable-line react-hooks/exhaustive-deps

  const covering = placed.map((d, i) => ({ d, i, c: cellOf(d) })).filter((x) => x.d && x.c && COVERS.has(x.c.rating));
  const redundant = covering.length >= 2;
  const drugName = (id: string) => data.drugs.find((d) => d.id === id)!;

  return (
    <div className="grid gap-4 text-bench-ink sm:gap-6">
      {/* The marker label on the lid: which lawn is growing */}
      <div className="flex items-center justify-between gap-3">
        <label className="flex min-h-11 items-center gap-3 rounded-[8px] bg-lawn px-3 py-1.5 text-ink shadow-[0_1px_0_rgb(0_0_0/0.25)]">
          <span className="label !text-[0.6875rem] text-muted">Lawn</span>
          <select
            value={org}
            onChange={(e) => setOrg(e.target.value)}
            className="hand cursor-pointer appearance-none bg-transparent pr-5 text-[1.125rem] leading-none text-marker outline-none focus-visible:underline"
            style={{ backgroundImage: 'linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%)', backgroundPosition: 'right 6px center, right 1px center', backgroundSize: '5px 5px', backgroundRepeat: 'no-repeat', color: 'var(--color-marker)' }}
          >
            {data.orgs.map((o) => <option key={o.id} value={o.id}>{o.short}</option>)}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setPlaced([null, null, null])}
          className="min-h-11 shrink-0 px-2 text-[0.875rem] text-bench-muted underline decoration-bench-rule underline-offset-4 hover:text-bench-ink"
        >
          Clear plate
        </button>
      </div>

      {/* The dish */}
      <div className="relative mx-auto w-full max-w-[30rem]">
        <div className="relative aspect-square w-full rounded-full bg-[#2a2c30] p-[2.4%] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.12)]" style={{ containerType: 'inline-size' }}>
          {/* agar */}
          <div
            ref={agarRef}
            className="relative size-full overflow-hidden rounded-full"
            style={{
              ['--r0' as string]: '0', ['--r1' as string]: '0', ['--r2' as string]: '0',
              ['--e0' as string]: '0.5', ['--e1' as string]: '0.5', ['--e2' as string]: '0.5',
              // Mueller-Hinton agar seen through the dish: translucent, darker than the lawn, the dish base showing through
              backgroundColor: '#7a5a2c',
              backgroundImage: [
                'radial-gradient(circle at 50% 50%, transparent 70%, rgb(20 14 6 / 0.45) 100%)',
                'radial-gradient(circle at 38% 32%, rgb(214 170 96 / 0.45), transparent 55%)',
                'radial-gradient(rgb(30 20 8 / 0.10) 0.8px, transparent 1.2px)',
              ].join(', '),
              backgroundSize: 'auto, auto, 5px 5px',
              boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.35), inset 0 6px 18px rgb(0 0 0 / 0.35)',
            }}
          >
            {/* lawn: drawn texture underneath, live cells on top once WebGL is running */}
            <div
              ref={lawnRef}
              aria-hidden
              className="absolute inset-0"
              style={{
                backgroundColor: '#ece0bf',
                backgroundImage: 'radial-gradient(rgb(150 118 60 / 0.35) 0.9px, transparent 1.3px), radial-gradient(rgb(255 255 255 / 0.5) 0.8px, transparent 1.2px)',
                backgroundSize: '7px 7px, 11px 11px',
                backgroundPosition: '0 0, 3px 5px',
              }}
            />
            {/* cleared zones: agar showing through, laid over the lawn, with a soft graded edge where growth thins out */}
            {SLOTS.map((sl, i) => (
              <div
                key={i}
                aria-hidden
                className="pointer-events-none absolute rounded-full"
                style={{
                  left: `${sl.x}%`, top: `${sl.y}%`,
                  width: `calc((var(--r${i}) + min(var(--r${i}), 1) * var(--e${i})) * 2cqw)`,
                  aspectRatio: '1', transform: 'translate(-50%, -50%)',
                  background: `radial-gradient(closest-side, #7a5a2c calc(100% * var(--r${i}) / (var(--r${i}) + var(--e${i}) + 0.0001)), rgb(122 90 44 / 0) 100%)`,
                }}
              >
                <div className="absolute inset-[6%] rounded-full" style={{ backgroundImage: 'radial-gradient(rgb(30 20 8 / 0.10) 0.8px, transparent 1.2px), radial-gradient(circle at 40% 35%, rgb(214 170 96 / 0.25), transparent 70%)', backgroundSize: '5px 5px, auto' }} />
              </div>
            ))}
            {/* zone rulers: a hairline ring at each zone's edge, red when two zones cover the same lawn */}
            <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full">
              {placed.map((d, i) => {
                const c = cellOf(d);
                if (!d || !c || ZONE[c.rating] === 0) return null;
                const red = redundant && COVERS.has(c.rating);
                return (
                  <circle
                    key={`${d}-${org}`}
                    cx={SLOTS[i].x} cy={SLOTS[i].y} r={ZONE[c.rating] / 0.952}
                    fill="none"
                    stroke={red ? 'var(--color-red)' : 'rgb(80 50 10 / 0.45)'}
                    strokeWidth={red ? 0.55 : 0.25}
                    strokeDasharray={c.rating === 'variable' ? '0.8 0.8' : undefined}
                    className={reduce ? undefined : red ? 'plate-pulse' : 'plate-ring-in'}
                  />
                );
              })}
            </svg>
            {/* the discs */}
            {placed.map((d, i) =>
              d ? (
                <div
                  key={`${d}-${i}`}
                  ref={(el) => { discRefs.current[i] = el; }}
                  className="absolute grid place-items-center rounded-full bg-[#fbfaf5] shadow-[0_1px_2px_rgb(0_0_0/0.35)]"
                  style={{ left: `${SLOTS[i].x - DISC / 2}%`, top: `${SLOTS[i].y - DISC / 2}%`, width: `${DISC}%`, height: `${DISC}%` }}
                >
                  <span className="font-mono text-[2.3cqw] font-semibold leading-none tracking-tight text-ink [font-stretch:80%]">{drugName(d).code}</span>
                </div>
              ) : null,
            )}
            {/* lid glare */}
            <div aria-hidden className="pointer-events-none absolute inset-0 rounded-full" style={{ background: 'linear-gradient(140deg, rgb(255 255 255 / 0.22) 0%, transparent 28%, transparent 70%, rgb(255 255 255 / 0.06) 100%)' }} />
          </div>
          {/* mm ruler around the rim */}
          <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full">
            {Array.from({ length: 72 }, (_, k) => {
              const a = (k / 72) * Math.PI * 2;
              const long = k % 6 === 0;
              const r1 = 49.4, r2 = long ? 47.6 : 48.5;
              return <line key={k} x1={50 + r1 * Math.cos(a)} y1={50 + r1 * Math.sin(a)} x2={50 + r2 * Math.cos(a)} y2={50 + r2 * Math.sin(a)} stroke="rgb(236 232 222 / 0.35)" strokeWidth={long ? 0.3 : 0.18} />;
            })}
          </svg>
        </div>
        <p className="mt-3 text-center text-[0.8125rem] text-bench-muted">
          Zone size shows the matrix rating, not CLSI millimetres
        </p>
      </div>

      {/* The disc rack */}
      <div>
        <p className="sr-only" id="rack-help">Choose up to three antibiotic discs to place on the {organism.name} lawn.</p>
        <ul aria-describedby="rack-help" className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {data.drugs.map((d) => {
            const on = placed.includes(d.id);
            return (
              <li key={d.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(d.id)}
                  title={d.name}
                  className={[
                    'group flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-[8px] border px-1 py-2 transition-colors duration-200',
                    on ? 'border-lawn bg-lawn text-ink' : 'border-bench-rule bg-bench-raised text-bench-ink hover:border-bench-muted',
                  ].join(' ')}
                >
                  <span className={['grid size-7 place-items-center rounded-full font-mono text-[0.6875rem] font-semibold [font-stretch:80%]', on ? 'bg-ink text-lawn' : 'bg-[#fbfaf5] text-ink'].join(' ')}>{d.code}</span>
                  <span className="line-clamp-1 max-w-full text-[0.75rem] leading-tight">{d.short}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* The reading: what each disc did, in the matrix's own words */}
      <div aria-live="polite" className="grid gap-3">
        {placed.every((d) => !d) ? (
          <p className="text-bench-muted">Tap a disc to place it on the <span className="italic">{organism.short}</span> lawn.</p>
        ) : (
          placed.map((d, i) => {
            const c = cellOf(d);
            if (!d || !c) return null;
            const m = RATING_META[c.rating];
            return (
              <div key={`${d}-${i}`} className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 border-t border-bench-rule pt-3">
                <span className="font-mono text-[0.75rem] font-semibold text-lawn">{drugName(d).code}</span>
                <p className="text-[1rem] leading-snug">
                  <span className="font-semibold">{drugName(d).name}</span>
                  <span className="text-bench-muted"> · </span>
                  <span className={COVERS.has(c.rating) ? 'text-lawn' : 'text-bench-muted'}>{m.symbol} {m.label}</span>
                  <span className="mt-0.5 block text-bench-muted">{c.reason}</span>
                  <ZoneGauge rating={c.rating} />
                </p>
              </div>
            );
          })
        )}
        {redundant && (
          <p className="rounded-[8px] border border-red/70 bg-red/15 px-3 py-2.5 text-[1rem] text-bench-ink">
            <span className="font-semibold">{covering.map((x) => drugName(x.d!).name).join(' and ')}</span> both cover {organism.short}. What does the second drug add?{' '}
            <Link href={`/reference?compare=${covering.map((x) => x.d).join(',')}`} className="underline decoration-red underline-offset-4">Compare them across every organism</Link>
          </p>
        )}
      </div>
    </div>
  );
}
