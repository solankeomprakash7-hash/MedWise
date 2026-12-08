import * as React from 'react';
import { ArrowLeft, Plus, Eye, EyeOff } from 'lucide-react';
import { DRUGS, ORGS, rating, type OrgId, type Rating } from '../data';
import { findScenario, type Regimen, type Scenario } from '../syndromes';
import { CASES } from '../cases';
import { SOURCES } from '../sources';
import { AwareChip, Dot, Src, useAbx } from '../ui';

/* One syndrome, answer first. The setting picker sits at the top; the chosen setting opens on the regimen
   (or, in test-yourself mode, a prompt to decide before revealing it). The reasoning behind it follows in
   collapsible sections: the organisms and what must be covered, what each regimen covers, the international
   view, things to remember, then patient checks and the 48–72 hour review. */

const orgIndex = (id: OrgId) => ORGS.findIndex(o => o.id === id);
const drug = (id: string) => DRUGS.find(d => d.id === id);
const best = (abx: string[], id: OrgId) => Math.max(0, ...abx.map(a => { const d = drug(a); return d ? rating(d, orgIndex(id)) : 0; })) as Rating;
const regimenName = (abx: string[]) => abx.map(a => drug(a)?.name ?? a).join(' + ');

function Drugs({ abx, text = '' }: { abx: string[]; text?: string }) {
  // polymyxin B shares the colistin record (same spectrum, both Reserve); show the name the regimen uses
  const label = (id: string, name: string) => id === 'colistin' && /polymyxin b/i.test(text) ? 'Polymyxin B' : name;
  const ds = abx.map(drug).filter(Boolean);
  if (!ds.length) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5" aria-label="Drugs and WHO AWaRe group">
      {ds.map(d => <li key={d!.id} className="inline-flex items-center gap-1.5 text-[13px] text-muted">{label(d!.id, d!.name)}<AwareChip a={d!.aware} /></li>)}
    </ul>
  );
}

