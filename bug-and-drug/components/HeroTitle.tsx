'use client';
import { useEffect, useState } from 'react';
import ParticleText from './reactbits/ParticleText';

/** The home-page question, drawn in particles that gather into words (tap a line to scatter it).
    The real words stay in a visually hidden <h1> for screen readers and search. */
export function HeroTitle({ lines, text }: { lines: string[]; text: string }) {
  // Smaller screens sample the letters more finely so the words stay sharp.
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(window.innerWidth < 640), []);
  return (
    <>
      <h1 className="sr-only">{text}</h1>
      <div aria-hidden className="-ml-1">
        {lines.map((l, i) => (
          <div key={l} className="h-[4.1rem] sm:h-[5.8rem] lg:h-[6.4rem]">
            <ParticleText
              text={l}
              align="left"
              fontFamily="'Archivo Variable', Archivo, sans-serif"
              fontWeight={800}
              fontSize={104}
              color={i === 1 ? '#e2a23a' : '#ece8de'}
              highlightColor={i === 1 ? '#f6d28b' : '#e2a23a'}
              particleSize={fine ? 1.35 : 1.5}
              density={fine ? 2 : 3}
              intro="gather"
              gatherDuration={1500}
              stagger={360}
              scatter={160}
              pointerRepel={34}
              repelRadius={90}
              idleDrift={0.45}
              glow
              style={{ minHeight: 0 }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
