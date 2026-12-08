import { track } from '../lib/track';
import * as React from 'react';
import { TOPICS, search, type Topic } from '../data/library';
import { SaveOffline } from '../components/AppInstall';
import { Search, X, ChevronRight, BookOpen, Activity, Timer, GraduationCap, CalendarCheck, Scale } from 'lucide-react';

const FAMILIES = ['All', 'Rhythm', 'Conduction', 'Ischaemia', 'Chambers', 'Electrolytes, drugs, temperature', 'Must-not-miss', 'Normal'];

/** The ECG Library: look anything up. Search, basics, an A–Z of diagnoses, and "tell them apart" pages. */
export default function Library() {
  const [q, setQ] = React.useState('');
  // analytics: what people search for, once they pause typing
  React.useEffect(() => { const t = q.trim(); if (t.length < 2) return; const id = setTimeout(() => track('search', { search_term: t.toLowerCase().slice(0, 60) }), 1200); return () => clearTimeout(id); }, [q]);
  const [fam, setFam] = React.useState('All');
  const hits = React.useMemo(() => search(q), [q]);
  const basics = TOPICS.filter(t => t.kind === 'basic'), compares = TOPICS.filter(t => t.kind === 'compare');
  const dx = TOPICS.filter(t => t.kind === 'dx' && (fam === 'All' || t.family === fam)).sort((a, b) => a.title.localeCompare(b.title));
  const letters = [...new Set(dx.map(t => t.title[0].toUpperCase()))];

  return (
    <section className="flex flex-col gap-10">
      <div className="flex flex-col gap-4 max-w-3xl">
        <p className="eyebrow eyebrow-dot">ECG Library</p>
        <h1 className="text-3xl md:text-[44px] leading-tight">Look up any ECG finding</h1>
        <p className="text-muted">Every wave, interval and diagnosis on one page each: what to look for, why it happens, what to do, real ECG examples, and a link to the lesson that teaches it.</p>
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <label htmlFor="lib-q" className="sr-only">Search the library</label>
          <input id="lib-q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search: AF, Wenckebach, QT, STEMI, hyperkalaemia…"
            className="input !pl-10 !pr-10 !h-12 !text-base" autoComplete="off" />
          {q && <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label="Clear search"><X size={18} /></button>}
        </div>
        {q && <div className="card overflow-hidden" aria-live="polite">
          {hits.length ? <ul>{hits.slice(0, 12).map(t => <li key={t.slug}><TopicRow t={t} /></li>)}</ul>
            : <p className="p-4 text-sm text-muted">Nothing found for “{q}”. Try a shorter word, such as “block” or “ST”.</p>}
        </div>}
      </div>

      {!q && <>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[['how-to-read', 'How to read an ECG', 'The 9 steps, every time'], ['axis', 'Axis in 60 seconds', 'Leads I and aVF'], ['stemi-or-mimic', 'STEMI or mimic?', 'Before you call the cath lab'], ['narrow-tachycardia', 'Fast and narrow', 'Sinus, AF, flutter or SVT']].map(([s, t, d]) =>
            <a key={s} href={`#/library/${s}`} className="card p-4 flex flex-col gap-1 group"><span className="font-medium">{t}</span><span className="text-sm text-muted">{d}</span></a>)}
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="text-2xl">Basics</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {['Method', 'Waves and intervals'].map(f => <div key={f} className="card overflow-hidden">
              <p className="eyebrow px-5 pt-4 pb-2">{f}</p>
              <ul>{basics.filter(t => t.family === f).map(t => <li key={t.slug}><TopicRow t={t} hideFamily /></li>)}</ul>
            </div>)}
          </div>
        </div>

        <div className="flex flex-col gap-4" id="az">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl">Diagnoses A–Z</h2>
            <nav className="flex flex-wrap gap-1" aria-label="Jump to letter">{letters.map(l => <a key={l} href={`#/library`} onClick={e => { e.preventDefault(); document.getElementById(`az-${l}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
              className="w-8 h-8 inline-flex items-center justify-center rounded-sm border border-line bg-card text-sm font-mono hover:border-ink/40">{l}</a>)}</nav>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by family">
            {FAMILIES.map(f => <button key={f} aria-pressed={fam === f} onClick={() => setFam(f)}
              className={`h-9 px-3.5 rounded-full text-sm border transition-colors ${fam === f ? 'bg-ink text-white border-ink' : 'bg-card border-line-strong hover:border-ink/40'}`}>{f}</button>)}
          </div>
          <div className="card overflow-hidden">
            {letters.map(l => <div key={l} id={`az-${l}`} className="scroll-mt-24">
              <p className="px-5 py-1.5 bg-surface border-y border-line font-mono text-sm text-muted">{l}</p>
              <ul>{dx.filter(t => t.title[0].toUpperCase() === l).map(t => <li key={t.slug}><TopicRow t={t} /></li>)}</ul>
            </div>)}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="text-2xl flex items-center gap-2"><Scale size={22} className="text-accent-ink" />Tell them apart</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {compares.map(t => <a key={t.slug} href={`#/library/${t.slug}`} className="card p-4 flex flex-col gap-1"><span className="font-medium">{t.title}</span><span className="text-sm text-muted">{t.related.length} look-alikes side by side</span></a>)}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="text-2xl">Test yourself</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {([['practice/daily', CalendarCheck, "Today's ECG", 'One real 12-lead a day'], ['practice', Activity, 'Read real ECGs', 'Every step marked'], ['emergency', Timer, 'Emergency mode', '30 seconds per ECG'], ['mcq', GraduationCap, 'PG entrance MCQs', 'NEET-PG style, explained'], ['learn', BookOpen, 'Revision notes', '24 short units']] as const).map(([h, Icon, t, d]) =>
              <a key={h} href={`#/${h}`} className="card p-4 flex flex-col gap-2"><Icon size={20} className="text-accent-ink" /><span className="font-medium">{t}</span><span className="text-sm text-muted">{d}</span></a>)}
          </div>
        </div>
        <SaveOffline />
      </>}
      <p className="text-xs text-muted">For education only, not for clinical decisions. Real ECGs from PTB-XL and Chapman–Shaoxing (CC BY 4.0); animated tracings are teaching models.</p>
    </section>
  );
}

function TopicRow({ t, hideFamily }: { t: Topic; hideFamily?: boolean }) {
  return (
    <a href={`#/library/${t.slug}`} className="group flex items-center gap-3 px-5 py-3 border-t border-line first:border-t-0 hover:bg-surface transition-colors">
      <span className="flex-1 min-w-0">
        <span className="block font-medium text-ink">{t.title}</span>
        <span className="block text-sm text-muted truncate">{t.summary}</span>
      </span>
      {!hideFamily && <span className="chip shrink-0 hidden sm:inline-flex">{t.kind === 'compare' ? 'Compare' : t.family}</span>}
      <ChevronRight size={18} className="text-line-strong shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
    </a>
  );
}
