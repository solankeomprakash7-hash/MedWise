'use client';
/* The home page's one scroll moment: a ward temperature chart that draws itself as you scroll.
   One patient with urosepsis goes from day 0 to the stop date, and the eight bedside questions are
   asked in the order the ward meets them. Pattern: a pinned stage with a self-drawing path, a rider
   and live readouts (Scrolltide AI Studio, patterns/drawn.md), driven by the site's own scroll loop
   (Lenis on GSAP's ticker), so there is still only one loop on the page. */
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type FeverStep = { day: string; title: string; questions: number[]; body: string };
export type Question = { q: string; line: string };

/* Day, temperature (°C). The curve is drawn in four legs; each leg ends where the next begins. */
const POINTS: [number, number][] = [
  [0, 39.4], [0.5, 39.7], [1, 39.2], [1.5, 38.9], [2, 38.5],
  [2.5, 38.1], [3, 37.6],
  [3.5, 37.2], [4, 36.9],
  [5, 36.8], [6, 36.9], [7, 36.8],
];
const LEGS: [number, number][] = [[0, 4], [4, 6], [6, 8], [8, 11]]; // point indices, inclusive
/* What runs underneath, and which leg draws it. */
const LANES = [
  { label: 'Meropenem IV', from: 0, to: 2, leg: 0, broad: true },
  { label: 'Ceftriaxone IV', from: 2, to: 3, leg: 1, broad: false },
  { label: 'Ciprofloxacin oral', from: 3, to: 7, leg: 2, broad: false, alsoLeg: 3 },
];
// Beats as windows of scroll progress: a little at each end to arrive and to leave.
const WINDOW: [number, number] = [0.06, 0.92];

type Geo = { w: number; h: number; l: number; r: number; t: number; b: number; laneTop: number; laneGap: number; font: number };
const DESKTOP: Geo = { w: 1000, h: 336, l: 64, r: 24, t: 14, b: 196, laneTop: 244, laneGap: 34, font: 15 };
const PHONE: Geo = { w: 400, h: 332, l: 40, r: 12, t: 12, b: 196, laneTop: 240, laneGap: 32, font: 14 };
const T_MIN = 36, T_MAX = 40, DAYS = 7;

const x = (g: Geo, d: number) => g.l + (d / DAYS) * (g.w - g.l - g.r);
const y = (g: Geo, t: number) => g.t + ((T_MAX - t) / (T_MAX - T_MIN)) * (g.b - g.t);

