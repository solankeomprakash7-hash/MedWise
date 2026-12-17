'use client';
import dynamic from 'next/dynamic';
import { withBase } from '@/lib/base';

// three.js only runs in the browser, so the card loads after the page text.
const Lanyard = dynamic(() => import('./reactbits/Lanyard'), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
});

export function FounderLanyard() {
  return (
    <div
      className="relative h-[440px] w-full select-none sm:h-[600px]"
      role="img"
      aria-label="Founder ID card for Dr Omprakash Solanke, hanging on a MedWise lanyard. Drag it to swing, tap to flip."
    >
      <Lanyard
        frontImage={withBase('/brand/lanyard-front.webp')}
        backImage={withBase('/brand/lanyard-back.webp')}
        strapImage={withBase('/brand/lanyard-strap.webp')}
        imageFit="cover"
        cardColor="#f3f1ec"
        orientation="portrait"
        finish="glossy"
        cornerRadius={0.3}
        size={0.6}
        anchor="center"
        strapLength={0.5}
        strapColor="#16181b"
        strapWidth={0.65}
        metal="silver"
        gravity={1}
        damping={0.5}
        elasticity={0.5}
        breeze={0.5}
        interactive
        intro
      />
    </div>
  );
}
