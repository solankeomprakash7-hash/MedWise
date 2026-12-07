import { settings } from '../store/settings';

/** Short haptic tick where the device supports it. */
export function haptic(ms: number | number[] = 10) {
  if (!settings().haptics) return;
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try { navigator.vibrate(ms); } catch { /* some browsers throw when not user-activated */ }
  }
}

/* ---------- Sound: tiny synthesised cues, Web Audio only, off by default ---------- */
let ctx: AudioContext | null = null;
function audio() {
  if (!settings().sound) return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; gain?: number; delay?: number; slideTo?: number } = {}) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + (opts.delay ?? 0);
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.08, t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  /** Soft UI tick. */
  tick: () => tone(2200, 0.03, { type: 'triangle', gain: 0.035 }),
  /** Deep thrum when an antibiotic wave fires. */
  thrum: () => { tone(70, 0.55, { gain: 0.22, slideTo: 42 }); tone(140, 0.3, { type: 'triangle', gain: 0.05, slideTo: 90 }); },
  /** Glassy chime on a correct de-escalation. */
  chime: () => { tone(1318.5, 0.6, { gain: 0.06 }); tone(1975.5, 0.7, { gain: 0.04, delay: 0.07 }); tone(2637, 0.5, { gain: 0.02, delay: 0.12 }); },
};

/** Tap feedback in one call: haptic plus tick. */
export function tapFeedback() {
  haptic(10);
  sfx.tick();
}
