'use client';
/* React Bits LineSidebar (MIT), ported to TypeScript. MedWise changes: items are links (href), and the active
   item can be controlled from outside (activeIndex) so a scroll-spy can drive it. */
import { useCallback, useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import './LineSidebar.css';

const FALLOFF = { linear: (p: number) => p, smooth: (p: number) => p * p * (3 - 2 * p), sharp: (p: number) => p * p * p };
export type LineItem = { label: string; href: string };
type Props = {
  items: LineItem[]; activeIndex?: number | null; onItemClick?: (index: number, e: MouseEvent<HTMLAnchorElement>) => void;
  accentColor?: string; textColor?: string; markerColor?: string; showIndex?: boolean; showMarker?: boolean;
  proximityRadius?: number; maxShift?: number; falloff?: keyof typeof FALLOFF; markerLength?: number; markerGap?: number;
  tickScale?: number; scaleTick?: boolean; itemGap?: number; fontSize?: number; smoothing?: number; className?: string; label?: string;
};

export default function LineSidebar({
  items, activeIndex = null, onItemClick, accentColor = '#A855F7', textColor = '#c4c4c4', markerColor = '#6c6c6c',
  showIndex = true, showMarker = true, proximityRadius = 100, maxShift = 30, falloff = 'smooth', markerLength = 60, markerGap = 0,
  tickScale = 0.5, scaleTick = true, itemGap = 20, fontSize = 1.1, smoothing = 100, className = '', label = 'Sections',
}: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const targets = useRef<number[]>([]);
  const current = useRef<number[]>([]);
  const raf = useRef<number | null>(null);
  const last = useRef(0);
  const active = useRef(activeIndex);
  const smooth = useRef(smoothing);
  active.current = activeIndex;
  smooth.current = smoothing;

  // One rAF loop eases every item's --effect toward its target (frame-rate independent).
  const frame = useCallback((now: number) => {
    const dt = Math.min((now - last.current) / 1000, 0.05);
    last.current = now;
    const k = 1 - Math.exp(-dt / (Math.max(smooth.current, 1) / 1000));
    let moving = false;
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      const target = Math.max(targets.current[i] || 0, active.current === i ? 1 : 0);
      const cur = current.current[i] || 0;
      const next = cur + (target - cur) * k;
      const value = Math.abs(target - next) < 0.0015 ? target : next;
      current.current[i] = value;
      el.style.setProperty('--effect', value.toFixed(4));
      if (value !== target) moving = true;
    });
    raf.current = moving ? requestAnimationFrame(frame) : null;
  }, []);
  const start = useCallback(() => {
    if (raf.current != null) cancelAnimationFrame(raf.current);
    last.current = performance.now();
    raf.current = requestAnimationFrame(frame);
  }, [frame]);

  const onMove = useCallback((e: React.PointerEvent) => {
    const list = listRef.current;
    if (!list) return;
    const y = e.clientY - list.getBoundingClientRect().top;
    const ease = FALLOFF[falloff] ?? FALLOFF.linear;
    itemRefs.current.forEach((el, i) => {
      if (el) targets.current[i] = ease(Math.max(0, 1 - Math.abs(y - (el.offsetTop + el.offsetHeight / 2)) / proximityRadius));
    });
    start();
  }, [falloff, proximityRadius, start]);
  const onLeave = useCallback(() => { targets.current = targets.current.map(() => 0); start(); }, [start]);

  useEffect(() => { start(); }, [activeIndex, start]);
  useEffect(() => () => { if (raf.current != null) cancelAnimationFrame(raf.current); }, []);

  const style = {
    '--accent-color': accentColor, '--text-color': textColor, '--marker-color': markerColor, '--marker-length': `${markerLength}px`,
    '--marker-gap': `${markerGap}px`, '--tick-scale': tickScale, '--max-shift': `${maxShift}px`, '--item-gap': `${itemGap}px`,
    '--font-size': `${fontSize}rem`, '--smoothing': `${smoothing}ms`,
  } as CSSProperties;

  return (
    <nav aria-label={label} style={style}
      className={`line-sidebar${showMarker ? ' line-sidebar--markers' : ''}${scaleTick ? ' line-sidebar--scale-tick' : ''}${className ? ` ${className}` : ''}`}>
      <ul ref={listRef} className="line-sidebar__list" onPointerMove={onMove} onPointerLeave={onLeave}>
        {items.map((it, i) => (
          <li key={it.href} ref={(el) => { itemRefs.current[i] = el; }} className="line-sidebar__item" aria-current={activeIndex === i ? 'true' : undefined}>
            {showMarker && <span className="line-sidebar__marker" aria-hidden="true" />}
            <a href={it.href} className="line-sidebar__link" onClick={(e) => onItemClick?.(i, e)}>
              <span className="line-sidebar__label">
                {showIndex && <span className="line-sidebar__index">{String(i + 1).padStart(2, '0')}</span>}
                <span className="line-sidebar__text">{it.label}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
