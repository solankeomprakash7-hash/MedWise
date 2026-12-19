'use client';
/* Ward mode: syndrome → severity → patient → a first antibiotic with dose, reason and review. Nothing is stored or sent. */
import { lastReviewedLabel } from '@/lib/reviewed';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, AlertTriangle, ArrowLeft, Baby, BedDouble, Bone, BookOpen, Brain, Check, ClipboardCopy, Droplet, Ear, Eye, Hand, Info, PawPrint, RotateCcw, Search, ShieldAlert, Smile, Stethoscope, Syringe, Thermometer, Wind } from 'lucide-react';
import { FLAG_TEXT, crcl, orderText, recommend, type DoseLine, type Patient, type WardDose, type WardPathway } from '@/lib/ward';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

function Abdomen(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M8 3c-2 3-3 6-3 9s1 6 3 9M16 3c2 3 3 6 3 9s-1 6-3 9" /><path d="M9 9c1.5 1 4.5 1 6 0M9 15c1.5-1 4.5-1 6 0" /><circle cx="12" cy="12" r="1" />
    </svg>
  );
}
const ICONS = { lungs: Wind, wind: Activity, bed: BedDouble, droplet: Droplet, abdomen: Abdomen, skin: Hand, brain: Brain, fever: Thermometer, shield: ShieldAlert, ear: Ear, eye: Eye, bone: Bone, mother: Baby, bite: PawPrint, tooth: Smile, line: Syringe } as const;

const EMPTY: Patient = { allergy: 'none', pregnant: false, esbl: false, mrsa: false, pseudomonas: false };

function num(v: string) { const n = Number(v); return v.trim() && Number.isFinite(n) && n > 0 ? n : undefined; }

