import * as React from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { DRUGS, ORGS, rating, type OrgId, type Rating } from '../data';
import { findScenario, type Regimen, type Scenario } from '../syndromes';
import { CASES } from '../cases';
import { Dot, Src, useAbx } from '../ui';

/* One syndrome: what to learn first, the settings as tabs, and for the chosen setting the full chain
   (who → organisms → must cover → regimen → why it works → international view → pearls), then the review. */

const orgIndex = (id: OrgId) => ORGS.findIndex(o => o.id === id);
const drug = (id: string) => DRUGS.find(d => d.id === id);
const best = (abx: string[], id: OrgId) => Math.max(0, ...abx.map(a => { const d = drug(a); return d ? rating(d, orgIndex(id)) : 0; })) as Rating;
const regimenName = (abx: string[]) => abx.map(a => drug(a)?.name ?? a).join(' + ');

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[2rem_1fr] gap-x-3 py-5 border-b border-line last:border-b-0">
      <span className="font-mono text-accent-ink text-sm leading-7">{String(n).padStart(2, '0')}</span>
      <div className="min-w-0"><h3 className="text-[17px] leading-7">{title}</h3><div className="mt-2">{children}</div></div>
    </div>
  );
}

function RegimenList({ label, items }: { label: string; items: Regimen[] }) {
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {items.map(r => <li key={r.text} className="rounded-md border border-line bg-card px-3.5 py-2.5 text-[15px]">{r.text}</li>)}
      </ul>
    </div>
  );
}

