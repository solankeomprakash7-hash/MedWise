'use client';
/* The section bar on a drug page. It sticks under the site header while you read, so every heading is one tap away.
   - The section you are reading is filled in, and on phones the bar slides to keep it in view.
   - Once the big title has scrolled away, the drug's name appears at the start of the bar so you never lose track of it.
   - A thin line along the bottom shows how far down the page you are. */
import { useEffect, useRef, useState } from 'react';

type Item = { id: string; label: string };
type LenisLike = { scrollTo: (target: Element, opts?: { offset?: number }) => void };

const OFFSET = 131; // fallback: header (60 px) + this bar (about 55 px) + breathing room

export function DrugSectionNav({ name, items }: { name: string; items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const [showName, setShowName] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const clicked = useRef(0);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter((x): x is HTMLElement => !!x);
    const title = document.querySelector('[data-gs="title"]');
    let raf = 0;
    const update = () => {
      raf = 0;
      // The current section is the last one whose top has passed the line just under the bar.
      if (Date.now() - clicked.current > 900) {
        let cur = sections[0]?.id;
        const line = (navRef.current?.getBoundingClientRect().bottom ?? OFFSET) + 24;
        for (const s of sections) if (s.getBoundingClientRect().top <= line) cur = s.id;
        const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        setActive(atEnd ? sections[sections.length - 1]?.id : cur);
      }
      if (title) setShowName(title.getBoundingClientRect().bottom < 60);
      // Headings should land just under the bar, whatever its height (it grows on phones when the name shows).
      if (navRef.current) document.documentElement.style.setProperty('--drug-bar', `${Math.round(navRef.current.getBoundingClientRect().height + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 60) + 12)}px`);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [items]);

  // Keep the active chip visible inside the bar (phones scroll the bar sideways).
  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    const box = bar.current;
    if (!el || !box) return;
    const left = el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2;
    box.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [active]);

  const go = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation(); // keep Lenis's own anchor handler from adding its 80 px offset on top
    clicked.current = Date.now();
    setActive(id);
    const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
    if (lenis) lenis.scrollTo(el); // Lenis already honours the section's scroll-margin-top (8rem)
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (navRef.current?.getBoundingClientRect().bottom ?? OFFSET) - 12, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', `#${id}`);
  };

  const nameLink = (cls: string) => (
    <a
      href="#top"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); clicked.current = 0; window.scrollTo({ top: 0, behavior: 'smooth' }); }}
      aria-hidden={!showName}
      tabIndex={showName ? 0 : -1}
      className={`overflow-hidden whitespace-nowrap font-display font-bold transition-[max-width,max-height,opacity,margin] duration-300 ease-out ${cls}`}
    >
      {name} <span className="font-sans text-[0.8125rem] font-normal text-muted">· back to top ↑</span>
    </a>
  );

  return (
    <nav ref={navRef} aria-label="Sections of this drug page" className="sticky top-[var(--header-h)] z-30 border-b border-rule bg-cream shadow-[0_8px_16px_-14px_rgb(0_0_0/0.4)]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Phones: the name sits on its own line above the chips */}
        {nameLink(`block text-[1rem] sm:hidden ${showName ? 'max-h-7 pt-2 opacity-100' : 'max-h-0 opacity-0'}`)}
        <div className="flex items-center">
          {/* Larger screens: the name sits at the start of the bar */}
          {nameLink(`hidden shrink-0 text-[1.0625rem] sm:block ${showName ? 'mr-4 max-w-[22rem] opacity-100' : 'mr-0 max-w-0 opacity-0'}`)}
          <div ref={bar} className="no-scrollbar flex min-w-0 flex-1 lg:hidden gap-1.5 overflow-x-auto py-2.5 [mask-image:linear-gradient(to_right,transparent,#000_12px,#000_calc(100%-24px),transparent)]">
            {items.map((i) => {
              const on = i.id === active;
              return (
                <a
                  key={i.id}
                  data-id={i.id}
                  href={`#${i.id}`}
                  onClick={(e) => go(e, i.id)}
                  aria-current={on ? 'location' : undefined}
                  className={`label inline-flex min-h-9 shrink-0 items-center rounded-full border px-3 !text-[0.75rem] transition-colors duration-200 first:ml-2 last:mr-5 ${on ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-cream-raised text-ink-soft hover:border-red hover:text-red'}`}
                >
                  {i.label}
                </a>
              );
            })}
          </div>
        </div>
      </div>
      <div aria-hidden ref={progress} className="h-[2px] origin-left bg-red" style={{ transform: 'scaleX(0)' }} />
    </nav>
  );
}
