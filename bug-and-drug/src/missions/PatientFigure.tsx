import { motion } from 'framer-motion';

/** An original, minimal patient-on-trolley figure with a drip. The drip glows with the regimen. */
export function PatientFigure({ drip = [], state = 'ill' }: { drip?: string[]; state?: 'ill' | 'better' | 'worse' }) {
  const skin = state === 'better' ? '#f2c9a5' : state === 'worse' ? '#d9b49a' : '#e8bf9c';
  return (
    <svg viewBox="0 0 220 130" className="w-full" aria-hidden>
      {/* drip stand */}
      <path d="M190 20 V112 M178 112 h24" stroke="var(--ink-soft)" strokeWidth={2} strokeLinecap="round" fill="none" />
      <rect x={178} y={20} width={24} height={34} rx={6} fill="rgba(255,255,255,0.55)" stroke="var(--ink-soft)" strokeWidth={1.2} />
      {drip.slice(0, 3).map((c, i) => (
        <motion.rect key={c + i} x={181 + i * 6.5} y={26} width={5} height={25} rx={2} fill={c} initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 0.9 }} style={{ originY: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} />
      ))}
      <path d="M190 54 C190 80 160 70 140 72" stroke={drip[0] ?? 'var(--ink-soft)'} strokeWidth={1.5} fill="none" strokeDasharray="3 3" opacity={drip.length ? 1 : 0.4} />
      {/* trolley */}
      <path d="M12 96 H176 M24 96 V114 M164 96 V114" stroke="var(--ink-soft)" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <circle cx={24} cy={117} r={4} fill="var(--ink-soft)" />
      <circle cx={164} cy={117} r={4} fill="var(--ink-soft)" />
      {/* body under sheet */}
      <path d="M40 92 C40 70 60 66 90 68 L160 70 C170 71 172 92 166 92Z" fill="rgba(255,255,255,0.75)" stroke="var(--ink-soft)" strokeWidth={1.2} />
      <motion.circle cx={34} cy={72} r={14} fill={skin} stroke="var(--ink-soft)" strokeWidth={1.2} animate={{ y: state === 'worse' ? 2 : 0 }} />
      <path d="M22 66 C26 54 44 54 47 64" fill="var(--ink)" opacity={0.75} />
      <path d={state === 'better' ? 'M29 77 q5 4 10 0' : state === 'worse' ? 'M29 80 q5 -4 10 0' : 'M29 79 h10'} stroke="var(--ink)" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <path d="M27 71 h4 M37 71 h4" stroke="var(--ink)" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
