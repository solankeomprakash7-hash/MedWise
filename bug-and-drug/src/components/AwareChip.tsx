import { aware, awareGlow, type AwareGroup } from '../design/tokens';

/** The AWaRe badge every antibiotic carries. */
export function AwareChip({ group, className = '' }: { group: AwareGroup; className?: string }) {
  const label = group === 'access' ? 'Access' : group === 'watch' ? 'Watch' : 'Reserve';
  return (
    <span
      className={`label inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] ${className}`}
      style={{ color: group === 'reserve' ? awareGlow.reserve : aware[group], background: `${aware[group]}1f`, boxShadow: `inset 0 0 0 1px ${aware[group]}55` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: aware[group] }} />
      {label}
    </span>
  );
}

/** A round drug token with its AWaRe ring. */
export function DrugToken({ abbr, group, size = 46, active = false }: { abbr: string; group: AwareGroup; size?: number; active?: boolean }) {
  return (
    <span
      className="relative grid place-items-center rounded-full font-mono font-medium text-ink"
      style={{
        width: size, height: size, fontSize: size * 0.24,
        background: 'var(--glass-strong)',
        boxShadow: `inset 0 0 0 ${Math.max(2.5, size * 0.065)}px ${aware[group]}, 0 6px 16px -8px ${aware[group]}${active ? 'ff' : '00'}`,
      }}
    >
      {abbr}
    </span>
  );
}
