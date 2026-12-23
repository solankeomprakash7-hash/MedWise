'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Search, Stethoscope, X } from 'lucide-react';

/* First visit only: three short screens on what the app is, then never again. */
const KEY = 'bd_welcome_v1';
const SLIDES = [
  { Icon: Search, title: 'Look up any drug or bug', text: 'Type a drug, an Indian brand like Monocef, or a bug in the search box. You get what it covers, the dose, side effects and brands.' },
  { Icon: BookOpen, title: 'Learn step by step', text: 'Short lessons from the basics up, then quizzes, flashcards and patient cases to practise. Find them under Learn.' },
  { Icon: Stethoscope, title: 'Ward: at the bedside', text: 'A one-screen card for every drug, and the ICMR AMRTG 2025 regimens by syndrome. Find them under Ward.' },
];

export function Welcome() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try { if (localStorage.getItem(KEY) || localStorage.getItem('bd_recent_v1')) return; } catch { return; }
    const t = setTimeout(() => setOpen(true), 1400);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { if (open) btn.current?.focus(); }, [open, i]);
  if (!open) return null;
  const close = () => { try { localStorage.setItem(KEY, '1'); } catch {} setOpen(false); };
  const s = SLIDES[i];
  const lastSlide = i === SLIDES.length - 1;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div role="dialog" aria-modal="true" aria-labelledby="welcome-h" className="hero-in w-full max-w-md rounded-[20px] border border-rule-strong bg-cream-raised p-6 text-ink shadow-2xl">
        <div className="flex items-start justify-between">
          <span aria-hidden className="grid size-12 place-items-center rounded-[12px] bg-bench text-agar"><s.Icon className="size-6" /></span>
          <button type="button" onClick={close} aria-label="Skip the introduction" className="-mr-2 -mt-2 grid size-11 place-items-center rounded-full text-muted hover:bg-paper"><X className="size-5" /></button>
        </div>
        <p className="mt-4 font-sans text-[0.8125rem] text-muted">Welcome to Bug &amp; Drug · {i + 1} of {SLIDES.length}</p>
        <h2 id="welcome-h" className="mt-1 font-title text-[1.75rem] font-bold leading-tight">{s.title}</h2>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-soft">{s.text}</p>
        {lastSlide && <p className="mt-3 text-[0.9375rem] text-ink-soft">The tabs at the bottom take you to Home, Learn, Look up, Ward and Me. <b>Back</b> is always at the top.</p>}
        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden>{SLIDES.map((_, k) => <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-marker' : 'w-2 bg-rule-strong'}`} />)}</div>
          <div className="flex gap-2">
            {!lastSlide && <button type="button" onClick={close} className="min-h-11 rounded-full px-4 font-semibold text-muted hover:text-ink">Skip</button>}
            <button ref={btn} type="button" onClick={() => (lastSlide ? close() : setI(i + 1))} className="min-h-11 rounded-full bg-marker px-5 font-semibold text-cream">{lastSlide ? 'Start' : 'Next'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
