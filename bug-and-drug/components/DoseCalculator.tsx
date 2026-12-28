'use client';
/* Dose calculator on every drug page: weight for mg/kg doses, creatinine for the kidney range.
   Only arithmetic on the page's own cited text. Nothing typed here is saved or sent. */
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { Calculator } from 'lucide-react';
import { crcl, pickBands, shareOf, weightLines, type Band } from '@/lib/adultCalc';
import { cx } from '@/components/ui';
import { usePlan } from '@/lib/plan';

type Dose = { setting: string; dose: string };
const within = (s: string, lo: number, hi: number) => { const n = Number(s); return s.trim() && n >= lo && n <= hi ? n : 0; };

/** Top-of-page shortcut to the calculator, for members (it sits inside the paid part). */
export function CalcJump() {
  return usePlan().pro ? <a href="#calc" className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-bench-rule px-5 text-[1.0625rem] font-semibold text-bench-ink hover:border-agar hover:text-agar"><Calculator className="size-4" aria-hidden /> Dose calculator</a> : null;
}

export function DoseCalculator({ name, doses, bands, renal, sources }: { name: string; doses: Dose[]; bands: Band[]; renal?: string; sources: string }) {
  const [v, setV] = useState({ age: '', kg: '', cr: '', cm: '' });
  const [sex, setSex] = useState<'m' | 'f' | ''>('');
  const [dialysis, setDialysis] = useState(false);
  // A link to #calc from Ward mode: this part appears only after the plan check, so the browser cannot jump there itself.
  useEffect(() => { if (location.hash === '#calc') setTimeout(() => document.getElementById('calc')?.scrollIntoView(), 300); }, []);
  const age = within(v.age, 18, 110), kg = within(v.kg, 25, 250), cr = within(v.cr, 0.2, 20), cm = within(v.cm, 120, 220);
  const child = !!v.age.trim() && Number(v.age) < 18;
  const cl = age && kg && cr && sex && !dialysis ? crcl({ age, kg, creatinine: cr, female: sex === 'f', cm: cm || undefined }) : null;
  const byWeight = doses.map((d) => ({ ...d, lines: weightLines(d.dose, kg || 1) })).filter((d) => d.lines.length);
  const fixed = doses.filter((d) => !weightLines(d.dose, 1).length);
  const plain = /^No adjustment/.test(renal ?? '');

  const field = (k: keyof typeof v, label: string, unit: string, hint: string, ok: number) => {
    const bad = !!v[k].trim() && !ok && !(k === 'age' && child);
    return (
      <label className="block">
        <span className="block text-[0.9375rem] font-semibold">{label} <span className="font-normal text-muted">{unit}</span></span>
        <input inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value.replace(',', '.').replace(/[^\d.]/g, '') })} aria-invalid={bad}
          className={cx('mt-1 min-h-12 w-full rounded-[10px] border-2 bg-cream-raised px-3 text-[1.125rem]', bad ? 'border-red' : 'border-rule-strong focus:border-marker')} />
        {bad && <span className="mt-1 block text-[0.8125rem] leading-snug text-red">{hint}</span>}
      </label>
    );
  };
  const toggle = (on: boolean, label: string, set: () => void) => <button type="button" aria-pressed={on} onClick={set} className={cx('min-h-12 min-w-0 flex-1 rounded-[10px] border-2 px-1 font-semibold text-[0.9375rem]', on ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-cream-raised')}>{label}</button>;
  const box = (title: string, body: ReactNode) => <div className="rounded-[12px] border border-rule-strong bg-cream-raised p-4"><h3 className="label !text-[0.75rem] text-marker">{title}</h3><div className="mt-2">{body}</div></div>;

  const weightRow = (d: (typeof byWeight)[number], i: number) => (
    <li key={i} className="border-b border-rule pb-3 last:border-0 last:pb-0">
      <p className="text-[0.875rem] text-muted">{d.setting}</p>
      <p className="leading-snug">{d.dose}</p>
      {kg > 0 && d.lines.map((l, j) => <Line key={j} {...l} />)}
    </li>
  );

  return (
    <div>
      <div className="grid max-w-xl grid-cols-2 gap-3">
        {field('age', 'Age', 'years', 'Adults only: 18 to 110.', age)}
        <div role="group" aria-label="Sex"><span className="block text-[0.9375rem] font-semibold">Sex</span><div className="mt-1 flex gap-2">{toggle(sex === 'm', 'Male', () => setSex('m'))}{toggle(sex === 'f', 'Female', () => setSex('f'))}</div></div>
        {field('kg', 'Weight', 'kg', 'Between 25 and 250 kg.', kg)}
        {field('cr', 'Creatinine', 'mg/dL', 'In mg/dL, 0.2 to 20. For µmol/L, divide by 88.4.', cr)}
      </div>
      <div className="mt-3 grid max-w-xl grid-cols-2 items-end gap-3">
        {field('cm', 'Height', 'cm, if obese', 'Between 120 and 220 cm.', cm)}
        <label className="flex min-h-12 cursor-pointer items-center gap-2.5 text-[0.9375rem] font-semibold"><input type="checkbox" checked={dialysis} onChange={(e) => setDialysis(e.target.checked)} className="size-5 shrink-0 accent-[#5b47d6]" /> On dialysis</label>
      </div>

      {child ? (
        <p className="mt-4 rounded-[12px] border border-gold bg-gold-wash/60 p-4">This calculator is for adults. For under 18s use the <Link href="/paediatrics" className="font-semibold text-marker underline underline-offset-4">Paediatrics section</Link>.</p>
      ) : (
        <div className="mt-4 grid gap-3" aria-live="polite">
          {box('Kidney', <>
            {cl && <p className="mb-2 font-display text-[1.5rem] font-black leading-tight">CrCl {cl.value} <span className="text-[1rem] font-semibold">mL/min</span>{cl.adjusted && <span className="block font-sans text-[0.8125rem] font-normal text-muted">Worked out with adjusted body weight, as BMI is 30 or more.</span>}</p>}
            {plain || !renal ? (
              <p>{renal ?? 'The source gives no kidney adjustment for this drug.'}</p>
            ) : dialysis ? (
              <p>Clearance cannot be calculated on dialysis. The source says: {renal}</p>
            ) : !bands.length ? (
              <p>The source gives no exact ranges to calculate from. It says: {renal}</p>
            ) : !cl ? (
              <p className="text-ink-soft">Enter age, sex, weight and creatinine to see the kidney dose.</p>
            ) : (
              <ul className="space-y-3">
                {pickBands(bands, cl.value).map((h) => {
                  const b = h.band;
                  const share = b?.share ? shareOf(fixed.map((d) => d.dose), b.share) : [];
                  return (
                    <li key={h.for ?? ''}>
                      {h.for && <span className="label !text-[0.6875rem] text-muted">{h.for}</span>}
                      {b ? <>
                        <p className="font-display text-[1.1875rem] font-bold leading-snug text-red-deep">{b.text.replace(/^./, (c) => c.toUpperCase())}</p>
                        {weightLines(b.text, kg).map((l) => <Line key={l.phrase} {...l} />)}
                        {share.length > 0 && <p className="text-[0.9375rem] font-semibold text-marker">{share.join(' · ')}</p>}
                        <p className="mt-0.5 text-[0.8125rem] text-muted">Range used: CrCl {b.min === 0 ? `${b.max} or below` : `${b.min}–${b.max}`}</p>
                      </> : h.state === 'above'
                        ? <p>Above the clearances where the source changes the dose: usual dose.</p>
                        : <p className="font-semibold text-red-deep">The source lists no dose for a clearance this low. Ask a nephrologist or check the label.</p>}
                    </li>
                  );
                })}
              </ul>
            )}
            {cl && bands.length > 0 && <p className="mt-3 border-t border-rule pt-2 text-[0.875rem] leading-relaxed text-ink-soft"><strong>Full text:</strong> {renal}</p>}
          </>)}
          {box(byWeight.length ? 'Usual dose for this weight, before any kidney change' : 'Usual dose, before any kidney change', byWeight.length ? (
            <>
              <ul className="space-y-3">{byWeight.slice(0, 3).map(weightRow)}</ul>
              {byWeight.length > 3 && (
                <details className="mt-3 border-t border-rule pt-2">
                  <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-marker">{byWeight.length - 3} more uses</summary>
                  <ul className="mt-1 space-y-3">{byWeight.slice(3).map(weightRow)}</ul>
                </details>
              )}
              {!kg && <p className="mt-2 text-ink-soft">Enter the weight to work these out.</p>}
            </>
          ) : <>
            <p className="text-ink-soft">{name} is not dosed by weight in adults.</p>
            <ul className="mt-2 space-y-2">{fixed.slice(0, 3).map((d, i) => <li key={i}><span className="block text-[0.875rem] text-muted">{d.setting}</span>{d.dose}</li>)}</ul>
          </>)}
        </div>
      )}
      <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted">
        For learning; the treating clinician decides. Creatinine clearance by Cockcroft–Gault, which is unreliable when creatinine is changing fast (acute kidney injury), in pregnancy and with very low muscle mass. The weight you enter is used for mg/kg doses; in obesity check which weight this drug uses. Kidney doses follow any loading dose. Nothing you type is saved or sent. Doses: {sources}.
      </p>
    </div>
  );
}

const Line = ({ phrase, label }: { phrase: string; label: string }) => <p className="text-[0.9375rem] text-marker"><span aria-hidden>↳ </span><span className="text-ink-soft">{phrase}</span> <strong className="font-semibold">{label}</strong></p>;
