import * as React from 'react';
import { useApp } from '../EcgApp';
import { topicBy, examplesFor, TOPICS, type Topic } from '../data/library';
import { LAB_MODULES, labOpen, TIER_LABEL } from '../data/labModules';
import { imgOf, type RealEcg } from '../lib/logic';
import EcgViewer from '../components/EcgViewer';
import { ChevronLeft, PlayCircle, Lock, X, GraduationCap, ArrowRight } from 'lucide-react';

const LeadChip = ({ l }: { l: string }) => <span className="inline-flex items-center h-6 px-2 rounded-full bg-accent-soft text-accent-ink text-[11px] font-mono">{l}</span>;

/** One library page: a wave, a method, a diagnosis or a comparison. */
export default function LibraryTopic({ slug }: { slug: string }) {
  const { plan } = useApp();
  const t = topicBy(slug);
  const [anim, setAnim] = React.useState(false);
  const [open, setOpen] = React.useState<RealEcg | null>(null);
  React.useEffect(() => { setAnim(false); setOpen(null); }, [slug]);
  if (!t) return <p>Page not found. <a className="link" href="#/library">Back to the library</a></p>;
  const mod = LAB_MODULES.find(m => m.id === t.module), modOpen = !!mod && labOpen(plan, mod.tier);
  const ex = examplesFor(t);
  const related = t.related.map(s => TOPICS.find(x => x.slug === s)).filter(Boolean) as Topic[];
  const animSrc = t.labWave ? `/ecg-lab.html?embed=1&module=waves&tabs=waves#wave-${t.labWave}`
    : t.labPattern ? `/ecg-lab.html?embed=1&module=library&only=${t.labPattern}&tabs=learn#${t.labPattern}` : null;
  // the animation follows the plan of the module that teaches it; the text is free for everyone
  const animAllowed = !!animSrc && (!mod || modOpen);

  return (
    <article className="flex flex-col gap-6 max-w-4xl">
      <div className="flex flex-col gap-2">
        <a href="#/library" className="text-sm text-muted hover:text-ink inline-flex items-center gap-1 w-fit"><ChevronLeft size={16} />ECG Library</a>
        <p className="eyebrow">{t.kind === 'compare' ? 'Tell them apart' : t.family}</p>
        <h1 className="text-3xl md:text-4xl">{t.title}</h1>
        <p className="text-lg text-ink/80 max-w-prose">{t.summary}</p>
      </div>

      {(animSrc || mod) && <div className="flex flex-wrap gap-2">
        {animSrc && (animAllowed
          ? <button className="btn-primary" onClick={() => setAnim(a => !a)} aria-expanded={anim}><PlayCircle size={18} />{anim ? 'Hide the animation' : 'See it animated'}</button>
          : <a className="btn-secondary" href={`#/lab/${mod!.id}`}><Lock size={16} />Animation in Module {mod!.n} ({TIER_LABEL[mod!.tier]})</a>)}
        {mod && <a className="btn-secondary" href={`#/lab/${mod.id}`}><GraduationCap size={18} />{modOpen ? `Learn it: Module ${mod.n}` : `Lesson: Module ${mod.n}, ${mod.title}`}</a>}
      </div>}
      {anim && animSrc && <div className="card overflow-hidden"><iframe title={`Animated: ${t.title}`} src={animSrc} className="w-full block" style={{ height: '78vh', minHeight: 560, border: 0 }} /></div>}

      {t.steps && t.steps.length > 0 && <Section title={t.kind === 'basic' && t.family === 'Method' ? 'How to do it' : 'Normal values and how to measure'}>
        <ol className="flex flex-col gap-2.5">{t.steps.map((s, i) => <li key={i} className="flex gap-3"><span className="w-6 h-6 rounded-full bg-accent-soft text-accent-ink font-mono text-xs flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span><span>{s}</span></li>)}</ol>
      </Section>}

      {t.features && t.features.length > 0 && <Section title={t.kind === 'dx' ? 'ECG features' : 'Key points'}>
        <ul className="flex flex-col gap-2.5">{t.features.map((f, i) => <li key={i} className="flex flex-wrap items-baseline gap-2"><span className="h-1.5 w-1.5 bg-accent shrink-0 translate-y-[-2px]" /><span className="flex-1 min-w-[12rem]">{f.text}</span>
          {f.leads && f.leads.length > 0 && <span className="flex flex-wrap gap-1">{f.leads.map(l => <LeadChip key={l} l={l} />)}</span>}</li>)}</ul>
      </Section>}

      {t.normals && t.normals.length > 0 && <Section title="Normal values">
        <dl className="grid sm:grid-cols-2 gap-x-6">{t.normals.map(n => <div key={n.k} className="flex justify-between gap-4 py-2 border-b border-line"><dt className="text-muted">{n.k}</dt><dd className="text-right">{n.v}</dd></div>)}</dl>
      </Section>}

      {t.best && t.best.length > 0 && <Section title="Best leads to look at">
        <ul className="flex flex-col gap-2">{t.best.map(b => <li key={b.lead} className="flex gap-3"><LeadChip l={b.lead} /><span>{b.why}</span></li>)}</ul>
      </Section>}

      {t.mechanism && <Section title="Why it happens"><p className="max-w-prose">{t.mechanism}</p></Section>}

      {t.action && <div className="card p-5 md:p-6 border-accent/40 shadow-[inset_3px_0_0_var(--color-accent)]">
        <h2 className="text-xl mb-2">What to do</h2><p className="max-w-prose">{t.action}</p>
      </div>}

      {t.forms && t.forms.length > 0 && <Section title="Normal and abnormal forms">
        <div className="grid sm:grid-cols-2 gap-3">{t.forms.map(f => {
          const to = f.link ? TOPICS.find(x => x.labPattern === f.link) : null;
          return <div key={f.name} className="rounded-md border border-line p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2"><span className="font-medium">{f.name}</span><LeadChip l={f.lead} /></div>
            <p className="text-sm">{f.crit}</p><p className="text-sm text-muted">{f.why}</p>
            {to && <a className="link text-sm w-fit mt-1" href={`#/library/${to.slug}`}>{to.title}</a>}
          </div>;
        })}</div>
      </Section>}

      {t.table && <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]"><caption className="text-left px-5 pt-5 pb-2 text-xl font-medium text-ink">{t.table === undefined ? '' : t.kind === 'compare' ? 'Side by side' : 'Look-alikes and traps'}</caption>
          <thead><tr className="text-left border-b border-line">{t.table.cols.map(h => <th key={h} scope="col" className="px-5 py-2.5 font-medium text-muted">{h}</th>)}</tr></thead>
          <tbody>{t.table.rows.map(r => <tr key={r[0]} className="border-b border-line last:border-0 align-top"><th scope="row" className="px-5 py-3 text-left font-medium">{r[0]}</th><td className="px-5 py-3">{r[1]}</td><td className="px-5 py-3">{r[2]}</td></tr>)}</tbody>
        </table>
      </div>}

      {ex.length > 0 && <Section title={`ECG examples (${ex.length})`}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{ex.map((e, i) => <button key={e.id} onClick={() => setOpen(e)} className="text-left rounded-md border border-line overflow-hidden hover:border-ink/40 transition-colors">
          <div className="paper h-28 overflow-hidden"><img src={imgOf(e.id)} alt={`Example ${i + 1}: ${e.title}`} loading="lazy" className="w-full h-full object-cover object-left-top" /></div>
          <div className="p-3"><p className="text-sm font-medium">Example {i + 1}: {e.title}</p>
            <p className="text-xs text-muted mt-0.5">{e.model ? 'Teaching model' : `Real ECG${e.key.hr ? ` · ${e.key.hr}/min` : ''}${e.age ? ` · ${parseInt(e.age)} y ${e.sex}` : ''}`}</p></div>
        </button>)}</div>
      </Section>}

      {related.length > 0 && <Section title="Related">
        <div className="flex flex-wrap gap-2">{related.map(r => <a key={r.slug} href={`#/library/${r.slug}`} className="chip !h-9 !px-3.5 hover:border-ink/40">{r.title}<ArrowRight size={14} /></a>)}</div>
      </Section>}

      <p className="text-xs text-muted">For education only; follow your local protocols. Real ECGs from PTB-XL and Chapman–Shaoxing (CC BY 4.0, via PhysioNet).</p>

      {open && <div className="fixed inset-0 z-50 bg-ink/50 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
        <div className="bg-card w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-t-lg sm:rounded-lg p-4 md:p-6 flex flex-col gap-3" onClick={e => e.stopPropagation()}>
          <div className="flex items-start justify-between gap-3"><div><p className="eyebrow">{open.model ? 'Teaching model' : 'Real 12-lead ECG'}</p><h2 className="text-xl">{open.title}</h2></div>
            <button onClick={() => setOpen(null)} className="btn-secondary !h-9 !px-3" aria-label="Close" autoFocus><X size={16} /></button></div>
          <EcgViewer src={imgOf(open.id)} alt={open.title} />
          <p className="text-sm">{open.teach}</p>
          <p className="text-xs text-muted font-mono">{[open.key.hr && `Rate ${open.key.hr}/min`, open.key.pr && `PR ${open.key.pr} ms`, open.key.qrs && `QRS ${open.key.qrs} ms`, open.key.qt && `QT ${open.key.qt} ms`, open.key.axis != null && `Axis ${open.key.axis}°`].filter(Boolean).join(' · ')}</p>
          {!open.model && <p className="text-[11px] text-muted">{open.src} record {open.rec.split('/').pop()}. Measurements from the dataset's machine read; allow for small differences from your own calipers.</p>}
        </div>
      </div>}
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card p-5 md:p-6 flex flex-col gap-3"><h2 className="text-xl">{title}</h2>{children}</section>;
}
