import { useSettings } from '../store/settings';

/**
 * Auto low-power: sample frame times for ~2 s while the app is idle-animating.
 * If the median frame is slower than ~45 fps, or the device reports few cores / little
 * memory, switch on low-power mode (halves particle counts, caps canvas resolution).
 */
export function probeFrameRate(sampleMs = 2000): Promise<number> {
  return new Promise((resolve) => {
    const times: number[] = [];
    let last = performance.now();
    const start = last;
    const tick = (now: number) => {
      times.push(now - last);
      last = now;
      if (now - start < sampleMs && document.visibilityState === 'visible') requestAnimationFrame(tick);
      else {
        times.sort((a, b) => a - b);
        const median = times[Math.floor(times.length / 2)] || 16.7;
        resolve(1000 / median);
      }
    };
    requestAnimationFrame(tick);
  });
}

export function deviceHintsLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3;
}

export async function runAutoPowerCheck() {
  const s = useSettings.getState();
  if (s.power !== 'auto') return;
  const fps = await probeFrameRate();
  const low = fps < 45 || deviceHintsLowPower();
  useSettings.getState().setAutoLowPower(low);
}

/** Canvas pixel ratio: capped at 2, and at 1 in low-power mode. */
export function canvasDpr(low: boolean) {
  return low ? 1 : Math.min(window.devicePixelRatio || 1, 2);
}
