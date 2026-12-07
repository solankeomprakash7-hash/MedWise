/**
 * Canvas layer for the antibiotic wave: expanding shockwave rings, particle bursts on covered
 * bugs, sparks that deflect off resistance shields. Only transform-free canvas drawing, one rAF loop
 * that sleeps when nothing is moving.
 */
import { canvasDpr } from '../systems/perf';
import { isLowPower } from '../systems/motionPrefs';
import { easeEnter } from '../design/motion';

interface Ring { x: number; y: number; r0: number; r1: number; t0: number; dur: number; rgb: string }
interface P { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; rgb: string; drag: number; spark?: boolean }

export function hexToRgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

export class WaveCanvas {
  private ctx: CanvasRenderingContext2D;
  private rings: Ring[] = [];
  private ps: P[] = [];
  private raf = 0;
  private last = 0;
  private w = 0;
  private h = 0;
  private dark = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  resize(w: number, h: number, dark: boolean) {
    const dpr = canvasDpr(isLowPower());
    this.w = w; this.h = h; this.dark = dark;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  wave(x: number, y: number, reach: number, dur: number, hex: string) {
    const rgb = hexToRgb(hex);
    const now = performance.now();
    this.rings.push({ x, y, r0: 0, r1: reach, t0: now, dur, rgb });
    this.rings.push({ x, y, r0: 0, r1: reach * 0.92, t0: now + 90, dur: dur * 1.05, rgb });
    this.kick();
  }

  burst(x: number, y: number, hex: string, count: number) {
    const n = isLowPower() ? Math.ceil(count / 2) : count;
    const rgb = hexToRgb(hex);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 160;
      this.ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.5 + Math.random() * 0.45, size: 1.4 + Math.random() * 2.2, rgb, drag: 3.2 });
    }
    this.kick();
  }

  /** Particles arrive from the wave's direction and glance off a shield of radius r. */
  deflect(x: number, y: number, fromX: number, fromY: number, r: number, hex: string) {
    const n = isLowPower() ? 5 : 10;
    const rgb = hexToRgb(hex);
    const ax = x - fromX, ay = y - fromY;
    const len = Math.hypot(ax, ay) || 1;
    const nx = ax / len, ny = ay / len; // travel direction
    for (let i = 0; i < n; i++) {
      const spread = (Math.random() - 0.5) * 1.3;
      // hit point on the near side of the shield
      const hx = x - nx * r + -ny * spread * r * 0.8;
      const hy = y - ny * r + nx * spread * r * 0.8;
      // reflect: bounce back and sideways
      const side = spread >= 0 ? 1 : -1;
      const sp = 90 + Math.random() * 120;
      const vx = (-nx * 0.6 + -ny * side * 0.9) * sp;
      const vy = (-ny * 0.6 + nx * side * 0.9) * sp;
      this.ps.push({ x: hx, y: hy, vx, vy, life: 0, max: 0.35 + Math.random() * 0.3, size: 1.2 + Math.random() * 1.6, rgb, drag: 4.5 });
      this.ps.push({ x: hx, y: hy, vx: vx * 0.3, vy: vy * 0.3, life: 0, max: 0.18, size: 3.2, rgb: '255,255,255', drag: 6, spark: true });
    }
    this.kick();
  }

  /** Small confetti burst for a right answer (AWaRe green). */
  confetti(x: number, y: number, hex = '#2E9E6A') {
    const rgb = hexToRgb(hex);
    const n = isLowPower() ? 8 : 16;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const sp = 80 + Math.random() * 120;
      this.ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.7, size: 2 + Math.random() * 1.5, rgb, drag: 2 });
    }
    this.kick();
  }

  clear() {
    this.rings = [];
    this.ps = [];
    this.ctx.clearRect(0, 0, this.w, this.h);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
  }

  private kick() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const c = this.ctx;
    c.clearRect(0, 0, this.w, this.h);
    c.globalCompositeOperation = this.dark ? 'lighter' : 'source-over';

    this.rings = this.rings.filter((r) => now - r.t0 < r.dur * 1000 + 50);
    for (const r of this.rings) {
      const k = (now - r.t0) / (r.dur * 1000);
      if (k < 0) continue;
      const e = easeEnter(Math.min(1, k));
      const rad = r.r0 + (r.r1 - r.r0) * e;
      const a = (1 - k) * 0.9;
      // bright wavefront plus a soft trailing band
      const g = c.createRadialGradient(r.x, r.y, Math.max(0, rad - 46), r.x, r.y, rad + 2);
      g.addColorStop(0, `rgba(${r.rgb},0)`);
      g.addColorStop(0.85, `rgba(${r.rgb},${0.22 * a})`);
      g.addColorStop(1, `rgba(${r.rgb},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(r.x, r.y, rad + 2, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = `rgba(${r.rgb},${0.85 * a})`;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(r.x, r.y, rad, 0, Math.PI * 2);
      c.stroke();
    }

    const keep: P[] = [];
    for (const p of this.ps) {
      p.life += dt;
      if (p.life >= p.max) continue;
      const f = Math.exp(-p.drag * dt);
      p.vx *= f; p.vy *= f;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const a = 1 - p.life / p.max;
      c.fillStyle = `rgba(${p.rgb},${a})`;
      c.beginPath();
      c.arc(p.x, p.y, p.spark ? p.size * a : p.size, 0, Math.PI * 2);
      c.fill();
      keep.push(p);
    }
    this.ps = keep;

    if (this.rings.length || this.ps.length) this.raf = requestAnimationFrame(this.frame);
    else {
      this.raf = 0;
      c.clearRect(0, 0, this.w, this.h);
    }
  };
}
