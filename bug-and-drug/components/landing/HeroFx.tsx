'use client';
import { useEffect, useState } from 'react';
import RotatingText from '../reactbits/RotatingText';
import SwarmCursor from '../reactbits/SwarmCursor';

/** "Made for …": who Bug & Drug is for, one reader at a time. */
export function MadeFor() {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.8125rem] uppercase tracking-[0.06em] text-bench-muted sm:text-[0.875rem]">
      <span>Made for</span>
      <RotatingText
        texts={['MBBS students', 'medicos', 'interns', 'PG residents', 'practising doctors', 'anyone learning antibiotics']}
        effect="slide"
        highlight
        highlightColor="#a796ff"
        rotationInterval={2400}
        staggerDuration={0.018}
        staggerFrom="first"
        transition={{ type: 'spring', damping: 26, stiffness: 380 }}
        mainClassName="!text-ink font-semibold"
        aria-label="Made for MBBS students, medicos, interns, PG residents, practising doctors and anyone who wants to learn antibiotics"
      />
    </p>
  );
}

/** A swarm of bacteria-like specks behind the hero that drifts after the pointer or finger. */
export function HeroSwarm() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setCount(window.innerWidth < 640 ? 240 : 520);
  }, []);
  if (!count) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 opacity-70">
      <SwarmCursor
        count={count}
        size={2.2}
        shape="streak"
        color="#a796ff"
        accentColor="#ef6b74"
        spread={110}
        speed={0.85}
        swirl={0.7}
        tail={0.5}
        trail={0.55}
        wander={0.6}
        depth={0.6}
        idle="roam"
        clickEffect="none"
        intro
      />
    </div>
  );
}
