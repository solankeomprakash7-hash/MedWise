import { useEffect, useState } from 'react';
import { useSettings } from '../store/settings';

const query = '(prefers-reduced-motion: reduce)';

function useSystemReduced() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** True when motion should be replaced by crossfades (OS setting or the in-app toggle). */
export function useReducedMotion() {
  const pref = useSettings((s) => s.motion);
  const system = useSystemReduced();
  return pref === 'reduced' || (pref === 'system' && system);
}

/** Non-React check, for canvas and GSAP code. */
export function isReducedMotion() {
  const pref = useSettings.getState().motion;
  return pref === 'reduced' || (pref === 'system' && window.matchMedia(query).matches);
}

/** True when particle counts should be halved. */
export function useLowPower() {
  return useSettings((s) => s.power === 'saver' || (s.power === 'auto' && s.autoLowPower));
}
export function isLowPower() {
  const s = useSettings.getState();
  return s.power === 'saver' || (s.power === 'auto' && s.autoLowPower);
}

/** Scale a particle budget for the current power mode. */
export function particleBudget(base: number) {
  return isLowPower() ? Math.max(1, Math.round(base / 2)) : base;
}
