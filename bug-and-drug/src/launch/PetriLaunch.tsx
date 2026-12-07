import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { color } from '../design/tokens';
import { duration, easeEnter, ease, particles } from '../design/motion';
import { canvasDpr } from '../systems/perf';
import { isLowPower, isReducedMotion, particleBudget } from '../systems/motionPrefs';
import { layoutColonies } from './colonyLayout';
import { sfx } from '../systems/feedback';

/**
 * Signature moment A: "Petri dish bloom" (~1.8 s, tap to skip).
 * A dark agar plate fades in, colonies bloom from random points, drift and resolve into the
 * Coverage Map districts (same seeded layout the map draws), and the wordmark writes itself in.
 */

const T = duration.launch; // 1.8 s
const COLONY_CREAM = [243, 230, 201];

function hexRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Soft-edged white disc sprite, tinted at draw time via globalAlpha + composite. */
function makeSprite(size: number, rgb: number[]) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  const [R, G, B] = rgb;
  grad.addColorStop(0, `rgba(${R},${G},${B},1)`);
  grad.addColorStop(0.55, `rgba(${R},${G},${B},0.92)`);
  grad.addColorStop(0.8, `rgba(${R},${G},${B},0.35)`);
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
    const low = isLowPower();
    const dpr = canvasDpr(low);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Map stage rect: colonies land exactly where the map will draw them.
    const stage = document.getElementById('map-stage')?.getBoundingClientRect();
    const sx = stage?.left ?? 0;
    const sy = stage?.top ?? H * 0.12;
    const sw = stage?.width ?? W;
    const sh = stage?.height ?? H * 0.72;
    const targets = layoutColonies(sw, sh, particleBudget(particles.launchColonies));

    const cx = W / 2;
    const cy = H * 0.46;
    const R = Math.min(W, H) * 0.42;

    // Bloom starting points inside the dish, random but uniform.
    const rnd = Math.random;
    const cols = targets.map((t, i) => {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * R * 0.9;
      return {
        x0: cx + Math.cos(a) * d,
        y0: cy + Math.sin(a) * d,
        r0: 3 + rnd() * rnd() * 11,
        born: 0.12 + rnd() * 0.62,
        driftDelay: 0.86 + (i % 13) * 0.012 + rnd() * 0.08,
        tx: sx + t.tx,
        ty: sy + t.ty,
        tr: t.tr,
        hue: t.district.hue,
      };
    });

    const SPR = 64;
    const cream = makeSprite(SPR, COLONY_CREAM);
    const hueSprites = new Map<string, HTMLCanvasElement>();
    targets.forEach((t) => {
      if (!hueSprites.has(t.district.hue)) hueSprites.set(t.district.hue, makeSprite(SPR, hexRgb(t.district.hue)));
    });
    const glows = targets.reduce<Record<string, { x: number; y: number; r: number; hue: string }>>((acc, t) => {
      const d = t.district;
      acc[d.id] = { x: sx + d.x * sw, y: sy + d.y * sh, r: d.r * Math.min(sw, sh), hue: d.hue };
      return acc;
    }, {});

    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      const t = (now - start) / 1000;

      ctx.fillStyle = color.lab;
      ctx.fillRect(0, 0, W, H);

      // Agar plate: fades in, then dissolves as the colonies leave for their districts.
      const plateIn = easeEnter(seg(t, 0, 0.4));
      const plateOut = smooth(seg(t, 0.95, 1.5));
      const plateA = plateIn * (1 - plateOut);
      if (plateA > 0.001) {
        ctx.save();
        ctx.globalAlpha = plateA;
        const agar = ctx.createRadialGradient(cx, cy - R * 0.25, R * 0.1, cx, cy, R);
        agar.addColorStop(0, '#2a231c');
        agar.addColorStop(0.7, '#1a1713');
        agar.addColorStop(1, '#121214');
        ctx.fillStyle = agar;
        ctx.beginPath();
        ctx.arc(cx, cy, R * (0.96 + 0.04 * plateIn), 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(247,243,234,0.22)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.94, Math.PI * 1.1, Math.PI * 1.55);
        ctx.strokeStyle = 'rgba(247,243,234,0.10)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // District glows warm up under the arriving colonies.
      const glowA = smooth(seg(t, 1.05, 1.75));
      if (glowA > 0.001) {
        for (const g of Object.values(glows)) {
          const [r, gg, b] = hexRgb(g.hue);
          const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
          grad.addColorStop(0, `rgba(${r},${gg},${b},${0.16 * glowA})`);
          grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
          ctx.fillStyle = grad;
          ctx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
        }
      }

      // Colonies: bloom, then drift to their district and take its colour.
      for (const c of cols) {
        const grow = easeEnter(seg(t, c.born, c.born + 0.5));
        if (grow <= 0) continue;
        const m = easeEnter(seg(t, c.driftDelay, c.driftDelay + 0.62));
        const x = c.x0 + (c.tx - c.x0) * m;
        const y = c.y0 + (c.ty - c.y0) * m;
        const r = (c.r0 * grow) * (1 - m) + c.tr * m;
        const size = r * 2.6;
        ctx.globalAlpha = 0.95 * (1 - m);
        ctx.drawImage(cream, x - size / 2, y - size / 2, size, size);
        if (m > 0) {
          ctx.globalAlpha = 0.95 * m;
          ctx.drawImage(hueSprites.get(c.hue) ?? cream, x - size / 2, y - size / 2, size, size);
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
      className="fixed inset-0 z-50 select-none"
      style={{ background: color.lab }}
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: leaving ? 0.32 : 0, ease: ease.exit }}
      onAnimationComplete={() => leaving && onDone()}
      onPointerDown={finish}
      role="presentation"
      aria-label="MedWise Bug and Drug is loading. Tap to skip."
    >
      {!reduced && <canvas ref={canvasRef} className="absolute inset-0" aria-hidden />}
      {reduced && (
        <div className="absolute inset-0 grid place-items-center" aria-hidden>
          <div className="h-[84vmin] w-[84vmin] rounded-full border border-white/20" style={{ background: 'radial-gradient(circle at 50% 35%, #2a231c, #121214)' }} />
        </div>
      )}
      <Wordmark reduced={reduced} />
      <motion.span
        className="eyebrow absolute bottom-[calc(env(safe-area-inset-bottom)+28px)] left-0 right-0 text-center text-white/35"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.4 }}
      >
        Tap to skip
      </motion.span>
    </motion.div>
  );
}

