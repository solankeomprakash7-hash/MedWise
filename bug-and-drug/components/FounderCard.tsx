'use client';
import SpotlightCard from './reactbits/SpotlightCard';
import { withBase } from '@/lib/base';

/** The founder's card: a dark slide under a moving spotlight (move a finger or the mouse over it). */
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
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-2 rounded-b-[14px] bg-gradient-to-t from-black/75 to-transparent p-4 pt-12">
          <span className="rounded-full bg-agar px-3 py-1 font-mono text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink">Founder</span>
          <span className="rounded-full border border-white/40 bg-black/30 px-3 py-1 font-mono text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm">DNB Medicine</span>
        </div>
      </div>
      <p className="mt-5 text-[1.6rem] font-bold leading-tight tracking-[-0.01em]">Dr Omprakash Solanke</p>
      <p className="mt-1 text-[1rem] text-bench-muted">Founder of MedWise · DNB Medicine</p>
      <div aria-hidden className="mt-5 flex h-1 overflow-hidden rounded-full">
        <span className="flex-1 bg-[#b0202e]" /><span className="flex-1 bg-agar" /><span className="flex-1 bg-[#2f7d4f]" /><span className="flex-1 bg-[#2f63b0]" /><span className="flex-1 bg-bench-rule" />
      </div>
    </SpotlightCard>
  );
}
