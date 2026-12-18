'use client';
import SpotlightCard from './reactbits/SpotlightCard';
import { withBase } from '@/lib/base';

/** The founder's photo on a dark slide under a moving spotlight (move a finger or the mouse over it). Name and tags live beside it, on the page. */
export function FounderCard() {
  return (
    <SpotlightCard
      theme="dark"
      spotlightColor="rgba(167, 150, 255, 0.28)"
      spotlightSize={320}
      intensity={0.22}
      borderGlow={0.7}
      grain={0.04}
      ambient
      className="mx-auto w-full max-w-[420px] !rounded-[22px] !bg-bench p-5 text-bench-ink sm:p-6"
    >
      <div className="relative">
        <img
          src={withBase('/brand/founder-portrait.webp')}
          alt="Dr Omprakash Solanke in a white coat with a stethoscope, smiling"
          width={800}
          height={800}
          className="aspect-square w-full rounded-[14px] object-cover"
        />
      </div>
      <div aria-hidden className="mt-4 flex h-1 overflow-hidden rounded-full">
        <span className="flex-1 bg-[#b0202e]" /><span className="flex-1 bg-agar" /><span className="flex-1 bg-[#2f7d4f]" /><span className="flex-1 bg-[#2f63b0]" /><span className="flex-1 bg-bench-rule" />
      </div>
    </SpotlightCard>
  );
}
