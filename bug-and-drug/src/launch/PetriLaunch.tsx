import { motion } from 'framer-motion';
import logoMark from '../assets/logo-mark.png';
import { useEffect, useRef, useState } from 'react';
import { palette } from '../design/tokens';
import { duration, easeEnter, ease, particles } from '../design/motion';
import { canvasDpr } from '../systems/perf';
import { isLowPower, isReducedMotion, particleBudget } from '../systems/motionPrefs';
import { currentMode } from '../systems/theme';
import { layoutBugs } from '../map/layout';
import { orgById } from '../data';
import { gramColour } from '../components/BugCharacter';
import { sfx } from '../systems/feedback';

/**
 * Signature moment A: "Petri dish bloom" (~1.8 s, tap to skip).
 * An agar plate fades in, colonies bloom from random points, drift and resolve onto the exact
 * spots where the Coverage Map's organisms stand, taking on their Gram-stain colour, while the
 * MedWise wordmark writes itself in with a hairline stroke.
 */
const T = duration.launch;

function hexRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function makeSprite(size: number, rgb: number[]) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  const [R, G, B] = rgb;
  grad.addColorStop(0, `rgba(${R},${G},${B},1)`);
  grad.addColorStop(0.55, `rgba(${R},${G},${B},0.9)`);
  grad.addColorStop(0.8, `rgba(${R},${G},${B},0.3)`);
  grad.addColorStop(1, `rgba(${R},${G},${B},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function PetriLaunch({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [reduced] = useState(isReducedMotion);
  const [mode] = useState(currentMode);
  const pal = palette[mode];
  const doneRef = useRef(false);
  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setLeaving(true);
  };

  useEffect(() => {
    if (reduced) {
      const id = window.setTimeout(finish, 900);
      return () => window.clearTimeout(id);
    }
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const dpr = canvasDpr(isLowPower());
    const W = window.innerWidth, H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const stage = document.getElementById('map-stage')?.getBoundingClientRect();
    const sx = stage?.left ?? 0, sy = stage?.top ?? H * 0.15;
    const sw = stage?.width ?? W, sh = stage?.height ?? H * 0.6;
    const spots = layoutBugs(sw, sh);
    const n = particleBudget(particles.launchColonies);
    const cx = W / 2, cy = H * 0.44, R = Math.min(W, H) * 0.42;
    const rnd = Math.random;

    const cols = Array.from({ length: n }, (_, i) => {
      const spot = spots[i % spots.length];
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * R * 0.9;
      const lead = i < spots.length;
      return {
        x0: cx + Math.cos(a) * d, y0: cy + Math.sin(a) * d,
        r0: 3 + rnd() * rnd() * 11, born: 0.1 + rnd() * 0.6,
        drift: 0.82 + (i % 11) * 0.014 + rnd() * 0.08,
        tx: sx + spot.x, ty: sy + spot.y,
        tr: lead ? 14 : 3 + rnd() * 4,
        lead,
        gram: orgById[spot.id].gram,
      };
    });
    const SPR = 64;
    const neutral = makeSprite(SPR, mode === 'dark' ? [240, 232, 214] : [214, 196, 168]);
    const gramSpr: Record<string, HTMLCanvasElement> = {};
    for (const g of Object.keys(gramColour)) gramSpr[g] = makeSprite(SPR, hexRgb(gramColour[g][0]));
    const agarA = hexRgb(pal.agarA), agarB = hexRgb(pal.agarB);

    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      const t = (now - start) / 1000;
      ctx.fillStyle = pal.sky;
      ctx.fillRect(0, 0, W, H);
      // soft aurora wash so the launch sits in the same lit space as the app
      const wash = ctx.createRadialGradient(W * 0.15, H * 0.15, 0, W * 0.15, H * 0.15, Math.max(W, H) * 0.7);
      wash.addColorStop(0, mode === 'dark' ? 'rgba(24,171,151,0.22)' : 'rgba(24,171,151,0.16)');
      wash.addColorStop(1, 'rgba(24,171,151,0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, W, H);

      const plateIn = easeEnter(seg(t, 0, 0.4));
      const plateA = plateIn * (1 - smooth(seg(t, 0.95, 1.5)));
      if (plateA > 0.001) {
        ctx.save();
        ctx.globalAlpha = plateA;
        const agar = ctx.createRadialGradient(cx, cy - R * 0.25, R * 0.1, cx, cy, R);
        agar.addColorStop(0, `rgb(${agarA})`);
        agar.addColorStop(1, `rgb(${agarB})`);
        ctx.fillStyle = agar;
        ctx.beginPath();
        ctx.arc(cx, cy, R * (0.96 + 0.04 * plateIn), 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = mode === 'dark' ? 'rgba(255,255,255,0.25)' : 'rgba(26,28,73,0.18)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.93, Math.PI * 1.1, Math.PI * 1.55);
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      for (const c of cols) {
        const grow = easeEnter(seg(t, c.born, c.born + 0.5));
        if (grow <= 0) continue;
        const m = easeEnter(seg(t, c.drift, c.drift + 0.65));
        const x = c.x0 + (c.tx - c.x0) * m;
        const y = c.y0 + (c.ty - c.y0) * m;
        const r = c.r0 * grow * (1 - m) + c.tr * m;
        const size = r * 2.6;
        const fadeSmall = c.lead ? 1 : 1 - smooth(seg(t, 1.35, 1.7));
        ctx.globalAlpha = 0.95 * (1 - m) * fadeSmall;
        ctx.drawImage(neutral, x - size / 2, y - size / 2, size, size);
        if (m > 0) {
          ctx.globalAlpha = 0.9 * m * fadeSmall;
          ctx.drawImage(gramSpr[c.gram] ?? neutral, x - size / 2, y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
      if (t < T) raf = requestAnimationFrame(frame);
      else finish();
    };
    raf = requestAnimationFrame(frame);
    sfx.thrum();
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[80] select-none"
      style={{ background: pal.sky }}
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: leaving ? 0.34 : 0, ease: ease.exit }}
      onAnimationComplete={() => leaving && onDone()}
      onPointerDown={finish}
      role="presentation"
      aria-label="MedWise Bug and Drug is loading. Tap to skip."
    >
      {!reduced && <canvas ref={canvasRef} className="absolute inset-0" aria-hidden />}
      {reduced && (
        <div className="absolute inset-0 grid place-items-center" aria-hidden>
          <div className="h-[84vmin] w-[84vmin] rounded-full" style={{ background: `radial-gradient(circle at 50% 35%, ${pal.agarA}, ${pal.agarB})` }} />
        </div>
      )}
      <Wordmark reduced={reduced} ink={pal.ink} />
      <motion.span
        className="label absolute bottom-[calc(env(safe-area-inset-bottom)+28px)] left-0 right-0 text-center text-ink-soft/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.4 }}
      >
        Tap to skip
      </motion.span>
    </motion.div>
  );
}

function Wordmark({ reduced, ink }: { reduced: boolean; ink: string }) {
  const draw = reduced ? { duration: 0.01 } : { duration: 0.85, ease: ease.enter, delay: 0.5 };
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[44%] flex -translate-y-1/2 flex-col items-center">
      <motion.img
        src={logoMark}
        alt=""
        width={44}
        height={48}
        className="mb-2"
        initial={{ opacity: 0, scale: 0.85, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={reduced ? { duration: 0.01 } : { delay: 0.35, type: 'spring', stiffness: 260, damping: 18 }}
      />
      <svg width="260" height="64" viewBox="0 0 260 64" aria-hidden className="overflow-visible">
        <motion.text
          x="130" y="48" textAnchor="middle"
          fontFamily="'Chivo Variable', Chivo, sans-serif" fontSize="52" fontWeight={300} letterSpacing="-1.5"
          stroke={ink} strokeWidth={0.8} strokeDasharray="420"
          initial={{ strokeDashoffset: 420, fillOpacity: 0 }}
          animate={{ strokeDashoffset: 0, fillOpacity: 1 }}
          fill={ink}
          transition={{ strokeDashoffset: draw, fillOpacity: reduced ? { duration: 0.01 } : { duration: 0.4, delay: 1.1, ease: ease.enter } }}
        >
          MedWise
        </motion.text>
      </svg>
      <motion.div
        className="mt-1 flex items-center gap-2"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduced ? 0 : 1.15, duration: 0.45, ease: ease.enter }}
      >
        <span className="h-px w-6 bg-teal" />
        <span className="label text-ink-soft">Bug &amp; Drug</span>
        <span className="h-px w-6 bg-teal" />
      </motion.div>
    </div>
  );
}
