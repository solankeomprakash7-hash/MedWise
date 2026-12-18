'use client';
import { useEffect, useState } from 'react';
import RotatingText from '../reactbits/RotatingText';
import Antigravity from '../reactbits/Antigravity';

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

/** A field of fine dots behind the hero, drawn into a slowly turning ring that follows the pointer or finger. */
export function HeroField() {
  const [count, setCount] = useState(0);
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setPhone(window.innerWidth < 640);
    setCount(window.innerWidth < 640 ? 320 : 850);
  }, []);
  if (!count) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
      <Antigravity
        count={count}
        colors={['#a796ff', '#d9d0ff', '#ef6b74']}
        colorMode="conic"
        particleShape="sphere"
        particleSize={phone ? 0.2 : 0.26}
        particleVariance={0.4}
        pulseSpeed={1}
        lerpSpeed={0.03}
        magnetRadius={10}
        ringRadius={8}
        waveSpeed={0.25}
        waveAmplitude={0.5}
        autoAnimate
        interactive
        clickBurst={false}
        intro
        maxDevicePixelRatio={1.75}
      />
    </div>
  );
}
