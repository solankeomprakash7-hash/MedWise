import { useEffect, useRef } from 'react';
import { moods } from '../design/tokens';
import { useLowPower, useReducedMotion } from '../systems/motionPrefs';
import { useThemeMode } from '../systems/theme';

/**
 * The homepage aurora: four brand-coloured light fields behind the glass.
 * Drawn at quarter resolution (it is all soft gradients) so it costs almost nothing;
 * it holds still in reduced-motion and low-power modes. The mood follows the screen.
 */
const blobs = [
  { x: 0.14, y: 0.18, r: 0.55, sp: 0.00011, ph: 0 },
  { x: 0.86, y: 0.14, r: 0.5, sp: 0.00009, ph: 2 },
  { x: 0.72, y: 0.86, r: 0.6, sp: 0.00013, ph: 4 },
  { x: 0.18, y: 0.82, r: 0.45, sp: 0.00008, ph: 1 },
];
const SCALE = 0.25;

export function Aurora({ mood }: { mood: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef(moods[mood] ?? moods.calm);
  const cur = useRef((moods[mood] ?? moods.calm).map((c) => [...c]));
  const kick = useRef<() => void>(() => {});
  const mode = useThemeMode();
  const reduced = useReducedMotion();
  const low = useLowPower();

  useEffect(() => {
    target.current = moods[mood] ?? moods.calm;
    kick.current();
  }, [mood]);

  useEffect(() => {
    const cv = ref.current!;
    const cx = cv.getContext('2d')!;
    let W = 0, H = 0;
    const size = () => {
      W = Math.ceil(window.innerWidth * SCALE);
      H = Math.ceil(window.innerHeight * SCALE);
      cv.width = W;
      cv.height = H;
    };
    const dark = mode === 'dark';
    const sky = dark ? '#0b0d22' : '#eef3f6';
    const paint = (now: number, rate: number) => {
      cur.current = cur.current.map((c, i) => c.map((v, j) => v + (target.current[i][j] - v) * rate));
      cx.globalCompositeOperation = 'source-over';
      cx.fillStyle = sky;
      cx.fillRect(0, 0, W, H);
      cx.globalCompositeOperation = dark ? 'screen' : 'multiply';
      const a = dark ? 0.34 : 0.42;
      blobs.forEach((b, i) => {
        const t = now * b.sp + b.ph;
        const x = (b.x + Math.sin(t) * 0.06) * W;
        const y = (b.y + Math.cos(t * 1.3) * 0.05) * H;
        const r = b.r * Math.max(W, H);
        const c = cur.current[i].map(Math.round).join(',');
        const g = cx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${c},${a})`);
        g.addColorStop(1, `rgba(${c},0)`);
        cx.fillStyle = g;
        cx.fillRect(0, 0, W, H);
      });
    };
    size();
    let raf = 0;
    const still = reduced || low;
    if (still) {
      // Glide to the new mood over ~1 s, then stop.
      let n = 0;
      const glide = (now: number) => { paint(now * 0, 0.08); if (++n < 60) raf = requestAnimationFrame(glide); };
      kick.current = () => { n = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(glide); };
      kick.current();
    } else {
      // ~30 fps is plenty for light that drifts this slowly.
      let last = 0;
      const loop = (now: number) => {
        if (now - last > 32) { paint(now, 0.04); last = now; }
        raf = requestAnimationFrame(loop);
      };
      kick.current = () => {};
      raf = requestAnimationFrame(loop);
    }
    const onResize = () => { size(); paint(performance.now(), 1); };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, [mode, reduced, low]);

  return (
    <>
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
      <div className="grain" aria-hidden />
    </>
  );
}