/* A smooth curve through the points (Catmull–Rom turned into cubic Béziers). */
function legPath(g: Geo, [a, z]: [number, number]) {
  const p = POINTS.map(([d, t]) => [x(g, d), y(g, t)] as const);
  let s = `M${p[a][0].toFixed(1)} ${p[a][1].toFixed(1)}`;
  for (let i = a; i < z; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    s += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return s;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

function Chart({ g, variant }: { g: Geo; variant: 'desktop' | 'phone' }) {
  const days = Array.from({ length: DAYS + 1 }, (_, d) => d);
  const temps = [36, 37, 38, 39, 40];
  const laneW = (from: number, to: number) => x(g, to) - x(g, from);
  return (
    <svg
      data-chart={variant}
      viewBox={`0 0 ${g.w} ${g.h}`}
      className={variant === 'desktop' ? 'hidden h-auto w-full md:block' : 'block h-auto w-full md:hidden'}
      aria-hidden
    >
      {/* Chart paper */}
      <g stroke="var(--color-rule)" strokeWidth="1">
        {days.map((d) => <line key={d} x1={x(g, d)} x2={x(g, d)} y1={g.t} y2={g.b} />)}
        {temps.map((t) => <line key={t} x1={g.l} x2={g.w - g.r} y1={y(g, t)} y2={y(g, t)} />)}
      </g>
      <g fill="var(--color-muted)" fontFamily="var(--font-mono)" fontSize={g.font - 2}>
        {temps.map((t) => <text key={t} x={g.l - 8} y={y(g, t) + 4} textAnchor="end">{t}°</text>)}
        {days.map((d) => (
          <text key={d} x={x(g, d)} y={g.b + 20} textAnchor="middle">{variant === 'phone' && d % 1 ? '' : `D${d}`}</text>
        ))}
      </g>
      {/* The fever line */}
      <line x1={g.l} x2={g.w - g.r} y1={y(g, 38)} y2={y(g, 38)} stroke="var(--color-red)" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.7" />
      <text x={g.w - g.r - 4} y={y(g, 38) - 7} textAnchor="end" fill="var(--color-red)" fontFamily="var(--font-mono)" fontSize={g.font - 2}>fever 38°</text>
      {/* A faint ghost of the whole course, so the visitor sees where it is going */}
      <g fill="none" stroke="var(--color-ink)" strokeOpacity="0.12" strokeWidth="1.5" strokeDasharray="3 6">
        {LEGS.map((leg, i) => <path key={i} d={legPath(g, leg)} />)}
      </g>
      <g data-legs fill="none" stroke="var(--color-marker)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {LEGS.map((leg, i) => <path key={i} d={legPath(g, leg)} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1" />)}
      </g>
      <g data-rider transform={`translate(${x(g, 0)} ${y(g, POINTS[0][1])})`}>
        <circle r="12" fill="var(--color-marker)" opacity="0.18" />
        <circle r="5" fill="var(--color-marker)" />
      </g>
      {/* What the patient is on, underneath the chart */}
      <g fontFamily="var(--font-mono)" fontSize={g.font - 2}>
        {LANES.map((ln, i) => {
          const top = g.laneTop + i * g.laneGap;
          const hgt = ln.broad ? 16 : 8;
          return (
            <g key={ln.label}>
              <rect x={x(g, ln.from)} y={top} width={laneW(ln.from, ln.to)} height={hgt} rx="2" fill="var(--color-ink)" opacity="0.08" />
              <rect data-lane={i} x={x(g, ln.from)} y={top} width="0" height={hgt} rx="2" fill="var(--color-ink)" />
              <text x={Math.min(x(g, ln.from), g.w - g.r - 150)} y={top - 6} fill="var(--color-ink-soft)">{ln.label}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function FeverChart({ steps, questions }: { steps: FeverStep[]; questions: Question[] }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    const root = ref.current;
    if (!root) return;
    const charts = [...root.querySelectorAll<SVGSVGElement>('[data-chart]')];
    const dayEl = root.querySelector<HTMLElement>('[data-day]')!;
    const tempEl = root.querySelector<HTMLElement>('[data-temp]')!;
    const caption = root.querySelector<HTMLElement>('[data-caption]')!;
    const stepEls = [...root.querySelectorAll<HTMLElement>('[data-step]')];
    const bars = [...root.querySelectorAll<HTMLElement>('[data-bar]')];
    let current = -1;
    let last = -1;

    const render = (p: number) => {
      if (Math.abs(p - last) < 0.00005) return;
      last = p;
      // Read first: which chart is showing at this width.
      const svg = charts.find((c) => c.getBoundingClientRect().width > 0) ?? charts[0];
      const g = svg.dataset.chart === 'phone' ? PHONE : DESKTOP;
      const legs = [...svg.querySelectorAll<SVGPathElement>('[data-legs] path')];
      const lanes = [...svg.querySelectorAll<SVGRectElement>('[data-lane]')];
      const rider = svg.querySelector<SVGGElement>('[data-rider]')!;

      const u = range(p, ...WINDOW) * LEGS.length; // 0 → 4
      const active = clamp(Math.floor(u), 0, LEGS.length - 1);
      let riderPt = { x: x(g, 0), y: y(g, POINTS[0][1]) };

      legs.forEach((path, i) => {
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);
        if (i === active) {
          const pt = path.getPointAtLength(path.getTotalLength() * k);
          riderPt = { x: pt.x, y: pt.y };
        }
      });
      rider.setAttribute('transform', `translate(${riderPt.x.toFixed(1)} ${riderPt.y.toFixed(1)})`);

      LANES.forEach((ln, i) => {
        // The oral lane runs across two legs: the switch, then the rest of the course.
        const k = ln.alsoLeg != null ? clamp((u - ln.leg) / 2) : easeOutCubic(clamp(u - ln.leg));
        lanes[i]?.setAttribute('width', String(Math.max(0, (x(g, ln.to) - x(g, ln.from)) * k)));
      });

      // Live readouts, worked back from where the rider sits on the paper.
      const day = ((riderPt.x - g.l) / (g.w - g.l - g.r)) * DAYS;
      const temp = T_MAX - ((riderPt.y - g.t) / (g.b - g.t)) * (T_MAX - T_MIN);
      dayEl.textContent = `Day ${Math.max(0, Math.floor(day + 0.001))}`;
      tempEl.textContent = `${temp.toFixed(1)} °C`;

      if (active !== current) {
        current = active;
        stepEls.forEach((el, i) => { el.hidden = i !== active; });
        bars.forEach((el, i) => el.classList.toggle('is-on', i <= active));
        caption.setAttribute('aria-label', `${steps[active].day}: ${steps[active].title}`);
      }
    };

    render(0);
    const st = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', onUpdate: (self) => render(self.progress) });
    const onResize = () => { last = -1; render(st.progress); };
    window.addEventListener('resize', onResize);
    return () => { st.kill(); window.removeEventListener('resize', onResize); };
  }, { scope: ref });

  return (
    <section ref={ref} aria-labelledby="fever-title" className="relative border-y border-rule bg-paper/60 h-[360svh] lg:h-[380svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-start overflow-hidden md:justify-center">
        <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-[4.25rem] sm:px-8 sm:pt-20 md:pb-6">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <div>
              <p className="label text-muted">One patient · Module 0</p>
              <h2 id="fever-title" className="mt-1 text-[1.9rem] leading-[1.04] sm:text-5xl">Eight questions, one week on the chart</h2>
            </div>
            <p className="font-mono text-[0.8125rem] tabular-nums text-ink-soft" aria-live="off">
              <span data-day>Day 0</span> · <span data-temp>39.4 °C</span>
            </p>
          </div>

          {/* The whole routine for screen readers, in order, without waiting on the scroll */}
          <ol className="sr-only">
            {questions.map((q) => <li key={q.q}>{q.q} {q.line}</li>)}
          </ol>

          <div className="mt-4 sm:mt-6">
            <Chart g={DESKTOP} variant="desktop" />
            <Chart g={PHONE} variant="phone" />
          </div>

          <div className="mt-2 grid gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:gap-10">
            {/* How far through the week: one short bar per stage */}
            <div className="flex gap-1.5 pt-1" aria-hidden>
              {steps.map((s, i) => <span key={s.day} data-bar className={`fever-bar h-1.5 w-8 rounded-full bg-rule-strong ${i === 0 ? 'is-on' : ''}`} />)}
            </div>
            <div data-caption role="group" aria-live="polite" className="min-h-[8.5rem] sm:min-h-[7rem]">
              {steps.map((s, i) => (
                <div key={s.day} data-step hidden={i !== 0}>
                  <p className="font-mono text-[0.8125rem] text-marker">{s.day}</p>
                  <h3 className="mt-0.5 text-lg font-semibold leading-snug sm:text-2xl">{s.title}</h3>
                  <ol className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-[0.875rem] font-medium sm:text-[0.9375rem]">
                    {s.questions.map((n) => (
                      <li key={n} className="flex items-baseline gap-1.5">
                        <span className="font-mono text-[0.75rem] text-muted tabular-nums">{String(n).padStart(2, '0')}</span>
                        {questions[n - 1].q}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-1.5 max-w-2xl text-[0.9375rem] leading-snug text-ink-soft sm:text-base sm:leading-normal">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
