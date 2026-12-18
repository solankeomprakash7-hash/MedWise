'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { X } from 'lucide-react';
import { Cocci } from './Cocci';

const KEY = 'bd-tour-seen';
const NOW = 'bd-tour-now'; // set by "Take the tour" just before going home
export const TOUR_EVENT = 'bd:tour';

type Step = { target?: string; title: string; body: string };

/* Steps point at elements carrying data-tour="…". A step whose target is missing or hidden is skipped,
   so the tour still makes sense when it starts on a page other than home. */
const STEPS: Step[] = [
  { title: 'Hi, I’m Cocci', body: 'I live on the agar plate. Give me a minute and I’ll show you the four things that matter here.' },
  { target: 'tabs', title: 'Four places to go', body: 'Home, Learn for lessons, Practice for cases and quizzes, and Reference for the Spectrum Matrix.' },
  { target: 'matrix', title: 'Start with the matrix', body: '96 antibiotics against 71 organisms. Tap any square for the rating, the reason and the source. No sign-in needed.' },
  { target: 'plate', title: 'Try the plate', body: 'Pick an organism, drop up to three discs, and watch the zones grow. Two discs covering the same bug pulse red: that’s a redundant pair.' },
  { target: 'install', title: 'Keep it on your phone', body: 'Install Bug & Drug like an app. It opens full screen and keeps pages you have seen for when the ward Wi-Fi drops.' },
  { target: 'help', title: 'Lost? Tap the question mark', body: 'It opens the two-minute guide. You can replay this tour from there any time.' },
];

function visibleTarget(name: string): HTMLElement | null {
  const els = document.querySelectorAll<HTMLElement>(`[data-tour="${name}"],[data-tour="${name}-phone"]`);
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden') return el;
  }
  return null;
}

