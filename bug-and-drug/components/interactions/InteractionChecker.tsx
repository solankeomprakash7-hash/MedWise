'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { X } from 'lucide-react';

type Drug = { id: string; name: string; lines: string[]; sources: string[] };
type Hit = { drug: Drug; other: string; line: string };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// "Amoxicillin-clavulanate" also matches "amoxicillin"; short words are skipped so "and" never matches.
const words = (name: string) => [norm(name), ...norm(name).split(' ').filter((w) => w.length > 4)];

export function InteractionChecker({ drugs }: { drugs: Drug[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const byName = useMemo(() => new Map(drugs.map((d) => [norm(d.name), d])), [drugs]);
  const suggestions = q.trim().length < 2 ? [] : drugs.filter((d) => norm(d.name).includes(norm(q)) && !picked.includes(d.name)).slice(0, 6);
  const add = (name: string) => { const n = name.trim(); if (n && !picked.some((p) => norm(p) === norm(n))) setPicked([...picked, n]); setQ(''); };

  const { hits, qt } = useMemo(() => {
    const hits: Hit[] = [];
    const abx = picked.map((p) => byName.get(norm(p))).filter(Boolean) as Drug[];
    for (const d of abx) for (const other of picked) {
      if (norm(other) === norm(d.name)) continue;
      for (const line of d.lines) if (words(other).some((w) => norm(line).includes(w))) hits.push({ drug: d, other, line });
    }
    const qt = abx.filter((d) => d.lines.some((l) => /\bQT/.test(l)));
    return { hits, qt: qt.length > 1 ? qt : [] };
  }, [picked, byName]);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
      <div>
        <label className="font-semibold" htmlFor="ix-q">Add a medicine</label>
        <form onSubmit={(e) => { e.preventDefault(); add(suggestions[0]?.name ?? q); }} className="mt-2 flex gap-2">
          <input id="ix-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. clarithromycin, warfarin" autoComplete="off"
            className="min-h-12 w-full rounded-[10px] border border-rule-strong bg-paper px-3 text-[1.0625rem] outline-none focus:border-ink" />
          <button className="min-h-12 rounded-[10px] bg-ink px-4 font-semibold text-cream">Add</button>
        </form>
        {suggestions.length > 0 && (
          <ul className="mt-1 overflow-hidden rounded-[10px] border border-rule bg-cream-raised">
            {suggestions.map((d) => <li key={d.id}><button type="button" onClick={() => add(d.name)} className="block min-h-11 w-full px-3 text-left hover:bg-paper">{d.name}</button></li>)}
          </ul>
        )}
        <p className="mt-2 text-[0.875rem] text-muted">Antibiotics come from our drug pages. Other medicines (warfarin, statins, SSRIs…) can be typed in.</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {picked.map((p) => (
            <li key={p} className="inline-flex min-h-10 items-center gap-1 rounded-full border border-rule-strong bg-cream-raised pl-3 pr-1 text-[0.9375rem]">
              {p}{byName.has(norm(p)) && <span className="label ml-1 !text-[0.625rem] text-red">abx</span>}
              <button type="button" aria-label={`Remove ${p}`} onClick={() => setPicked(picked.filter((x) => x !== p))} className="grid size-8 place-items-center rounded-full hover:bg-paper"><X className="size-4" /></button>
            </li>
          ))}
        </ul>
      </div>

      <div aria-live="polite">
        {picked.length < 2 ? (
          <p className="rounded-[14px] border border-dashed border-rule-strong p-5 text-ink-soft">Add at least two medicines, with at least one antibiotic.</p>
        ) : (
          <>
            <h2 className="font-title text-[1.5rem] font-extrabold">{hits.length + (qt.length ? 1 : 0) ? 'Interactions found' : 'No listed interaction'}</h2>
            <ul className="mt-3 space-y-3">
              {qt.length > 0 && (
                <li className="rounded-[14px] border border-red/40 bg-red-wash p-4">
                  <p className="font-semibold">QT prolongation: {qt.map((d) => d.name).join(' + ')}</p>
                  <p className="mt-1 text-[0.9375rem] text-ink-soft">Each of these is listed as adding QT risk. Check an ECG, potassium and magnesium, or choose another drug.</p>
                </li>
              )}
              {hits.map((h, i) => (
                <li key={i} className="rounded-[14px] border border-gold/50 bg-gold-wash p-4">
                  <p className="label !text-[0.6875rem] text-gold-ink"><Link href={`/reference/drugs/${h.drug.id}`} className="underline underline-offset-2">{h.drug.name}</Link> + {h.other}</p>
                  <p className="mt-1">{h.line}</p>
                  <p className="mt-1 text-[0.8125rem] text-muted">Sources: {h.drug.sources.join(', ')}</p>
                </li>
              ))}
            </ul>
            {!hits.length && !qt.length && <p className="mt-2 text-ink-soft">Our sources list no interaction between these. That is not proof of safety: check the full label or a pharmacist.</p>}
          </>
        )}
      </div>
    </div>
  );
}
