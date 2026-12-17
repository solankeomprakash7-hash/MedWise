'use client';
import TechText from './reactbits/TechText';

/** The home-page question, drawn by TechText: each line measured like a lab specimen. The real
    words stay in a visually hidden <h1> for screen readers and search. */
export function HeroTitle({ lines, text }: { lines: string[]; text: string }) {
  return (
    <>
      <h1 className="sr-only">{text}</h1>
      <div aria-hidden className="-ml-[5.3%] w-[105.3%]">
        {lines.map((l, i) => (
          <div key={l} className="h-[4.4rem] sm:h-[6.2rem] lg:h-[7rem]">
            <TechText
              text={l}
              fontFamily="'Archivo Variable', Archivo, sans-serif"
              fontWeight={800}
              fontSize={112}
              letterSpacing={-0.035}
              color="#ece8de"
              accentColor="#e2a23a"
              align="left"
              reveal="letter"
              specks={10}
              labels={i === 0}
              selection={false}
              draggable
              sweep
              intro="assemble"
              introDuration={1.4}
              style={{ color: '#ece8de' }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
