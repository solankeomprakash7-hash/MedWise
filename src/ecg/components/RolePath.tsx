import * as React from 'react';
import { useApp } from '../EcgApp';
import { ROLES, roleBy, type Role } from '../data/roles';
import { LAB_MODULES, labOpen, moduleStatus } from '../data/labModules';
import { COURSES } from '../data/course';
import ProgressRing from './ProgressRing';
import { FounderNote } from './Founder';
import { Check, ChevronRight, Lock, Stethoscope, GraduationCap, Hospital, UserRound, HeartPulse } from 'lucide-react';

const ICON: Record<Role, React.ElementType> = { student: GraduationCap, intern: Stethoscope, resident: Hospital, physician: UserRound, other: HeartPulse };

/** "Who are you?": five large choices. Saves the role in the learner's progress. */
export function RolePicker({ onDone, compact }: { onDone?: (r: Role) => void; compact?: boolean }) {
  const { p, update } = useApp();
  const pick = (r: Role) => { update(pr => ({ ...pr, role: r })); onDone?.(r); };
  return (
    <div className={`grid gap-3 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`} role="radiogroup" aria-label="I am a">
      {ROLES.map(r => { const Icon = ICON[r.id], on = p.role === r.id;
        return <button key={r.id} role="radio" aria-checked={on} onClick={() => pick(r.id)}
          className={`card p-5 text-left flex gap-4 items-start transition-colors ${on ? '!border-ink shadow-[inset_0_0_0_1px_var(--color-ink)]' : 'hover:!border-ink/40'}`}>
          <span className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 ${on ? 'bg-ink text-white' : 'bg-accent-soft text-accent-ink'}`}><Icon size={22} /></span>
          <span className="flex-1 min-w-0"><span className="block text-lg font-medium">{r.label}</span><span className="block text-sm text-muted">{r.who}</span>
            {!compact && <span className="block text-sm mt-2">{r.goal}</span>}</span>
          {on && <Check size={20} className="text-ok shrink-0" />}
        </button>; })}
    </div>
  );
}

/** First visit: ask who they are before anything else. */
export function RoleWelcome() {
  const { update } = useApp();
  return (
    <section className="flex flex-col gap-8 max-w-4xl mx-auto">
      <div className="flex flex-col gap-3 text-center items-center">
        <img src="/brand/logo-mark.png" alt="" width={252} height={272} className="h-14 w-auto" />
        <h1 className="text-3xl md:text-[42px] leading-tight">Welcome to MedWise ECG</h1>
        <p className="text-lg text-muted max-w-xl">Read ECGs calmly and confidently, from the first P wave to the bedside. <b className="text-ink font-medium">Who are you?</b> We will suggest where to start.</p>
      </div>
      <FounderNote first />
      <RolePicker />
      <p className="text-center text-sm text-muted">You can change this any time under <b>Me</b>. <button className="link" onClick={() => update(pr => ({ ...pr, role: 'student' }))}>Not sure? Start from the basics</button></p>
    </section>
  );
}

/** The suggested path for the learner's role, with progress on each step. */
export function YourPath() {
  const { p, plan } = useApp();
  const r = roleBy(p.role); if (!r) return null;
  const rows = r.path.map(s => {
    if (s.kind === 'page') { const done = s.href === 'placement' ? p.level != null : false;
      return { key: s.href, href: `#/${s.href}`, title: s.title, note: s.note, done, pct: done ? 100 : 0, locked: false, tier: '' }; }
    const m = LAB_MODULES.find(x => x.id === s.id)!, st = moduleStatus(m, p.lab?.[m.id]), open = labOpen(plan, m.tier);
    // a module outside the plan still opens: its lesson is free, so the path shows that instead of a lock
    return { key: m.id, href: `#/lab/${m.id}`, title: `Module ${m.n}: ${m.title}`, note: `${m.minutes} min`, done: st.done, pct: st.pct, locked: !open && !COURSES[m.id], tier: open ? '' : 'Free lesson' };
  });
  const next = rows.findIndex(x => !x.done);
  return (
    <div className="card overflow-hidden">
      <div className="px-5 pt-5 pb-3 flex flex-wrap items-end justify-between gap-2">
        <div><p className="eyebrow">Your path · {r.label}</p><h2 className="text-xl mt-1">{r.goal}</h2></div>
        <a href="#/me" className="text-sm text-muted hover:text-ink">Change</a>
      </div>
      <ol>{rows.map((x, i) => <li key={x.key}>
        <a href={x.href} className={`group flex items-center gap-4 px-5 py-3 border-t border-line hover:bg-surface transition-colors ${i === next ? 'bg-accent-soft/50' : ''}`}>
          <ProgressRing pct={x.pct} done={x.done} locked={x.locked} size={36}>{i + 1}</ProgressRing>
          <span className="flex-1 min-w-0"><span className="block font-medium">{x.title}</span>
            <span className="block text-xs text-muted">{x.note}{x.tier ? ` · ${x.tier}` : ''}{i === next ? ' · Up next' : ''}</span></span>
          {x.locked ? <Lock size={16} className="text-gold-ink" /> : <ChevronRight size={18} className="text-line-strong group-hover:text-ink group-hover:translate-x-0.5 transition-transform" />}
        </a></li>)}</ol>
    </div>
  );
}
