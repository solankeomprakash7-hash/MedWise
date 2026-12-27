'use client';
import ParticleText from './reactbits/ParticleText';

/** The home-page question, drawn in particles that gather into words (tap a line to scatter it).
    The real words stay in visually hidden text for screen readers; the page's one <h1> is the line above. */
export function HeroTitle({ lines, text }: { lines: string[]; text: string }) {
  // The dots gather into the words; once they settle, smooth lettering fades in over them.
  return (
    <>
      <p className="sr-only">{text}</p>
      <div aria-hidden className="relative -ml-1">
        {/* A soft dark halo so the moving bacilli behind never cut through the words. */}
        <div className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-[2.5rem] bg-bench/85 blur-2xl" />
        {lines.map((l, i) => (
          <div key={l} className="relative h-[4.5rem] sm:h-[6.6rem] lg:h-[6.9rem]">
            <ParticleText
              text={l}
              align="left"
              fontFamily="'Bricolage Grotesque Variable', 'Bricolage Grotesque', sans-serif"
              fontWeight={800}
              fontSize={128}
              color={i === 1 ? '#a796ff' : '#ece8de'}
              highlightColor={i === 1 ? '#d9d0ff' : '#a796ff'}
              particleSize={2}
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