function CoverGrid({ c }: { c: Scenario }) {
  const cols = ORGS.map(o => o.id).filter(id => c.mustCover.includes(id) || c.organisms.some(o => o.org === id) || c.add?.some(x => x.covers?.includes(id))) as OrgId[];
  // [kind, drugs, tooltip, name]; an addition is shown on top of the first first-line regimen
  const base = c.first[0];
  const rows: [string, string[], string, string][] = [
    ...c.first.map(r => ['First line', r.abx, r.text, r.name ?? regimenName(r.abx)] as [string, string[], string, string]),
    ...(c.alt ?? []).map(r => ['Alternative', r.abx, r.text, r.name ?? regimenName(r.abx)] as [string, string[], string, string]),
    ...(c.add ?? []).map(r => [`If ${r.when.charAt(0).toLowerCase()}${r.when.slice(1)}`.slice(0, 60), [...base.abx, ...r.abx], r.text, `${base.name ?? regimenName(base.abx)} + ${regimenName(r.abx)}`] as [string, string[], string, string]),
  ].filter(r => r[1].length);
  if (!cols.length) return <p className="text-sm text-muted">The organisms here (Salmonella) are not among the spectrum table's groups; follow the regimen and the culture susceptibility.</p>;
  return (
    <div className="overflow-x-auto -mx-1 px-1">
      <table className="abx-cover">
        <caption className="sr-only">Activity of each regimen against the organism groups in this setting</caption>
        <thead><tr>
          <th scope="col" className="text-left">Regimen</th>
          {cols.map(id => { const o = ORGS[orgIndex(id)]; const must = c.mustCover.includes(id);
            return <th key={id} scope="col" className={must ? 'is-must' : undefined} title={o.detail}>{o.short}{must && <span className="sr-only"> (must cover)</span>}</th>; })}
        </tr></thead>
        <tbody>
          {rows.map(([kind, abx, text, name], i) => {
            const gaps = c.mustCover.filter(id => best(abx, id) === 0);
            return (
              <tr key={i}>
                <th scope="row" className="text-left">
                  <span className={`block text-[12px] text-muted font-medium ${kind.startsWith('If') ? '' : 'uppercase tracking-[.08em]'}`}>{kind.startsWith('If') && kind.length >= 60 ? kind + '…' : kind}</span>
                  <span className="block font-medium" title={text}>{name}</span>
                  {gaps.length > 0 && <span className="block text-[12px] text-muted mt-0.5">Misses {gaps.map(g => ORGS[orgIndex(g)].name).join(', ')}</span>}
                </th>
                {cols.map(id => <td key={id} className={c.mustCover.includes(id) ? 'is-must' : undefined}><Dot r={best(abx, id)} org={ORGS[orgIndex(id)].name} /></td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function SyndromePage({ sid, cid }: { sid: string; cid?: string }) {
  const { s, c } = findScenario(sid, cid);
  const { p, update } = useAbx();
  const key = s && c ? `${s.id}/${c.id}` : '';
  React.useEffect(() => { if (key && !p.seen.includes(key)) update(x => ({ ...x, seen: [...x.seen, key] })); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!s || !c) return <div className="card p-8"><p>That syndrome was not found.</p><a className="link mt-3" href="#/learn">See all syndromes</a></div>;
  const cases = CASES.filter(x => x.syndrome === s.id);

  return (
    <article className="flex flex-col gap-8">
      <div>
        <a href="#/learn" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"><ArrowLeft size={16} aria-hidden />All syndromes</a>
        <p className="eyebrow eyebrow-dot mt-5">{s.system}</p>
        <h1 className="mt-2 text-3xl md:text-[44px] leading-tight max-w-3xl">{s.name}</h1>
        <p className="mt-3 text-muted max-w-[62ch]">{s.blurb}</p>
      </div>

      <section className="card p-5 md:p-6" aria-labelledby="learn-first">
        <h2 id="learn-first" className="text-[20px]">The reasoning to learn first</h2>
        <ol className="mt-3 flex flex-col gap-2.5 list-decimal pl-5 text-[15px] marker:text-accent-ink marker:font-mono max-w-[75ch]">
          {s.reasoning.map(t => <li key={t}>{t}</li>)}
        </ol>
      </section>

      <section aria-labelledby="setting-h">
        <h2 id="setting-h" className="text-[20px]">Choose the setting</h2>
        <nav className="mt-3 flex flex-wrap gap-2" aria-label="Settings">
          {s.scenarios.map(x => (
            <a key={x.id} href={`#/s/${s.id}/${x.id}`} aria-current={x.id === c.id ? 'page' : undefined} className="abx-toggle">{x.label}</a>
          ))}
        </nav>

        <div className="card mt-4 px-5 md:px-6 py-1 mw-rise" key={c.id}>
          <Step n={1} title={c.title}><p className="text-[15px] text-muted max-w-[70ch]">{c.who}</p></Step>
          <Step n={2} title="Likely organisms">
            <ul className="grid gap-2 sm:grid-cols-2">
              {c.organisms.map(o => (
                <li key={o.name} className="text-[15px]">
                  <span className="font-medium">{o.name}</span>
                  {o.note && <span className="block text-sm text-muted">{o.note}</span>}
                </li>
              ))}
            </ul>
          </Step>
          <Step n={3} title="What the first dose must cover">
            {c.mustCover.length
              ? <div className="flex flex-wrap gap-2">{c.mustCover.map(id => <span key={id} className="chip-accent" title={ORGS[orgIndex(id)].detail}>{ORGS[orgIndex(id)].name}</span>)}</div>
              : <p className="text-[15px] text-muted">Salmonella Typhi and Paratyphi: chosen by the drugs that reach intracellular Salmonella and by local resistance.</p>}
          </Step>
          <Step n={4} title="The regimen">
            <div className="flex flex-col gap-4">
              <RegimenList label="First line" items={c.first} />
              {c.alt && <RegimenList label="Alternatives" items={c.alt} />}
              {c.add?.map(a => (
                <div key={a.when} className="rounded-md border border-line-strong bg-card px-3.5 py-3 flex gap-3">
                  <Plus size={18} className="text-accent-ink shrink-0 mt-0.5" aria-hidden />
                  <div><p className="text-sm font-medium">{a.when}</p><p className="text-[15px] mt-0.5">{a.text}</p></div>
                </div>
              ))}
              {c.duration && <p className="text-[15px]"><span className="font-medium">Duration:</span> {c.duration}</p>}
              <p className="text-sm text-muted flex flex-wrap items-center gap-1.5">Source: {c.src.map(x => <Src key={x} id={x} />)}</p>
            </div>
          </Step>
          <Step n={5} title="Why it works: what each regimen covers">
            <CoverGrid c={c} />
            <p className="mt-2 text-sm text-muted">Highlighted columns are the groups the first dose must cover. Ratings are usual activity before local resistance; see the <a className="link" href="#/spectrum">spectrum table</a>.</p>
          </Step>
          {c.intl && (
            <Step n={6} title="The international view">
              <ul className="flex flex-col gap-1.5 list-disc pl-5 text-[15px] max-w-[72ch]">{c.intl.points.map(t => <li key={t}>{t}</li>)}</ul>
              <p className="mt-2 text-sm text-muted flex items-center gap-1.5">Source: <Src id={c.intl.src} /></p>
            </Step>
          )}
          <Step n={c.intl ? 7 : 6} title="Remember">
            <ul className="flex flex-col gap-1.5 text-[15px] max-w-[72ch]">{c.pearls.map(t => <li key={t} className="abx-pearl">{t}</li>)}</ul>
          </Step>
        </div>
      </section>

      <section className="card p-5 md:p-6" aria-labelledby="review-h">
        <h2 id="review-h" className="text-[20px]">At 48–72 hours</h2>
        <ul className="mt-3 flex flex-col gap-2 list-disc pl-5 text-[15px] max-w-[75ch]">{s.review.map(t => <li key={t}>{t}</li>)}</ul>
      </section>

      {cases.length > 0 && (
        <a href={`#/practise/${s.id}`} className="card p-5 md:p-6 flex flex-wrap items-center justify-between gap-3">
          <div><p className="eyebrow">Practise</p><p className="mt-1 text-[18px] font-medium">{cases.length} {cases.length === 1 ? 'case' : 'cases'} on {s.name.toLowerCase()}</p></div>
          <span className="btn-secondary btn-arrow">Try them</span>
        </a>
      )}
    </article>
  );
}
