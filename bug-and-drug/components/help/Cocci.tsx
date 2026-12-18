/**
 * Cocci: the Bug & Drug guide. A round, friendly coccus wearing a lab badge.
 * Drawn in the site palette (crystal-violet body, as a Gram-positive coccus stains; colony ring, marker-blue badge).
 * It bobs and blinks gently; under "reduce motion" it stays still (see .cocci rules in globals.css).
 */
export function Cocci({ size = 64, className, still = false }: { size?: number; className?: string; still?: boolean }) {
  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      aria-hidden
      className={['cocci', still ? 'cocci-still' : '', className].filter(Boolean).join(' ')}
    >
      <g className="cocci-body">
        {/* soft shadow on the bench */}
        <ellipse cx="48" cy="90" rx="24" ry="4" fill="rgb(0 0 0 / 0.22)" className="cocci-shadow" />
        {/* cell wall ring and body */}
        <circle cx="48" cy="46" r="38" fill="#b9791f" />
        <circle cx="48" cy="46" r="34.5" fill="#a796ff" />
        {/* surface speckles, like a colony seen close up */}
        <circle cx="26" cy="32" r="2.2" fill="#f1c576" />
        <circle cx="70" cy="28" r="1.6" fill="#f1c576" />
        <circle cx="74" cy="58" r="2" fill="#c98a2a" />
        <circle cx="22" cy="58" r="1.5" fill="#c98a2a" />
        {/* highlight */}
        <path d="M24 30c4-9 13-15 23-16" stroke="#f6d79c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* eyes */}
        <g className="cocci-eyes">
          <ellipse cx="37" cy="42" rx="4.2" ry="5.2" fill="#121315" />
          <ellipse cx="59" cy="42" rx="4.2" ry="5.2" fill="#121315" />
          <circle cx="38.4" cy="40.2" r="1.5" fill="#fff" />
          <circle cx="60.4" cy="40.2" r="1.5" fill="#fff" />
        </g>
        {/* cheeks and smile */}
        <circle cx="29" cy="52" r="3.6" fill="#d9774a" opacity="0.55" />
        <circle cx="67" cy="52" r="3.6" fill="#d9774a" opacity="0.55" />
        <path d="M41 53c2.4 3.4 11.6 3.4 14 0" stroke="#121315" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        {/* lab badge clipped to the cell wall */}
        <g transform="rotate(-8 66 72)">
          <rect x="55" y="64" width="23" height="15" rx="2.5" fill="#f7f3ea" stroke="#2347c5" strokeWidth="1.6" />
          <rect x="55" y="64" width="23" height="4.5" rx="2" fill="#2347c5" />
          <rect x="58.5" y="71.5" width="12" height="1.8" rx="0.9" fill="#2347c5" opacity="0.7" />
          <rect x="58.5" y="75" width="8" height="1.6" rx="0.8" fill="#2347c5" opacity="0.45" />
          <rect x="64.5" y="60.5" width="4" height="5" rx="1" fill="#8a8f99" />
        </g>
      </g>
    </svg>
  );
}
