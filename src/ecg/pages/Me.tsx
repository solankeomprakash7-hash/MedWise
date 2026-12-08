import * as React from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useApp } from '../EcgApp';
import { RolePicker } from '../components/RolePath';
import { LAB_MODULES, moduleStatus } from '../data/labModules';
import { roleBy } from '../data/roles';
import Community from '../components/Community';
import { InstallCard, SaveOffline } from '../components/AppInstall';
import { BookOpen, HeartHandshake, CreditCard, LogIn, LogOut, FileText, Check } from 'lucide-react';

/** Me: who I am (changes the suggested path), my plan, my progress, my account. */
export default function Me() {
  const { p, plan, user, signIn } = useApp();
  const [saved, setSaved] = React.useState(false);
  const done = LAB_MODULES.filter(m => moduleStatus(m, p.lab?.[m.id]).done).length;
  const reads = Object.values(p.cards).reduce((s, c) => s + c.seen, 0);
  return (
    <section className="flex flex-col gap-8 max-w-4xl">
      <div><p className="eyebrow eyebrow-dot">Me</p><h1 className="text-3xl md:text-4xl mt-1">{user?.displayName || user?.email || 'Your profile'}</h1></div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl">I am a…</h2>
          {saved && <span className="text-sm text-ok flex items-center gap-1" role="status"><Check size={16} />Saved. Your path on Home is updated.</span>}
        </div>
        <RolePicker compact onDone={() => setSaved(true)} />
        {roleBy(p.role) && <p className="text-sm text-muted">Suggested focus: {roleBy(p.role)!.goal}</p>}
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="card p-4"><p className="text-xs text-muted">Plan</p><p className="text-xl mt-1">{plan === 'pro' ? 'Full access' : plan === 'student' ? 'Student' : 'Free'}</p></div>
        <div className="card p-4"><p className="text-xs text-muted">Modules complete</p><p className="font-mono text-xl mt-1 tabular-nums">{done}/{LAB_MODULES.length}</p></div>
        <div className="card p-4"><p className="text-xs text-muted">Real ECGs read</p><p className="font-mono text-xl mt-1 tabular-nums">{reads}</p></div>
      </div>

      <Community compact />

      <div className="grid md:grid-cols-2 gap-3"><InstallCard always /><SaveOffline /></div>

      <div className="card overflow-hidden">
        {([['#/upgrade', CreditCard, plan === 'free' ? 'Plans and access codes' : 'Your plan'], ['#/learn', BookOpen, 'Revision notes (24 short units)'], ['#/about', HeartHandshake, 'About MedWise: why I built this'], ['#/legal/terms', FileText, 'Terms, privacy and refunds']] as const).map(([h, Icon, t]) =>
          <a key={h} href={h} className="flex items-center gap-3 px-5 py-3.5 border-t border-line first:border-t-0 hover:bg-surface"><Icon size={18} className="text-accent-ink" />{t}</a>)}
        {user ? <button onClick={() => signOut(auth)} className="w-full flex items-center gap-3 px-5 py-3.5 border-t border-line hover:bg-surface text-left"><LogOut size={18} className="text-muted" />Sign out</button>
          : <button onClick={signIn} className="w-full flex items-center gap-3 px-5 py-3.5 border-t border-line hover:bg-surface text-left"><LogIn size={18} className="text-accent-ink" />Sign in to keep your progress on every device</button>}
      </div>
    </section>
  );
}
