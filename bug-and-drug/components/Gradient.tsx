'use client';
import type { ReactNode } from 'react';
import GradientText from './reactbits/GradientText';

/** A few words in a slowly moving colour gradient. "bench" for dark sections, "paper" for light ones. */
const COLORS = {
  bench: ['#e2a23a', '#f6d28b', '#ef6b74', '#e2a23a'],
  paper: ['#b0202e', '#c48716', '#8a1622', '#b0202e'],
};

export function Gradient({ children, on = 'paper' }: { children: ReactNode; on?: keyof typeof COLORS }) {
  return (
    <GradientText colors={COLORS[on]} animationSpeed={7} variant="flow" direction="horizontal" yoyo glow={on === 'bench' ? 0.35 : 0} className="!inline !align-baseline">
      {children}
    </GradientText>
  );
}
