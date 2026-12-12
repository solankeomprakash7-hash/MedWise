'use client';
/* The eight bedside questions. On large screens the heading stays put while you scroll and
   a measuring rule fills and ticks off each question as it passes the middle of the screen. On phones it is a plain list. */
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Checklist({ steps }: { steps: { q: string; line: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = gsap.utils.toArray<HTMLElement>('[data-step]', root);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      // Text stays fully readable; the measuring rule fills and each step's dot is marked as you read past it.
      gsap.fromTo('[data-fill]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-list]', start: 'top 55%', end: 'bottom 55%', scrub: 0.5 } });
      items.forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 55%', toggleClass: { targets: el, className: 'is-read' } }));
    });
    return () => mm.revert();
  }, { scope: ref });

  return (
    <div ref={ref} className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start lg:pt-2">
        <h2 className="text-[2.1rem] leading-[1.04] sm:text-5xl">Eight questions before every prescription.</h2>
        <p className="mt-5 max-w-md text-lg text-ink-soft">
          Module 0 teaches one routine, and every lesson after it plugs into the same eight steps. What you learn becomes what you write on the chart.
        </p>
      </div>
      <ol data-list className="relative grid gap-0 pl-8">
        <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-rule-strong" />
        <span aria-hidden data-fill className="absolute bottom-2 left-[6px] top-2 hidden w-[3px] origin-top bg-marker lg:block" style={{ transform: 'scaleY(0)' }} />
        {steps.map((s, i) => (
          <li key={s.q} data-step className="relative border-b border-rule py-4 last:border-b-0">
            <span aria-hidden className="step-dot absolute -left-8 top-[1.35rem] size-[15px] rounded-full border border-ink bg-cream-raised transition-colors duration-300" />
            <p className="flex items-baseline gap-3">
              <span className="font-mono text-[0.72rem] text-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[1.35rem] font-semibold leading-tight [font-stretch:90%] sm:text-2xl">{s.q}</span>
            </p>
            <p className="mt-1 pl-[2.1rem] text-ink-soft">{s.line}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
