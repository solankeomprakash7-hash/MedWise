import { useEffect, useState } from 'react';
import { useSettings } from '../store/settings';
import { palette } from '../design/tokens';

const q = '(prefers-color-scheme: dark)';

/** 'light' or 'dark', from the setting or the phone. Also stamps <html data-theme>. */
export function useThemeMode() {
  const pref = useSettings((s) => s.theme);
  const [sysDark, setSysDark] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setSysDark(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return pref === 'system' ? (sysDark ? 'dark' : 'light') : pref;
}

export function useApplyTheme() {
  const mode = useThemeMode();
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette[mode].sky);
  }, [mode]);
  return mode;
}

export function usePalette() {
  return palette[useThemeMode()];
}
export function currentMode(): 'light' | 'dark' {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}
