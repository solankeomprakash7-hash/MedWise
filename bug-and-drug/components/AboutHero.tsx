'use client';
import dynamic from 'next/dynamic';
import TechText from './reactbits/TechText';
import { withBase } from '@/lib/base';

// three.js is heavy: load the lanyard only in the browser, after the page.
const Lanyard = dynamic(() => import('./reactbits/Lanyard'), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
});

/** About-me name drawn by React Bits TechText (hover or drag the letters). The real h1 sits beside it for screen readers and search. */
export function AboutName() {
  const font = "'Bricolage Grotesque Variable', 'Bricolage Grotesque', sans-serif";
  return (
    <div aria-hidden className="-ml-[5%] grid w-[105%] gap-1">
      <div className="h-[3.6rem] sm:h-[5rem]"><TechText text="Dr Omprakash" fontFamily={font} fontWeight={800} align="left" accentColor="#5b47d6" labels={false} intro="assemble" /></div>
      <div className="h-[3.6rem] sm:h-[5rem]"><TechText text="Solanke" fontFamily={font} fontWeight={800} align="left" color="#5b47d6" accentColor="#a796ff" labels={false} intro="assemble" /></div>
    </div>
  );
}

/** The founder's photo on a swinging ID card (React Bits Lanyard): drag it to swing. */
export function AboutLanyard() {
  return (
    <div className="h-[460px] w-full sm:h-[540px]" role="img" aria-label="Dr Omprakash Solanke in a white coat with a stethoscope, smiling, on a lanyard ID card">
      <Lanyard
        frontImage={withBase('/brand/founder-portrait.webp')}
        backImage={withBase('/brand/founder-card-back.webp')}
        imageFit="cover"
        strapColor="#5b47d6"
        cardColor="#121315"
        finish="glossy"
        size={0.7}
        strapLength={0.45}
      />
    </div>
  );
}
