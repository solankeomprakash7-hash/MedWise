'use client';
import type { ReactNode } from 'react';
import SpotlightCard from './reactbits/SpotlightCard';

/** The dark card beside a drug's name: a crystal-violet spotlight follows the finger or mouse. */
export function Glow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <SpotlightCard
      theme="dark"
      spotlightColor="rgba(167, 150, 255, 0.26)"
      spotlightSize={300}
      intensity={0.2}
      borderGlow={0.7}
      grain={0.04}
      ambient
      className={`w-full !rounded-[18px] !bg-bench-raised p-5 text-bench-ink sm:p-6 ${className}`}
    >
      {children}
    </SpotlightCard>
  );
}
