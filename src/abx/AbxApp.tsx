import * as React from 'react';
import { BookOpen, ListChecks, Grid3x3, GraduationCap } from 'lucide-react';
import { AbxCtx, loadProgress, saveProgress, type Progress } from './ui';
import Home from './pages/Home';
import SyndromePage from './pages/SyndromePage';
import Practise from './pages/Practise';
import Sources from './pages/Sources';
import Basics from './pages/Basics';
import Spectrum from './Spectrum';

/* MedWise Antibiotics (/antibiotics): learn empiric antibiotics from the syndrome up, on the guideline sources.
   Hash routes: #/learn (home), #/basics and #/basics/<lesson>, #/s/<syndrome>/<scenario>, #/practise, #/spectrum, #/sources. Design: DESIGN.md. */

const route = () => (location.hash.replace(/^#\/?/, '') || 'home').split('/');

export default function AbxApp() {
  const [r, setR] = React.useState(route);
  const [p, setP] = React.useState<Progress>(loadProgress);
  React.useEffect(() => {
    const f = () => { const next = route(); setR(prev => { if (prev[0] !== next[0] || prev[1] !== next[1]) window.scrollTo(0, 0); return next; }); };
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f);
  }, []);
  const update = React.useCallback((fn: (p: Progress) => Progress) => setP(prev => { const n = fn(prev); saveProgress(n); return n; }), []);

  const [page, a, b] = r;
  const SECTION: Record<string, string> = { basics: 'basics', practise: 'practise', spectrum: 'spectrum', sources: 'sources' };
  const active = (h: string) => (SECTION[page] ?? 'learn') === h;
  const nav: [string, string, React.ElementType][] = [['basics', 'Basics', GraduationCap], ['learn', 'Syndromes', BookOpen], ['practise', 'Practise', ListChecks], ['spectrum', 'Spectrum', Grid3x3]];

  return (
    <AbxCtx.Provider value={{ p, update }}>
      <div className="min-h-screen bg-surface pb-24 md:pb-16">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn-primary">Skip to content</a>
        <header className="bg-card/90 backdrop-blur border-b border-line sticky top-0 z-40" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <a href="/" className="flex items-center gap-2 shrink-0" aria-label="MedWise home">
                <img src="/brand/logo-mark.png" alt="" width={252} height={272} className="h-8 w-auto" />
                <img src="/brand/logo-word.png" alt="" width={593} height={150} className="h-6 w-auto hidden sm:block" />
              </a>
              <a href="#/learn" className="chip-accent">Antibiotics</a>
            </div>
            <nav className="hidden md:flex items-center gap-1" aria-label="Main">
              {nav.map(([h, l]) => <a key={h} href={`#/${h}`} aria-current={active(h) ? 'page' : undefined}
                className={`h-9 px-3 inline-flex items-center rounded-sm text-[15px] font-medium transition-colors ${active(h) ? 'bg-ink/[.06] text-ink' : 'text-muted hover:text-ink hover:bg-ink/[.04]'}`}>{l}</a>)}
            </nav>
            <a href="/ecg" className="hidden sm:inline text-sm font-medium text-muted hover:text-ink">MedWise ECG</a>
          </div>
        </header>
        <main id="main" className="max-w-6xl mx-auto px-4 pt-8 md:pt-10">
          {page === 's' ? <SyndromePage sid={a} cid={b} key={a} />
            : page === 'basics' ? <Basics lesson={a} key={a ?? 'path'} />
            : page === 'practise' ? <Practise filter={a} />
            : page === 'spectrum' ? <Spectrum />
            : page === 'sources' ? <Sources />
            : <Home />}
        </main>
        <footer className="max-w-6xl mx-auto px-4 mt-20 pt-6 border-t border-line text-[13px] text-muted leading-relaxed">
          <nav className="flex flex-wrap gap-x-5 gap-y-2 mb-3 text-[14px] font-medium" aria-label="More">
            <a className="hover:text-ink" href="#/sources">Sources and limits</a>
            <a className="hover:text-ink" href="/ecg">MedWise ECG</a>
            <a className="hover:text-ink" href="/">MedWise home</a>
          </nav>
          <p>© 2026 MedWise, operated by Dr Omprakash Solanke. For learning and decision support; the clinical decision stays with the treating doctor. Regimens follow the guidelines listed under <a className="underline underline-offset-4 hover:text-ink" href="#/sources">Sources</a>; always check your hospital antibiogram.</p>
        </footer>
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t border-line grid grid-cols-4" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }} aria-label="Main">
          {nav.map(([h, l, Icon]) => <a key={h} href={`#/${h}`} aria-current={active(h) ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 h-16 text-[10.5px] font-medium ${active(h) ? 'text-ink' : 'text-muted'}`}>
            <span className={`w-11 h-7 rounded-full flex items-center justify-center ${active(h) ? 'bg-accent-soft text-accent-ink' : ''}`}><Icon size={20} /></span>{l}</a>)}
        </nav>
      </div>
    </AbxCtx.Provider>
  );
}