/** First visit: Cocci walks a new visitor through the site in a few short steps. Skippable; replayable from the guide. */
export function Tour() {
  const path = usePathname();
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const start = useCallback(() => {
    const list = STEPS.filter((s) => !s.target || visibleTarget(s.target));
    setI(0);
    setSteps(list);
  }, []);

  // First visit (or ?tour=1 / a replay event): start once the page has settled.
  useEffect(() => {
    // Not on pages people reach from an Instagram link to do one thing (the waitlist, the link list).
    if (path === '/waitlist' || path === '/links' || /(waitlist|links)\.html$/.test(window.location.pathname)) return;
    if (path === '/guide' || path === '/about' || path.startsWith('/admin') || path.startsWith('/account')) return;
    let forced = new URLSearchParams(window.location.search).get('tour') === '1';
    try { if (sessionStorage.getItem(NOW) === '1') { forced = true; sessionStorage.removeItem(NOW); } } catch { /* ignore */ }
    let seen = true;
    try { seen = localStorage.getItem(KEY) === '1'; } catch { /* private mode: don't nag */ }
    if (!forced && seen) return;
    const t = setTimeout(start, forced ? 600 : 2000);
    return () => clearTimeout(t);
  }, [path, start]);

  useEffect(() => {
    const on = () => start();
    window.addEventListener(TOUR_EVENT, on);
    return () => window.removeEventListener(TOUR_EVENT, on);
  }, [start]);

  const close = useCallback(() => {
    setSteps(null);
    setRect(null);
    try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    // Drop ?tour=1 from the address bar without a navigation (also safe in the static preview).
    const url = new URL(window.location.href);
    if (url.searchParams.has('tour')) { url.searchParams.delete('tour'); history.replaceState(history.state, '', url); }
  }, []);

  const step = steps?.[i];

  // Bring the target into view, then follow it (sticky headers, smooth scroll, resizes) every frame.
  useLayoutEffect(() => {
    if (!step) return;
    const el = step.target ? visibleTarget(step.target) : null;
    if (el) {
      const r = el.getBoundingClientRect();
      const offscreen = r.top < 72 || r.bottom > window.innerHeight - 160;
      const fixed = getComputedStyle(el).position === 'fixed' || el.closest('header');
      if (offscreen && !fixed) {
        const y = window.scrollY + r.top - Math.max(88, (window.innerHeight - r.height) / 3);
        const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
        if (lenis) lenis.scrollTo(Math.max(0, y), { duration: 0.8 });
        else window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }
    let raf = 0;
    const tick = () => {
      setRect(el ? el.getBoundingClientRect() : null);
      raf = requestAnimationFrame(tick);
    };
    tick();
    nextRef.current?.focus({ preventScroll: true });
    return () => cancelAnimationFrame(raf);
  }, [step]);

  useEffect(() => {
    if (!steps) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setI((n) => Math.min(n + 1, steps.length - 1));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(n - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [steps, close]);

  if (!steps || !step) return null;
  const last = i === steps.length - 1;
  const pad = 8;
  // Card sits on the side of the screen away from the highlighted element.
  const cardAtTop = rect ? rect.top + rect.height / 2 > window.innerHeight / 2 : false;

  return createPortal(
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {/* Dim layer. With a target, the hole is a ring of shadow around it; without one, a plain scrim. */}
      {rect ? (
        <div
          aria-hidden
          className="tour-hole pointer-events-none fixed rounded-[12px] ring-2 ring-agar"
          style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
        />
      ) : (
        <div aria-hidden className="fixed inset-0 bg-[rgb(10_11_12/0.62)] fade-rise" />
      )}
      <div className="fixed inset-0" aria-hidden />

      <div
        ref={cardRef}
        key={i}
        className={[
          'tour-card fixed inset-x-3 mx-auto max-w-[25rem] rounded-[12px] border border-bench-rule bg-bench p-5 text-bench-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)]',
          !rect ? 'top-1/2 -translate-y-1/2' : cardAtTop ? 'top-[calc(4.5rem+env(safe-area-inset-top))]' : 'bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-8',
        ].join(' ')}
      >
        <button type="button" onClick={close} aria-label="Skip the tour" className="absolute right-1 top-1 inline-flex size-11 items-center justify-center text-bench-muted hover:text-bench-ink"><X className="size-5" /></button>
        <div className="flex items-start gap-4 pr-8">
          <Cocci size={i === 0 ? 72 : 56} className="shrink-0 -mt-1" />
          <div>
            <p className="label text-agar">Step {i + 1} of {steps.length}</p>
            <h2 id="tour-title" className="mt-1 text-[1.25rem] leading-tight">{step.title}</h2>
          </div>
        </div>
        <p className="mt-3 text-[1rem] leading-relaxed text-bench-muted">{step.body}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden>
            {steps.map((_, n) => (
              <span key={n} className={['h-1.5 rounded-full transition-all duration-300', n === i ? 'w-5 bg-agar' : 'w-1.5 bg-bench-rule'].join(' ')} />
            ))}
          </div>
          <div className="flex gap-2">
            {i > 0 && (
              <button type="button" onClick={() => setI(i - 1)} className="inline-flex min-h-11 items-center rounded-[8px] px-4 font-medium text-bench-muted hover:text-bench-ink active:scale-[0.97] transition-transform">Back</button>
            )}
            <button
              ref={nextRef}
              type="button"
              onClick={() => (last ? close() : setI(i + 1))}
              className="inline-flex min-h-11 items-center rounded-[8px] bg-agar px-5 font-semibold text-ink active:scale-[0.97] transition-transform"
            >
              {last ? 'Got it' : i === 0 ? 'Show me' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** A link that replays the tour on the home page (a plain link, so it also works in the static preview). */
export function ReplayTour({ className }: { className?: string }) {
  const path = usePathname();
  return (
    <Link
      href="/"
      className={className}
      // The flag is set on pointer/key down, before any click handler can navigate away.
      onPointerDown={() => { if (path !== '/') try { sessionStorage.setItem(NOW, '1'); } catch { /* ignore */ } }}
      onKeyDown={(e) => { if (e.key === 'Enter' && path !== '/') try { sessionStorage.setItem(NOW, '1'); } catch { /* ignore */ } }}
      onClick={(e) => { if (path === '/') { e.preventDefault(); window.dispatchEvent(new Event(TOUR_EVENT)); } }}
    >
      <Cocci size={36} still className="-my-1" /> Take the tour with Cocci
    </Link>
  );
}
