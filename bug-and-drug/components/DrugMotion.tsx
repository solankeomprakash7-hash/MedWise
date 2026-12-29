'use client';
/* Motion for a drug page, built with GSAP + ScrollTrigger.
   Each part animates once, as it scrolls into view, and then stays still, so nothing moves while you read a dose.
   - Hero: the drug name rises letter by letter out of a mask; badges, summary and buttons follow in a short stagger.
   - Section labels wipe in from the left.
   - Dose blocks slide and wipe in one after another, then a marker-pen highlight sweeps across each dose.
   - Combination cards settle from a slight tilt; their Synergy / Used together / Avoid tag pops.
   - Intrinsic resistance: the block wipes in, then each organism is stamped in.
   - Coverage: the count runs up, the breadth bar fills, and the organism chips ripple in group by group.
   Reduced motion: no movement; parts fade in quickly and highlights are shown at once. */
import { useRef, type ReactNode, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const OUT = 'power3.out';
// Play once and stay. (Not `once: true`: that kills the trigger, which crashed ScrollTrigger when a new drug page opened still scrolled down.)
const once = (trigger: Element, start = 'top 85%') => ({ trigger, start, toggleActions: 'play none none none' });

export function DrugMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = ref.current;
    if (!root) return;
    const q = <T extends Element = HTMLElement>(sel: string, scope: Element = root) => gsap.utils.toArray<T>(sel, scope);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      /* Hero */
      const tl = gsap.timeline({ defaults: { ease: OUT } });
      const h1 = root.querySelector('[data-gs="title"]');
      if (h1) {
        gsap.set(h1, { autoAlpha: 1 });
        const split = SplitText.create(h1.querySelectorAll('span').length ? h1.querySelectorAll('span') : h1, { type: 'chars', mask: 'chars' });
        tl.fromTo(split.chars, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.025 }, 0.1);
      }
      tl.fromTo(q('[data-gs="kicker"]'), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.5 }, 0)
        .fromTo(q('[data-gs="badges"] > *'), { autoAlpha: 0, y: 8, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.05, ease: 'back.out(2)' }, 0.35)
        .fromTo(q('[data-gs="lead"]'), { y: 14 }, { y: 0, duration: 0.6 }, 0) // never hidden: it is the largest text, so the page counts as loaded sooner
        .fromTo(q('[data-gs="actions"] > *'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.07 }, 0.6)
        .fromTo(q('[data-gs="aside"]'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.5);

      /* Section labels */
      q('[data-gs-section] > h2').forEach((h) => {
        gsap.fromTo(h, { clipPath: 'inset(0 100% 0 0)', x: -10 }, { clipPath: 'inset(0 0% 0 0)', x: 0, duration: 0.6, ease: OUT, scrollTrigger: once(h, 'top 90%') });
      });

      /* Dose blocks: slide + wipe, then the highlighter sweeps across the numbers */
      q('[data-gs="doses"]').forEach((list) => {
        const items = q('[data-gs-item]', list);
        const t = gsap.timeline({ scrollTrigger: once(list) });
        t.fromTo(items, { autoAlpha: 0, x: -28, clipPath: 'inset(0 100% 0 0 round 10px)' }, { autoAlpha: 1, x: 0, clipPath: 'inset(0 0% 0 0 round 10px)', duration: 0.65, stagger: 0.08, ease: OUT });
        t.fromTo(q('.dose-hl', list), { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: 0.45, stagger: 0.05, ease: 'power2.inOut' }, 0.35);
      });

      /* Combination cards */
      q('[data-gs="combos"]').forEach((list) => {
        const cards = q('[data-gs-item]', list);
        const t = gsap.timeline({ scrollTrigger: once(list) });
        t.fromTo(cards, { autoAlpha: 0, y: 36, rotate: (i) => (i % 2 ? 2.5 : -2.5) }, { autoAlpha: 1, y: 0, rotate: 0, duration: 0.7, stagger: 0.09, ease: OUT });
        t.fromTo(q('[data-gs="tag"]', list), { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, stagger: 0.09, ease: 'back.out(2.5)' }, 0.25);
        t.fromTo(q('[data-gs="sym"]', list), { rotate: -90, autoAlpha: 0 }, { rotate: 0, autoAlpha: 1, duration: 0.45, stagger: 0.09, ease: OUT }, 0.3);
      });

      /* Intrinsic resistance: wipe the block, then stamp each organism */
      q('[data-gs="intrinsic"] > [data-gs-item]').forEach((block) => {
        const t = gsap.timeline({ scrollTrigger: once(block, 'top 88%') });
        t.fromTo(block, { autoAlpha: 0, clipPath: 'inset(0 100% 0 0 round 10px)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0 round 10px)', duration: 0.55, ease: OUT });
        t.fromTo(q('[data-gs="stamp"]', block), { autoAlpha: 0, scale: 1.35, rotate: () => gsap.utils.random(-8, 8) }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.35, stagger: 0.04, ease: 'back.out(1.8)' }, 0.2);
        t.fromTo(q('[data-gs="why"]', block), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: OUT }, 0.35);
      });

      /* Coverage: count, bar, chips */
      q('[data-gs="count"]').forEach((el) => {
        const end = Number(el.dataset.value ?? el.textContent);
        const o = { v: 0 };
        gsap.to(o, { v: end, duration: 1.1, ease: 'power2.out', scrollTrigger: once(el), onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
      });
      q('[data-gs="bar"]').forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power2.out', scrollTrigger: once(el) });
      });
      q('[data-gs="chips"]').forEach((row) => {
        gsap.fromTo(q('a', row), { autoAlpha: 0, y: 12, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.025, ease: OUT, scrollTrigger: once(row, 'top 92%') });
      });

      /* Everything else marked for a simple rise */
      q('[data-gs="rise"]').forEach((el) => {
        gsap.fromTo(el, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: OUT, scrollTrigger: once(el, 'top 90%') });
      });
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(q('.dose-hl'), { backgroundSize: '100% 100%' });
      q('[data-gs-item], [data-gs="rise"]').forEach((el) => {
        gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, scrollTrigger: once(el, 'top 95%') });
      });
    });

    return () => mm.revert();
  }, { scope: ref });

  /* MagicBento-style glow: cards near the pointer light their edge and a soft spotlight where the finger or mouse is. */
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      if (!last) return;
      const { clientX: x, clientY: y } = last;
      root.querySelectorAll<HTMLElement>('.bento').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const dx = Math.max(r.left - x, 0, x - r.right);
        const dy = Math.max(r.top - y, 0, y - r.bottom);
        const glow = Math.max(0, 1 - Math.hypot(dx, dy) / 260);
        el.style.setProperty('--mx', `${x - r.left}px`);
        el.style.setProperty('--my', `${y - r.top}px`);
        el.style.setProperty('--glow', glow.toFixed(3));
      });
    };
    const move = (e: PointerEvent) => { last = e; if (!frame) frame = requestAnimationFrame(paint); };
    const leave = () => root.querySelectorAll<HTMLElement>('.bento').forEach((el) => el.style.setProperty('--glow', '0'));
    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', leave);
    return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame); };
  }, []);

  return <div ref={ref} className="gs-page">{children}</div>;
}

/** Wraps the numbers in a dose ('2 g IV every 12 h') in spans the highlighter sweeps across. */
export function DoseText({ text }: { text: string }) {
  const parts = text.split(/(\d[\d.,]*(?:\s?[–-]\s?\d[\d.,]*)?\s?(?:million units|units|mg\/kg|mg|g|mcg|h|hours|days|weeks|doses?|min)?\b)/g);
  return <>{parts.map((p, i) => (i % 2 ? <span key={i} className="dose-hl">{p}</span> : p))}</>;
}
