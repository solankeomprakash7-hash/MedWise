'use client';
/* Entrance motion for inner pages: direct children of the wrapped block settle into place as they enter the screen.
   Short, small distance, no bounce. Skipped entirely for reduced motion. */
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Reveal({ children, className, as: Tag = 'div', stagger = 0.06 }: { children: React.ReactNode; className?: string; as?: 'div' | 'section' | 'header'; stagger?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = Array.from(el.children) as HTMLElement[];
    gsap.from(items, {
      y: 14, autoAlpha: 0, duration: 0.7, ease: 'expo.out', stagger,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      clearProps: 'transform,opacity,visibility',
    });
  }, { scope: ref });
  return <Tag ref={ref as React.RefObject<HTMLDivElement>} className={className}>{children}</Tag>;
}
