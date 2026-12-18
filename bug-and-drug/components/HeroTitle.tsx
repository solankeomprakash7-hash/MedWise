'use client';
import ParticleText from './reactbits/ParticleText';

/** The home-page question, drawn in particles that gather into words (tap a line to scatter it).
    The real words stay in a visually hidden <h1> for screen readers and search. */
export function HeroTitle({ lines, text }: { lines: string[]; text: string }) {
  // Square dots sit edge to edge and barely drift once settled, so the words read as solid letters.
  return (
    <>
      <h1 className="sr-only">{text}</h1>
      <div aria-hidden className="relative -ml-1">
        {/* A soft dark halo so the moving bacilli behind never cut through the words. */}
        <div className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-[2.5rem] bg-bench/85 blur-2xl" />
        {lines.map((l, i) => (
          <div key={l} className="relative h-[4.1rem] sm:h-[5.8rem] lg:h-[6.4rem]">
            <ParticleText
              text={l}
              align="left"
              fontFamily="'Archivo Variable', Archivo, sans-serif"
              fontWeight={800}
              fontSize={104}
              color={i === 1 ? '#a796ff' : '#ece8de'}
              highlightColor={i === 1 ? '#d9d0ff' : '#a796ff'}
              shape="square"
              particleSize={2.3}
              density={2}
              intro="gather"
              gatherDuration={1500}
              stagger={360}
              scatter={160}
              pointerRepel={34}
              repelRadius={90}
              idleDrift={0.12}
              glow={false}
              style={{ minHeight: 0 }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
