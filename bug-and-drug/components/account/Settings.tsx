'use client';
/* Settings saved on this device: who you are, your learning path, and how much animation you want. */
import { ROLE_PATH, ROLES, setProfile, useProfile, type Role } from '@/lib/profile';
import { cx } from '../ui';

export function Settings({ paths }: { paths: { id: string; title: string }[] }) {
  const p = useProfile();
  const seg = (on: boolean) => cx('inline-flex min-h-11 flex-1 items-center justify-center rounded-[8px] px-4 text-[1rem] font-medium transition-colors', on ? 'bg-ink text-cream' : 'text-ink-soft hover:text-ink');
  const path = p.path ?? (p.role ? ROLE_PATH[p.role] : 'mbbs-student');
  return (
    <section aria-labelledby="settings" className="mt-12 border-t border-rule pt-8">
      <h2 id="settings" className="text-[1.75rem]">Settings</h2>
      <div className="mt-6 grid gap-6">
        <label className="grid gap-2">
          <span className="font-semibold">I am</span>
          <select value={p.role ?? ''} onChange={(e) => { const r = e.target.value as Role; setProfile({ role: r, path: ROLE_PATH[r] }); }}
            className="min-h-12 rounded-[8px] border border-rule-strong bg-cream-raised px-3 text-[1.0625rem]">
            <option value="" disabled>Choose…</option>
            {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
        </label>
        <label className="grid gap-2">
          <span className="font-semibold">My learning path</span>
          <select value={path} onChange={(e) => setProfile({ path: e.target.value })} className="min-h-12 rounded-[8px] border border-rule-strong bg-cream-raised px-3 text-[1.0625rem]">
            {paths.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
          </select>
        </label>
        <div className="grid gap-2">
          <span className="font-semibold" id="anim">Animations</span>
          <div role="radiogroup" aria-labelledby="anim" className="flex max-w-sm gap-1 rounded-[10px] border border-rule-strong bg-cream-raised p-1">
            <button type="button" role="radio" aria-checked={p.motion !== 'reduced'} onClick={() => setProfile({ motion: 'on' })} className={seg(p.motion !== 'reduced')}>On</button>
            <button type="button" role="radio" aria-checked={p.motion === 'reduced'} onClick={() => setProfile({ motion: 'reduced' })} className={seg(p.motion === 'reduced')}>Reduced</button>
          </div>
          <p className="text-[0.9375rem] text-muted">Reduced swaps movement for simple fades. Your phone’s own “reduce motion” setting is always respected.</p>
        </div>
      </div>
    </section>
  );
}
