'use client';
import Link from 'next/link';
import type { AmrsnEntry } from '@/lib/content';
import { useSetup } from '@/lib/setup';
import { SetupPicker } from './SetupPicker';

const COLS = {
  setting: ['All', 'OPD', 'Ward', 'ICU'],
  region: ['India', 'North', 'South', 'West', 'Central', 'East'],
  total: ['All'],
} as const;

/** % susceptible in Indian labs, sorted for the reader's own setting (or region, for typhoid). */
export function AmrsnBars({ e, source }: { e: AmrsnEntry; source: string }) {
  const [s] = useSetup();
  const cols: readonly string[] = COLS[e.axis];
  let col = 0;
  let note = '';
  if (e.axis === 'setting' && s.setting) col = cols.indexOf(s.setting === 'opd' ? 'OPD' : s.setting === 'ward' ? 'Ward' : 'ICU');
  if (e.axis === 'region' && s.region) {
    const i = cols.indexOf(s.region);
    if (e.rows.some((r) => r.s[i] != null)) col = i;
    else note = `Too few isolates from the ${s.region} region (under 30), so national figures are shown.`;
  }
  if (e.axis === 'total' && s.setting) note = 'The report gives no OPD, ward or ICU split for this bug; all samples are shown.';
  if (e.axis !== 'region' && s.region) note = [note, 'Region-wise figures exist only for typhoid.'].filter(Boolean).join(' ');
  const rows = [...e.rows].sort((a, b) => (b.s[col] ?? -1) - (a.s[col] ?? -1));
  return (
    <div>
      <p className="font-serif text-[1.0625rem] leading-snug">
        <strong>% of isolates susceptible{col ? ` · ${cols[col]}` : e.axis === 'region' ? ' · all India' : ''}.</strong>{' '}
        Higher is better.
      </p>
      <ul className="mt-3 grid gap-x-8 gap-y-2 md:grid-cols-2">
        {rows.map((r) => {
          const v = r.s[col];
          return (
            <li key={r.name} className="grid grid-cols-[9.5rem_1fr_3rem] items-center gap-2 sm:grid-cols-[11rem_1fr_3rem]">
              <Link href={`/reference/drugs/${r.drug}`} className="font-display text-[0.875rem] leading-tight font-bold hover:text-red">{r.name}</Link>
              <span className="h-2.5 overflow-hidden rounded-full bg-rule">{v != null && <span className={`block h-full bg-agar`} style={{ width: `${v}%` }} />}</span>
              <span className="text-right font-mono text-[0.8125rem]">{v == null ? '–' : `${v}%`}</span>
            </li>
          );
        })}
      </ul>
      {note && <p className="mt-3 border-l-2 border-gold pl-3 font-serif text-[1rem] text-ink-soft">{note}</p>}
      <details className="mt-4">
        <summary className="label cursor-pointer !text-[0.75rem] text-agar-deep">{s.setting || s.region ? 'Change where you treat' : 'Tell us where you treat to sort this for you'}</summary>
        <SetupPicker className="mt-3" />
      </details>
      <p className="mt-4 font-mono text-[0.75rem] leading-relaxed text-muted">
        {source}, table {e.table}: {e.sample}. {e.notes.join(' ')} Tertiary-care lab data; your hospital antibiogram comes first.
      </p>
    </div>
  );
}
