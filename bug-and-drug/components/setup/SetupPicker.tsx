'use client';
import { SETTINGS, useSetup } from '@/lib/setup';
import { cx } from '@/components/ui';

const chip = (on: boolean) =>
  cx('label min-h-10 rounded-full border px-3.5 !text-[0.75rem] transition-colors', on ? 'border-agar bg-agar text-white' : 'border-rule-strong hover:border-ink');

/** Where you treat (OPD, ward, ICU). Saved on this device. Region-wise results are switched off for now (PROGRESS 106). */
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
    </div>
  );
}
