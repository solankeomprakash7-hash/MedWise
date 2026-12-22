'use client';
/* Laptop and tablet side menu for long pages (drug and TB pages): the React Bits LineSidebar, driven by a scroll-spy
   so the section you are reading is lit. Phones keep the chip bar (DrugSectionNav). */
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import LineSidebar from './reactbits/LineSidebar';

type Item = { id: string; label: string };
type LenisLike = { scrollTo: (target: Element) => void };

export function SectionRail({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  const clicked = useRef(0);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id));
    let raf = 0;
    const update = () => {
      raf = 0;
      if (Date.now() - clicked.current < 1200) return; // keep the tapped item lit while the page scrolls to it
      const line = window.innerHeight * 0.3;
      let cur = 0;
      els.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= line) cur = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = els.length - 1;
      setActive(cur);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); if (raf) cancelAnimationFrame(raf); };
  }, [items]);

  const go = (i: number, e: MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(items[i].id);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
    if (lenis) lenis.scrollTo(el);
    else el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', `#${items[i].id}`);
    clicked.current = Date.now();
    setActive(i);
  };

  return (
    <LineSidebar
      items={items.map((i) => ({ label: i.label, href: `#${i.id}` }))}
      activeIndex={active}
      onItemClick={go}
      label="Sections of this page"
      accentColor="#5b47d6"
      textColor="var(--color-ink-soft)"
      markerColor="var(--color-rule-strong)"
      markerLength={28}
      maxShift={12}
      itemGap={10}
      fontSize={0.9375}
      proximityRadius={70}
    />
  );
}
