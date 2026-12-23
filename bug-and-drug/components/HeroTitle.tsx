/** The home-page question as real text: readable from the first frame, each line rising in gently. */
export function HeroTitle({ lines, text }: { lines: string[]; text: string }) {
  return (
    <h1 aria-label={text} className="font-title text-[2.75rem] font-extrabold leading-[1.02] sm:text-[4.25rem] lg:text-[4.6rem]">
      {lines.map((l, i) => (
        <span key={l} aria-hidden className="hero-in block" style={{ ['--d' as string]: `${120 + i * 140}ms`, color: i === 1 ? '#a796ff' : '#ece8de' }}>{l}</span>
      ))}
    </h1>
  );
}
