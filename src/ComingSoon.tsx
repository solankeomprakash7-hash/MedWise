import * as React from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './lib/firebase';

/** What /app shows until the antibiotic tool launches. The tool itself (App.tsx) is kept and can be previewed with
 *  /app#preview on a device (/app#preview-off hides it again); see main.tsx. */
export default function ComingSoon() {
  const [email, setEmail] = React.useState('');
  const [state, setState] = React.useState<'idle' | 'busy' | 'done' | 'err' | 'bad'>('idle');
  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(v)) { setState('bad'); return; }
    setState('busy');
    try { await addDoc(collection(db, 'waitlist'), { email: v, source: 'antibiotics', createdAt: serverTimestamp() }); setState('done'); }
    catch { setState('err'); }
  };
  return (
    <main className="min-h-screen bg-surface flex flex-col">
      <header className="bg-card border-b border-line">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2" aria-label="MedWise home">
            <img src="/brand/logo-mark.png" alt="" width={252} height={272} className="h-8 w-auto" />
            <img src="/brand/logo-word.png" alt="" width={593} height={150} className="h-6 w-auto" />
          </a>
          <a href="/ecg" className="btn-primary !h-9 !px-4 !text-sm">Learn ECG</a>
        </div>
      </header>
      <section className="flex-1 flex items-center">
        <div className="max-w-2xl mx-auto px-4 py-16 flex flex-col gap-6">
          <span className="chip-gold w-fit">Launching soon</span>
          <h1 className="text-4xl md:text-5xl leading-tight">Antibiotic plans for sepsis</h1>
          <p className="text-lg text-muted">Empiric cover by source and MDR risk, then a day-3 plan from the cultures, with the guideline rule behind every suggestion (Surviving Sepsis Campaign, IDSA). We are getting it ready for launch.</p>
          <ul className="flex flex-col gap-2">
            {['Choose the suspected source and risk factors', 'See the empiric regimen and the rule it follows', 'Narrow or stop on day 3 from the culture results'].map(t =>
              <li key={t} className="flex gap-3"><span className="h-1.5 w-1.5 bg-accent mt-2.5 shrink-0" />{t}</li>)}
          </ul>
          <form onSubmit={join} className="card p-5 flex flex-col gap-3" noValidate>
            <label htmlFor="soon-email" className="font-medium">Get an email when it opens</label>
            {state === 'done' ? <p className="text-ok" role="status">You are on the list. We will write to {email.trim()} when the antibiotic tool opens.</p> : <>
              <div className="flex flex-wrap gap-2">
                <input id="soon-email" type="email" inputMode="email" autoComplete="email" className="input flex-1 min-w-[14rem]" value={email}
                  onChange={e => { setEmail(e.target.value); if (state === 'bad') setState('idle'); }} aria-invalid={state === 'bad'} aria-describedby="soon-msg" />
                <button className="btn-primary" disabled={state === 'busy'}>{state === 'busy' ? 'Joining…' : 'Notify me'}</button>
              </div>
              <p id="soon-msg" className={`text-sm ${state === 'bad' || state === 'err' ? 'text-bad' : 'text-muted'}`} role="status">
                {state === 'bad' ? 'Write an email address with an @, like name@example.com.' : state === 'err' ? 'Your email was not saved. Check your connection and try again.' : 'One email at launch. No spam.'}</p>
            </>}
          </form>
          <p className="text-sm text-muted">Meanwhile, the <a className="link" href="/ecg">MedWise ECG course</a> is open: learn ECG from the basics to the bedside, free to start.</p>
        </div>
      </section>
      <footer className="max-w-5xl w-full mx-auto px-4 py-6 border-t border-line text-[13px] text-muted">© 2026 MedWise, operated by Dr Omprakash Solanke. For education and decision support; the clinical decision stays with the treating doctor.</footer>
    </main>
  );
}
