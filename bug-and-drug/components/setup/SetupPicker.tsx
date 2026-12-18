'use client';
import { REGIONS, SETTINGS, useSetup } from '@/lib/setup';
import { cx } from '@/components/ui';

const chip = (on: boolean) =>
  cx('label min-h-10 rounded-full border px-3.5 !text-[0.75rem] transition-colors', on ? 'border-agar bg-agar text-white' : 'border-rule-strong hover:border-ink');

/** Two chip rows: region of India, and where you treat. Saved on this device. */
export function SetupPicker({ className }: { className?: string }) {
  const [s, set] = useSetup();
  return (
    <div className={cx('grid gap-4', className)}>
      <fieldset>
        <legend className="label mb-2 !text-[0.75rem] text-muted">Where do you treat?</legend>
        <div className="flex flex-wrap gap-2">
          {SETTINGS.map((x) => (
            <button key={x.id} type="button" aria-pressed={s.setting === x.id} onClick={() => set({ setting: x.id })} className={chip(s.setting === x.id)}>{x.label}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label mb-2 !text-[0.75rem] text-muted">Your region of India</legend>
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((r) => (
            <button key={r} type="button" aria-pressed={s.region === r} onClick={() => set({ region: r })} className={chip(s.region === r)}>{r}</button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
