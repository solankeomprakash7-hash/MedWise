'use client';
/* The India band: the fevers and resistance names an Indian ward lives with, drifting with your scroll speed.
   Reduced motion gets the same words as a still line. */
import { useEffect, useState } from 'react';
import { ScrollVelocity } from '@/components/reactbits/ScrollVelocity';

export function IndiaMarquee({ rows }: { rows: string[][] }) {
  const [still, setStill] = useState(false);
  useEffect(() => setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  const line = (r: string[]) => r.join('  ·  ');
  if (still)
    return (
      <div className="grid gap-2 px-5 text-center">
        {rows.map((r) => <p key={r[0]} className="text-2xl font-semibold [font-stretch:80%]">{line(r)}</p>)}
      </div>
    );
  return (
    <div aria-label={rows.flat().join(', ')} role="img">
      <ScrollVelocity
        texts={rows.map((r) => line(r) + '  ·  ')}
        velocity={38}
        numCopies={4}
        fadeEdges
        gap={0}
        fontSize="clamp(2rem, 6.5vw, 5rem)"
        fontWeight={700}
        className="[font-stretch:78%] tracking-[-0.02em]"
      />
    </div>
  );
}