function RegimenList({ label, items }: { label: string; items: Regimen[] }) {
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {items.map(r => <li key={r.text} className="abx-reg"><p className="text-[15px] font-medium">{r.text}</p><Drugs abx={r.abx} text={r.text} /></li>)}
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
    ...(c.add ?? []).filter(r => r.abx.length).map(r => [`If ${r.when.charAt(0).toLowerCase()}${r.when.slice(1)}`.slice(0, 60), [...base.abx, ...r.abx], r.text, `${base.name ?? regimenName(base.abx)} + ${regimenName(r.abx)}`] as [string, string[], string, string]),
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

function Why({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return <details className="abx-why" open={open}><summary>{title}</summary><div>{children}</div></details>;
}

/* Patient checks: what the data can say honestly. Kidney dose flags come from each drug's record; doses are in ICMR 2019 Table 14.1. */
function PatientChecks({ c }: { c: Scenario }) {
  const all = [...c.first, ...(c.alt ?? []), ...(c.add ?? [])];
  // polymyxin B shares the colistin record for spectrum, but unlike colistin it needs no kidney dose change
  const polyB = all.some(r => /polymyxin b/i.test(r.text));
  const ids = [...new Set(all.flatMap(r => r.abx))].filter(id => !(polyB && id === 'colistin'));
  const ds = ids.map(drug).filter(Boolean).map(d => d!);
  const renal = ds.filter(d => d.renal.startsWith('Yes')), noRenal = ds.filter(d => d.renal.startsWith('No'));
  const other = ds.filter(d => !d.renal.startsWith('Yes') && !d.renal.startsWith('No'));
  const doxy = ids.includes('doxycycline');
  return (
    <ul className="flex flex-col gap-3 text-[15px] max-w-[72ch]">
      <li><span className="font-medium">Kidneys.</span> {renal.length ? <>Adjust the dose to creatinine clearance for {renal.map(d => d.name).join(', ')}.</> : 'None of these drugs needs a kidney dose change.'}
        {noRenal.length > 0 && renal.length > 0 && <> No change for {noRenal.map(d => d.name).join(', ')}{polyB && ', polymyxin B'}.</>}
        {other.map(d => <React.Fragment key={d.id}> {d.name}: {d.renal.charAt(0).toLowerCase() + d.renal.slice(1)}.</React.Fragment>)}
        {' '}Doses by kidney function: <a className="link" href={SOURCES.icmr2019.url} target="_blank" rel="noopener">ICMR 2019, Table 14.1</a>.</li>
      {doxy && <li><span className="font-medium">Pregnancy.</span> Doxycycline is contraindicated in pregnancy and in children under 8 (ICMR 2019): choose the alternative.</li>}
      <li><span className="font-medium">Allergy, local resistance, recent antibiotics.</span> Use the alternatives listed, and let your hospital antibiogram override these empiric choices where it differs.</li>
    </ul>
  );
}

export default function SyndromePage({ sid, cid }: { sid: string; cid?: string }) {
  const { s, c } = findScenario(sid, cid);
  const { p, update } = useAbx();
  const [test, setTest] = React.useState(() => sessionStorage.getItem('abx-test') === '1');
  const [shown, setShown] = React.useState(false);
  const key = s && c ? `${s.id}/${c.id}` : '';
  React.useEffect(() => { setShown(false); if (key && !p.seen.includes(key)) update(x => ({ ...x, seen: [...x.seen, key] })); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!s || !c) return <div className="card p-8"><p>That syndrome was not found.</p><a className="link mt-3" href="#/learn">See all syndromes</a></div>;
  const cases = CASES.filter(x => x.syndrome === s.id);
  const toggleTest = () => { const v = !test; setTest(v); setShown(false); try { sessionStorage.setItem('abx-test', v ? '1' : '0'); } catch { /* blocked */ } };
  const hide = test && !shown;

  return (
    <article className="flex flex-col gap-6">
      <div>
        <a href="#/learn" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"><ArrowLeft size={16} aria-hidden />All syndromes</a>
        <p className="eyebrow eyebrow-dot mt-5">{s.system}</p>
        <h1 className="mt-2 text-3xl md:text-[40px] leading-tight max-w-3xl">{s.name}</h1>
        <p className="mt-3 text-muted max-w-[62ch]">{s.blurb}</p>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <nav className="flex flex-wrap gap-2" aria-label="Setting">
          {s.scenarios.map(x => (
            <a key={x.id} href={`#/s/${s.id}/${x.id}`} aria-current={x.id === c.id ? 'page' : undefined} className="abx-toggle">{x.label}</a>
          ))}
        </nav>
        <button type="button" onClick={toggleTest} aria-pressed={test} className="abx-toggle gap-1.5">
          {test ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}Test yourself
        </button>
      </div>

      <section className="card px-5 md:px-6 pt-5 md:pt-6 pb-1 mw-rise" key={c.id} aria-labelledby="sc-h">
        <h2 id="sc-h" className="text-[22px] leading-snug">{c.title}</h2>
        <p className="mt-1.5 text-[15px] text-muted max-w-[70ch]">{c.who}</p>

        {hide ? (
          <div className="abx-hidden mt-5">
            <p className="font-medium">What would you start, and what must it cover?</p>
            <p className="mt-1 text-sm text-muted">Decide, then check.</p>
            <button type="button" className="btn-primary mt-4" onClick={() => setShown(true)}>Show the answer</button>
          </div>
        ) : (
          <div className="abx-answer mt-5 p-4 md:p-5 flex flex-col gap-4">
            <div>
              <p className="eyebrow">Must cover</p>
              {c.mustCover.length
                ? <div className="mt-2 flex flex-wrap gap-2">{c.mustCover.map(id => <span key={id} className="chip-accent" title={ORGS[orgIndex(id)].detail}>{ORGS[orgIndex(id)].name}</span>)}</div>
                : <p className="mt-1 text-[15px]">Salmonella Typhi and Paratyphi.</p>}
            </div>
            <RegimenList label="Start with" items={c.first} />
            {c.alt && <RegimenList label="Or" items={c.alt} />}
            {c.add?.map(a => (
              <div key={a.when} className="abx-reg flex gap-3">
                <Plus size={18} className="text-accent-ink shrink-0 mt-0.5" aria-hidden />
                <div><p className="text-sm font-medium text-muted">{a.when}</p><p className="text-[15px] mt-0.5">{a.text}</p><Drugs abx={a.abx} text={a.text} /></div>
              </div>
            ))}
            {c.duration && <p className="text-[15px]"><span className="font-medium">Duration:</span> {c.duration}</p>}
            <p className="text-sm text-muted flex flex-wrap items-center gap-1.5">Source: {c.src.map(x => <Src key={x} id={x} />)}</p>
          </div>
        )}

        <div className="mt-5">
          <Why title="Why: the likely organisms" open={!hide}>
            <ul className="grid gap-2 sm:grid-cols-2">
              {c.organisms.map(o => (
                <li key={o.name} className="text-[15px]">
                  <span className="font-medium">{o.name}</span>
                  {o.note && <span className="block text-sm text-muted">{o.note}</span>}
                </li>
              ))}
            </ul>
          </Why>
          {!hide && (
            <Why title="What each regimen covers" open>
              <CoverGrid c={c} />
              <p className="mt-2 text-sm text-muted">Shaded columns must be covered by the first dose. Solid dot usually active, half dot variable, dash not active, before local resistance. Full table: <a className="link" href="#/spectrum">Spectrum</a>.</p>
            </Why>
          )}
          {c.intl && (
            <Why title="The international view">
              <ul className="flex flex-col gap-1.5 list-disc pl-5 text-[15px] max-w-[72ch]">{c.intl.points.map(t => <li key={t}>{t}</li>)}</ul>
              <p className="mt-2 text-sm text-muted flex items-center gap-1.5">Source: <Src id={c.intl.src} /></p>
            </Why>
          )}
          <Why title="Remember">
            <ul className="flex flex-col gap-1.5 text-[15px] max-w-[72ch]">{c.pearls.map(t => <li key={t} className="abx-pearl">{t}</li>)}</ul>
          </Why>
          {!hide && <Why title="Check the patient"><PatientChecks c={c} /></Why>}
        </div>
      </section>

      <section className="card px-5 md:px-6 pb-1" aria-label="About this syndrome">
        <Why title={`How to think about ${s.name.toLowerCase().replace(/^acute /, '')}`}>
          <ol className="flex flex-col gap-2.5 list-decimal pl-5 text-[15px] marker:text-accent-ink marker:font-mono max-w-[75ch]">
            {s.reasoning.map(t => <li key={t}>{t}</li>)}
          </ol>
        </Why>
        <Why title="At 48–72 hours">
          <ul className="flex flex-col gap-2 list-disc pl-5 text-[15px] max-w-[75ch]">{s.review.map(t => <li key={t}>{t}</li>)}</ul>
        </Why>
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