function addDays(n: number) {
  const d = new Date(); d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function WardMode({ pathways, doses, sources }: { pathways: WardPathway[]; doses: WardDose[]; sources: Record<string, string> }) {
  const doseMap = useMemo(() => new Map(doses.map((d) => [d.id, d])), [doses]);
  const [pwId, setPw] = useState<string>();
  const [level, setLevel] = useState<string>();
  const [showResult, setShowResult] = useState(false);
  const [p, setP] = useState<Patient>(EMPTY);
  const [raw, setRaw] = useState({ age: '', weight: '', creatinine: '' });
  const [kidney, setKidney] = useState<boolean | undefined>(undefined);
  const [find, setFind] = useState('');
  const fnorm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const shownPw = pathways.filter((x) => fnorm(find).trim().split(' ').every((w) => fnorm(`${x.title} ${x.levels.map((l) => `${l.label} ${l.hint}`).join(' ')}`).includes(w)));
  const [copied, setCopied] = useState(false);

  const pw = pathways.find((x) => x.id === pwId);
  const lv = pw?.levels.find((x) => x.id === level);
  const patient: Patient = kidney ? { ...p, age: num(raw.age), weight: num(raw.weight), creatinine: num(raw.creatinine) } : { ...p, dialysis: false };
  const clearance = crcl(patient);
  const step = !pw ? 0 : !lv ? 1 : !showResult ? 2 : 3;
  const result = pw && lv && showResult ? recommend(pw, lv.id, patient, doseMap) : undefined;

  const restart = () => { setPw(undefined); setLevel(undefined); setShowResult(false); setP(EMPTY); setRaw({ age: '', weight: '', creatinine: '' }); setKidney(undefined); };
  const back = () => { if (step === 3) setShowResult(false); else if (step === 2) setLevel(undefined); else setPw(undefined); };
  const copy = async () => {
    if (!pw || !lv || !result) return;
    try { await navigator.clipboard.writeText(orderText(pw, lv.label, result, addDays(2))); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-ink text-gold"><Stethoscope className="size-5" aria-hidden /></span>
        <div>
          <p className="label !text-[0.75rem] text-red">Ward</p>
          <h1 className="text-[2rem] leading-tight sm:text-[2.5rem]">Start an antibiotic</h1>
        </div>
      </div>
      <p className="mt-3 flex gap-2 rounded-[8px] border border-rule bg-cream-raised p-3 text-[0.9375rem] leading-snug text-ink-soft">
        <Info className="mt-0.5 size-4 shrink-0 text-marker" aria-hidden />
        <span>Decision support for learning, for adults. Confirm with your local antibiogram, hospital policy and consultant. Nothing you enter is saved or sent.</span>
      </p>

      {step > 0 && (
        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={back} className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink underline-offset-4 hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> Back
          </button>
          <ol className="flex gap-1.5" aria-label={`Step ${step + 1} of 4`}>
            {[0, 1, 2, 3].map((i) => <li key={i} className={cx('h-1.5 w-8 rounded-full', i <= step ? 'bg-red' : 'bg-rule')} />)}
          </ol>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }} className="mt-6">
          {step === 0 && (
            <section>
              <h2 className="text-[1.5rem]">What are you treating?</h2>
              <label className="mt-3 flex min-h-14 items-center gap-2 rounded-[14px] border-2 border-ink bg-cream-raised px-3 focus-within:border-marker">
                <Search className="size-5 shrink-0 text-muted" aria-hidden />
                <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Type an infection: cellulitis, UTI, meningitis…" aria-label="Search infections" className="min-w-0 flex-1 bg-transparent text-[1.125rem] outline-none" />
              </label>
              {!shownPw.length && <p className="mt-3 text-ink-soft">No pathway matches. Try a shorter word.</p>}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {shownPw.map((x) => {
                  const Icon = ICONS[x.icon];
                  return (
                    <button key={x.id} type="button" onClick={() => setPw(x.id)}
                      className="lift flex min-h-[4.5rem] items-center gap-4 rounded-[12px] border border-rule-strong bg-cream-raised p-4 text-left hover:border-ink active:scale-[0.99]">
                      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-agar/40 text-ink"><Icon className="size-6" /></span>
                      <span><span className="block text-[1.125rem] font-semibold leading-snug">{x.title}</span><span className="text-[0.9375rem] text-muted">{x.levels.length} {x.levels.length === 1 ? 'situation' : 'situations'}</span></span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-5 text-[0.9375rem] text-muted">Regimens follow the NCDC–ICMR National Treatment Guidelines 2025 unless marked otherwise. For anything else, check the <Link href="/reference" className="font-semibold text-marker underline underline-offset-4">Spectrum Matrix</Link>.</p>
            </section>
          )}

          {step === 1 && pw && (
            <section>
              <p className="label !text-[0.75rem] text-muted">{pw.title}</p>
              <h2 className="mt-1 text-[1.5rem]">{pw.level_question}</h2>
              <div className="mt-4 grid gap-3">
                {pw.levels.map((x) => (
                  <button key={x.id} type="button" onClick={() => setLevel(x.id)}
                    className="flex min-h-16 flex-col justify-center rounded-[12px] border border-rule-strong bg-cream-raised px-4 py-3 text-left hover:border-ink active:scale-[0.99]">
                    <span className="text-[1.125rem] font-semibold">{x.label}</span>
                    <span className="text-[0.9375rem] text-muted">{x.hint}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {step === 2 && pw && lv && (
            <section>
              <p className="label !text-[0.75rem] text-muted">{pw.title} · {lv.label}</p>
              <h2 className="mt-1 text-[1.5rem]">About the patient</h2>
              <p className="mt-1 text-[0.9375rem] text-muted">Fill what you know.</p>

              <fieldset className="mt-5">
                <legend className="font-semibold">Does the patient have suspected renal failure?</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Toggle on={kidney === false} onClick={() => setKidney(false)} full>No</Toggle>
                  <Toggle on={kidney === true} onClick={() => setKidney(true)} full>Yes</Toggle>
                </div>
                {kidney && (<>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {([['age', 'Age', 'years'], ['weight', 'Weight', 'kg'], ['creatinine', 'Creatinine', 'mg/dL']] as const).map(([k, l, u]) => (
                    <label key={k} className="block">
                      <span className="text-[0.875rem] text-ink-soft">{l}</span>
                      <span className="mt-1 flex items-center rounded-[8px] border border-rule-strong bg-paper focus-within:border-ink">
                        <input inputMode="decimal" value={raw[k]} onChange={(e) => setRaw((r) => ({ ...r, [k]: e.target.value.replace(/[^0-9.]/g, '') }))}
                          className="min-h-12 w-full min-w-0 bg-transparent px-3 text-[1.125rem] outline-none" aria-label={`${l} in ${u}`} />
                        <span className="pr-2 text-[0.8125rem] text-muted">{u}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Toggle on={!!p.dialysis} onClick={() => setP((x) => ({ ...x, dialysis: !x.dialysis }))}>On dialysis</Toggle>
                </div>
                <p className="mt-2 text-[0.9375rem] text-ink-soft" aria-live="polite">
                  {p.dialysis ? 'On dialysis: dialysis doses will be used.' : clearance !== undefined ? <>Creatinine clearance (Cockcroft–Gault): <strong>{clearance} mL/min</strong></> : 'Add age, weight and creatinine to adjust doses for the kidneys.'}
                </p>
                </>)}
                {kidney === false && <p className="mt-2 text-[0.9375rem] text-ink-soft">Standard doses will be shown.</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Toggle on={!!p.female} onClick={() => setP((x) => ({ ...x, female: !x.female, pregnant: x.female ? false : x.pregnant }))}>Female</Toggle>
                  {p.female && <Toggle on={p.pregnant} onClick={() => setP((x) => ({ ...x, pregnant: !x.pregnant }))}>Pregnant</Toggle>}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className="font-semibold">Penicillin allergy</legend>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {([['none', 'None'], ['rash', 'Mild rash'], ['severe', 'Severe']] as const).map(([k, l]) => (
                    <Toggle key={k} on={p.allergy === k} onClick={() => setP((x) => ({ ...x, allergy: k }))} full>{l}</Toggle>
                  ))}
                </div>
                {p.allergy === 'severe' && <p className="mt-2 text-[0.875rem] text-muted">Severe: anaphylaxis, angioedema, or a blistering or peeling rash.</p>}
              </fieldset>

              {pw.flags.length > 0 && (
                <fieldset className="mt-6">
                  <legend className="font-semibold">Resistance risks</legend>
                  <div className="mt-2 grid gap-2">
                    {pw.flags.map((f) => (
                      <button key={f} type="button" aria-pressed={!!p[f]} onClick={() => setP((x) => ({ ...x, [f]: !x[f] }))}
                        className={cx('flex min-h-14 items-start gap-3 rounded-[8px] border px-4 py-3 text-left', p[f] ? 'border-ink bg-cream-raised' : 'border-rule-strong bg-paper')}>
                        <span className={cx('mt-0.5 grid size-5 shrink-0 place-items-center rounded-[4px] border', p[f] ? 'border-ink bg-ink text-cream' : 'border-rule-strong')}>{p[f] && <Check className="size-3.5" />}</span>
                        <span><span className="block font-semibold">{FLAG_TEXT[f].label}</span><span className="text-[0.875rem] text-muted">{FLAG_TEXT[f].hint}</span></span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              <button type="button" onClick={() => setShowResult(true)}
                className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-[8px] bg-red px-6 text-[1.125rem] font-semibold text-cream active:scale-[0.99]">
                Show the antibiotic
              </button>
            </section>
          )}

          {step === 3 && pw && lv && result && (
            <section aria-live="polite">
              <p className="label !text-[0.75rem] text-muted">{pw.title} · {lv.label}</p>
              {lastReviewedLabel(pw.last_reviewed) && <p className="text-[0.8125rem] text-muted">{lastReviewedLabel(pw.last_reviewed)}</p>}

              {result.redFlags.map((r) => (
                <p key={r} className="mt-3 flex gap-2 rounded-[8px] bg-red px-4 py-3 font-semibold leading-snug text-cream"><AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />{r}</p>
              ))}

              {result.stop ? (
                <div className="mt-4 rounded-[12px] border-2 border-ink bg-cream-raised p-5">
                  <p className="label !text-[0.75rem] text-green">No antibiotic</p>
                  <p className="mt-2 text-[1.125rem] leading-relaxed">{result.stop}</p>
                </div>
              ) : result.discuss ? (
                <div className="mt-4 rounded-[12px] border-2 border-gold bg-gold-wash p-5">
                  <p className="label !text-[0.75rem] text-gold-ink">Talk to your senior</p>
                  <p className="mt-2 text-[1.125rem] leading-relaxed">{result.discuss}</p>
                </div>
              ) : (
                <div className="mt-4 overflow-hidden rounded-[12px] border-2 border-ink bg-paper">
                  <p className="label bg-ink px-5 py-2.5 !text-[0.75rem] text-gold">Start</p>
                  <ul className="divide-y divide-rule">
                    {result.lines.map((l, i) => <RegimenLine key={i} main={l.main} or={l.or} plus={i > 0} />)}
                    {result.addons.flatMap((a, j) => a.lines.map((l, i) => <RegimenLine key={`a${j}${i}`} main={l.main} or={l.or} plus why={a.why} />))}
                  </ul>
                  {result.why && <p className="border-t border-rule px-5 py-3 text-[1rem] leading-relaxed text-ink-soft"><strong className="text-ink">Why: </strong>{result.why}</p>}
                  {result.alt && <p className="border-t border-rule px-5 py-3 text-[1rem] leading-relaxed text-ink-soft"><strong className="text-ink">Alternative: </strong>{result.alt}</p>}
                </div>
              )}

              {result.kidneyUnknown && !result.stop && (
                <p className="mt-3 text-[0.9375rem] text-marker">Kidney function not entered: these are normal-kidney doses.</p>
              )}

              {result.notes.map((n) => <p key={n} className="mt-3 flex gap-2 text-[1rem] leading-relaxed text-ink-soft"><Info className="mt-1 size-4 shrink-0 text-marker" aria-hidden />{n}</p>)}

              <dl className="mt-5 grid gap-3 rounded-[12px] border border-rule bg-cream-raised p-5 text-[1rem]">
                {result.cultures.length > 0 && <div><dt className="label !text-[0.75rem] text-muted">Before the first dose</dt><dd className="mt-1">{result.cultures.join(' · ')}</dd></div>}
                <div><dt className="label !text-[0.75rem] text-muted">Duration</dt><dd className="mt-1">{result.duration}</dd></div>
                <div><dt className="label !text-[0.75rem] text-muted">Review on {addDays(2)}</dt><dd className="mt-1">{result.review[0].toUpperCase() + result.review.slice(1)}</dd></div>
              </dl>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={copy} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] bg-ink px-5 font-semibold text-cream active:scale-[0.99]">
                  {copied ? <><Check className="size-4" aria-hidden /> Copied</> : <><ClipboardCopy className="size-4" aria-hidden /> Copy the order</>}
                </button>
                <Link href={`/learn/${pw.lesson}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] border border-ink px-5 font-semibold hover:bg-cream-raised">
                  <BookOpen className="size-4" aria-hidden /> Teach me why
                </Link>
              </div>
              <button type="button" onClick={restart} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-marker underline underline-offset-4">
                <RotateCcw className="size-4" aria-hidden /> New patient
              </button>
              <p className="mt-6 text-[0.8125rem] text-muted">Sources: {pw.sources.map((s) => sources[s] ?? s).join(' · ')}. Doses are usual adult doses; check your formulary.</p>
            </section>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Toggle({ on, onClick, children, full }: { on: boolean; onClick: () => void; children: React.ReactNode; full?: boolean }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cx('min-h-12 rounded-[8px] border px-4 text-[1rem] font-semibold transition-colors', full && 'w-full px-2', on ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-paper hover:border-ink')}>
      {children}
    </button>
  );
}

function RegimenLine({ main, or, plus, why }: { main: DoseLine; or?: DoseLine; plus?: boolean; why?: string }) {
  const one = (d: DoseLine) => (
    <div>
      {d.drug ? <Link href={`/reference/drugs/${d.drug}`} className="text-[1.25rem] font-semibold hover:text-red">{d.name}</Link> : <span className="text-[1.25rem] font-semibold">{d.name}</span>}
      <p className="mt-0.5 font-mono text-[0.9375rem] leading-relaxed">{d.dose}</p>
      {d.adjusted && <p className="label mt-1 !text-[0.6875rem] text-marker">Adjusted for kidney function</p>}
      {d.note && <p className="mt-1 text-[0.9375rem] text-muted">{d.note}</p>}
    </div>
  );
  return (
    <li className="px-5 py-4">
      {plus && <p className="label mb-1 !text-[0.75rem] text-red">{why ? 'Add if at risk' : 'Plus'}</p>}
      {one(main)}
      {or && <><p className="label my-2 !text-[0.75rem] text-muted">or</p>{one(or)}</>}
      {why && <p className="mt-2 text-[0.9375rem] text-ink-soft">{why}</p>}
    </li>
  );
}
