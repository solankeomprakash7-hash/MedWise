'use client';
/* The drug library: find a drug by name or class, find it by patient, or open everything about one drug. */
import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import type { Drug, Htn } from '@/lib/htn';
import { Glow } from '../GlanceCard';
import { cx } from '../ui';

type Props = { classes: Htn['drugs']; patients: Htn['patients']; onOpen: (id: string) => void };

/** Two or three equal choices that swap the view below them. */
export function Switch<T extends string>({ label, options, value, onPick }: { label: string; options: { id: T; label: string }[]; value: T; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="mt-4 flex gap-1.5">
      {options.map((o) => <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onPick(o.id)} className={cx('min-h-11 flex-1 rounded-xl border px-2', value === o.id ? 'border-agar font-semibold text-agar' : 'border-bench-rule text-bench-muted hover:text-bench-ink')}>{o.label}</button>)}
    </div>
  );
}

export function Drugs({ classes, patients, onOpen }: Props) {
  const [by, setBy] = useState<'drug' | 'patient'>('drug');
  const [letter, setLetter] = useState(classes[0].id);
  const [find, setFind] = useState('');
  const c = classes.find((x) => x.id === letter)!;
  const word = find.trim().toLowerCase();
  const all = classes.flatMap((x) => x.items);
  const hits = word ? all.filter((d) => `${d.n} ${d.best.join(' ')} ${d.pick}`.toLowerCase().includes(word)) : c.items;
  const names = Object.fromEntries(all.map((d) => [d.id, d.n]));
  return (
    <>
      <h1 className="font-title text-4xl leading-none">Know your drugs</h1>
      <Switch label="Find by" value={by} onPick={setBy} options={[{ id: 'drug', label: 'By drug' }, { id: 'patient', label: 'By patient' }]} />
      {by === 'drug' ? (
        <>
          <label className="relative mt-3 block">
            <span className="sr-only">Search drugs</span>
            <Search className="absolute left-4 top-3.5 size-5 text-bench-muted" aria-hidden />
            <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Drug or problem, such as gout" className="h-12 w-full rounded-xl border border-bench-rule bg-bench-raised pl-12 pr-4 text-bench-ink placeholder:text-bench-muted focus-visible:border-agar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agar" />
          </label>
          {!word && (
            <>
              <div role="group" aria-label="Class" className="mt-3 grid grid-cols-5 gap-2">
                {classes.map((x) => <button key={x.id} type="button" aria-pressed={x.id === letter} aria-label={x.name} onClick={() => setLetter(x.id)} className={cx('h-14 rounded-2xl border font-title text-3xl', x.id === letter ? 'border-agar bg-agar text-ink' : 'border-bench-rule bg-bench-raised hover:border-agar')}>{x.id}</button>)}
              </div>
              <h2 className="mt-6 font-title text-2xl">{c.name}</h2>
              <p className="mt-1 max-w-2xl text-lg leading-relaxed">{c.how}</p>
              <p className="mt-3 rounded-xl border border-[#ff8f97]/60 bg-[#ff8f97]/10 px-4 py-3"><b className="font-semibold">Never: </b>{c.never}.</p>
            </>
          )}
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {hits.map((d) => (
              <li key={d.id}>
                <button type="button" onClick={() => onOpen(d.id)} className="flex h-full w-full items-center justify-between gap-3 rounded-2xl border border-bench-rule bg-bench-raised px-4 py-3 text-left hover:border-agar">
                  <span><b className="text-lg font-semibold">{d.n}</b><span className="block leading-snug text-bench-muted">{d.pick}</span></span>
                  <ArrowRight className="size-5 shrink-0 text-bench-muted" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          {!hits.length && <p className="mt-4 text-bench-muted">Nothing found for “{find.trim()}”. Try a class or a condition.</p>}
        </>
      ) : (
        <ul className="mt-4 grid items-start gap-2.5 lg:grid-cols-2">
          {patients.map((p) => (
            <li key={p.who}>
              <details className="rounded-2xl border border-bench-rule bg-bench-raised open:border-agar">
                <summary className="cursor-pointer list-none px-4 py-3 [&::-webkit-details-marker]:hidden"><span className="block text-bench-muted">{p.who}</span><b className="text-lg font-semibold leading-snug">{p.first}</b></summary>
                <div className="space-y-2 px-4 pb-4 text-[1.0625rem]">
                  <p><b className="font-semibold text-[#7fd6a3]">Why: </b>{p.why}</p><p><b className="font-semibold text-agar">Add next: </b>{p.next}</p><p><b className="font-semibold text-[#ff8f97]">Avoid: </b>{p.avoid}</p>
                  <div className="flex flex-wrap gap-2 pt-1">{p.drugs.map((d) => <button key={d} type="button" onClick={() => onOpen(d)} className="min-h-11 rounded-xl border border-bench-rule px-3 hover:border-agar">{names[d]}</button>)}</div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Tile({ title, tone, wide, children }: { title: string; tone?: string; wide?: boolean; children: ReactNode }) {
  return <section className={cx('rounded-2xl border border-bench-rule bg-bench-raised px-4 py-3.5', wide && 'sm:col-span-2')}><h2 className={cx('font-semibold', tone ?? 'text-bench-muted')}>{title}</h2><div className="mt-1.5 text-[1.0625rem] leading-relaxed">{children}</div></section>;
}
const Bullets = ({ items }: { items: string[] }) => <ul className="space-y-1">{items.map((t) => <li key={t} className="flex gap-2.5"><span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-current opacity-50" aria-hidden />{t}</li>)}</ul>;

export function DrugPage({ classes, patients, id, onOpen, onBack }: Props & { id: string; onBack: () => void }) {
  const c = classes.find((x) => x.items.some((d) => d.id === id))!;
  const d: Drug = c.items.find((x) => x.id === id)!;
  const used = patients.filter((p) => p.drugs.includes(id));
  // Facts true of the whole class are shown on every drug, except in the mixed last group, where they differ.
  const shared = c.id !== '+';
  const notThiazide = ['torsemide', 'furosemide', 'spironolactone', 'eplerenone', 'amiloride'].includes(id);
  const saver = ['spironolactone', 'eplerenone', 'amiloride'].includes(id);
  const avoid = [...(d.avoid ?? []), ...(shared ? c.avoid.filter((a) => !(notThiazide && /thiazide|Low potassium/.test(a))) : [])];
  const mix = [...(d.mix ?? []), ...(shared ? c.mix.filter((m) => !(saver && /falls|is low/.test(m))) : [])];
  const at = c.items.indexOf(d);
  const next = c.items[(at + 1) % c.items.length];
  return (
    <>
      <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-2 text-bench-muted hover:text-bench-ink"><ArrowLeft className="size-5" aria-hidden />All drugs</button>
      <Glow className="mt-2 !p-5">
        <p className="text-bench-muted">{c.name}</p>
        <h1 className="mt-1 font-title text-[clamp(2rem,9vw,3rem)] leading-none">{d.n}</h1>
        <p className="mt-3 text-xl text-agar">{d.pick}</p>
        <dl className="mt-4 grid gap-3 border-t border-bench-rule pt-4 sm:grid-cols-2">
          <div><dt className="text-bench-muted">Dose</dt><dd className="text-lg font-semibold">{d.dose}</dd></div>
          {d.start !== '—' && <div><dt className="text-bench-muted">Start with</dt><dd className="text-lg font-semibold">{d.start}</dd></div>}
        </dl>
      </Glow>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Tile title="How it works" wide>{d.how}{shared && !notThiazide && <p className="mt-1.5 text-bench-muted">{c.how}</p>}</Tile>
        <Tile title="Best for" tone="text-[#7fd6a3]"><Bullets items={d.best} /></Tile>
        <Tile title="Do not give" tone="text-[#ff8f97]"><Bullets items={avoid.length ? avoid : c.avoid} /></Tile>
        {d.vs && <Tile title="Why this one?" tone="text-agar" wide>{d.vs}</Tile>}
        <Tile title="Side effects" tone="text-[#f0c265]"><Bullets items={d.effects} /></Tile>
        <Tile title="Check"><Bullets items={c.id === 'C' ? [id === 'diltiazem' || id === 'verapamil' ? 'Pulse and ECG before starting' : 'Ankles and gums at each visit'] : saver ? ['Potassium and creatinine before starting', 'Potassium again at 1 and 4 weeks'] : c.check} /></Tile>
        {mix.length > 0 && <Tile title="Does not mix with"><Bullets items={id === 'amlodipine' || c.id !== 'C' ? mix : d.mix ?? ['Nothing specific in our sources. Check the label']} /></Tile>}
        {(d.lasts || d.leaves) && <Tile title="In the body">{d.lasts && <p>Half-life: {d.lasts.charAt(0).toLowerCase() + d.lasts.slice(1)}</p>}{d.leaves && <p>Leaves: {d.leaves.charAt(0).toLowerCase() + d.leaves.slice(1)}</p>}</Tile>}
        {(d.preg || c.id === 'A' || c.id === 'D') && <Tile title="Pregnancy">{d.preg ?? (c.id === 'A' ? 'Never. Stop it when pregnancy is planned.' : 'Do not start it for BP.')}</Tile>}
        {d.proof && <Tile title="Proof">{d.proof}</Tile>}
        {shared && <Tile title="Tell the patient" wide>{saver ? 'No potassium tablets or salt substitutes. Weakness or palpitations? Come for a blood test.' : c.tell}</Tile>}
        {used.length > 0 && <Tile title="Where it fits" wide><Bullets items={used.map((p) => `${p.who}: ${p.first}`)} /></Tile>}
      </div>
      <button type="button" onClick={() => onOpen(next.id)} className="mt-5 flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-xl bg-agar px-4 text-lg font-semibold text-ink">Next: {next.n} <ArrowRight className="size-5 shrink-0" aria-hidden /></button>
    </>
  );
}