function Wordmark({ reduced }: { reduced: boolean }) {
  const draw = reduced ? { duration: 0.01 } : { duration: 0.85, ease: ease.enter, delay: 0.55 };
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[44%] flex -translate-y-1/2 flex-col items-center">
      <svg width="260" height="70" viewBox="0 0 260 70" aria-hidden className="overflow-visible">
        <motion.text
          x="130"
          y="52"
          textAnchor="middle"
          fontFamily="'Playfair Display Variable', Georgia, serif"
          fontSize="54"
          fontWeight={600}
          letterSpacing="-1"
          stroke={color.cream}
          strokeWidth={0.8}
          strokeDasharray="420"
          initial={{ strokeDashoffset: 420, fill: 'rgba(247,243,234,0)' }}
          animate={{ strokeDashoffset: 0, fill: 'rgba(247,243,234,1)' }}
          transition={{ strokeDashoffset: draw, fill: reduced ? { duration: 0.01 } : { duration: 0.4, delay: 1.15, ease: ease.enter } }}
        >
          MedWise
        </motion.text>
      </svg>
      <motion.div
        className="mt-1 flex items-center gap-2"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduced ? 0 : 1.2, duration: 0.45, ease: ease.enter }}
      >
        <span className="h-px w-6 bg-brand" />
        <span className="eyebrow text-cream/80">Bug &amp; Drug</span>
        <span className="h-px w-6 bg-brand" />
      </motion.div>
    </div>
  );
}
