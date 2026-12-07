import { useEffect, useState } from 'react';
import { useReducedMotion } from '../systems/motionPrefs';

/** Types a short mono label out, one character at a time. */
export function Typewriter({ text, cps = 40, delay = 0, className }: { text: string; cps?: number; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (reduced) { setN(text.length); return; }
    setN(0);
    let i = 0;
    let iv = 0;
    const start = window.setTimeout(() => {
      iv = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) window.clearInterval(iv);
      }, 1000 / cps);
    }, delay);
    return () => { window.clearTimeout(start); window.clearInterval(iv); };
  }, [text, cps, delay, reduced]);
  return <span className={className} aria-label={text}>{text.slice(0, n)}</span>;
}
