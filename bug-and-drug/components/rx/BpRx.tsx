'use client';
/* Treat: enter the patient, write the prescription, and every line is checked as it is written. Doses are never animated, so nobody reads a number mid-change. */
import { useRef, useState } from 'react';
import { ArrowUpRight, Ban, Check, ChevronDown, Info, RotateCcw, TriangleAlert, X } from 'lucide-react';
import { CLASSES, FLAGS, validBp, type Age, type BpRxData, type Cls, type Flag, type Lab, type Line, type Plan, type Start } from '@/lib/bpRx';
import { checkRx, labOk, suggestRx, type Patient, type Rule } from '@/lib/bpCheck';
import StarBorder from '../reactbits/StarBorder';
import { Glow } from '../GlanceCard';
import { cx } from '../ui';

const AGES: { id: Age; label: string }[] = [{ id: 'under65', label: '<65' }, { id: '65to79', label: '65–79' }, { id: '80plus', label: '80+' }];
const TESTS: { id: Lab; label: string }[] = [{ id: 'k', label: 'Potassium' }, { id: 'na', label: 'Sodium' }, { id: 'egfr', label: 'eGFR' }, { id: 'pulse', label: 'Pulse' }, { id: 'crBefore', label: 'Creatinine before' }, { id: 'crNow', label: 'Creatinine now' }];
const TONE: Record<Plan['tone'], string> = { refer: 'text-[#b0202e]', ask: 'text-[#b0202e]', write: 'text-ink', hold: 'text-[#8a5a00]', good: 'text-[#1f6b43]' };
const LEVEL = {
  stop: { Icon: Ban, box: 'border-[#b0202e] bg-[#b0202e]/[0.07]', text: 'text-[#b0202e]', name: 'Stop' },
  warn: { Icon: TriangleAlert, box: 'border-[#8a5a00]/50 bg-[#8a5a00]/[0.07]', text: 'text-[#8a5a00]', name: 'Caution' },
  note: { Icon: Info, box: 'border-ink/20', text: 'text-ink-soft', name: 'Note' },
};
const SOURCE: Record<Rule['src'], string> = { igh5: 'IGH-V', icmr: 'ICMR 2026', guide: 'MedWise guide', general: 'General practice, not from the guidelines used here' };
const EMPTY: Start = { sys: 0, dia: 0, age: 'under65', flags: [], now: [], labs: {}, also: [] };
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** `start` opens the tool on a ready patient, for example one from the Cases tab. */
export function BpRx({ data, rules, start }: { data: BpRxData; rules: Rule[]; start?: Start }) {
  const [sys, setSys] = useState(start ? String(start.sys) : '');
  const [dia, setDia] = useState(start ? String(start.dia) : '');
  const [age, setAge] = useState<Age | undefined>(start?.age);
  const [rest, setRest] = useState<Start>(start ?? EMPTY);
  const [tests, setTests] = useState<Partial<Record<Lab, string>>>(() => asText(start?.labs));
  const [written, setWritten] = useState<Line[]>(); // undefined until the doctor changes something
  const [danger, setDanger] = useState<boolean>();
  const [showAnswer, setShowAnswer] = useState(false);
  // Reasons and the finished slip belong to one exact prescription: any change clears them.
  const [signed, setSigned] = useState<{ key: string; reasons: Record<string, string>; done: boolean }>({ key: '', reasons: {}, done: false });
  const [more, setMore] = useState(false);
  const diaRef = useRef<HTMLInputElement>(null);

  const bpOk = validBp(+sys, +dia);
  const badTests = TESTS.filter((t) => tests[t.id] && !labOk(t.id, Number(tests[t.id])));
  const labs: Patient['labs'] = {};
  for (const t of TESTS) if (tests[t.id] && !badTests.includes(t)) labs[t.id] = Number(tests[t.id]);
  const patient: Patient | undefined = bpOk && age ? { sys: +sys, dia: +dia, age, flags: rest.flags as Flag[], also: rest.also, now: rest.now, labs } : undefined;
  const rx = written ?? rest.now;
  const filled = Object.keys(labs).length + rest.also.length;

  const load = (c: Start) => { setSys(String(c.sys || '')); setDia(String(c.dia || '')); setAge(c.sys ? c.age : undefined); setRest(c); setTests(asText(c.labs)); setWritten(undefined); setDanger(undefined); setShowAnswer(false); };
  const digits = (s: string) => s.replace(/\D/g, '').slice(0, 3);
  // A new reading always asks about danger signs again.
  const typeSys = (v: string) => { const d = digits(v); setSys(d); setDanger(undefined); if (d.length === 3) diaRef.current?.focus(); };
  const typeDia = (v: string) => { setDia(digits(v)); setDanger(undefined); };
  const flip = (k: 'flags' | 'also', id: string) => setRest((r) => ({ ...r, [k]: r[k].includes(id) ? r[k].filter((x) => x !== id) : [...r[k], id] }));

  const key = JSON.stringify([patient, rx, danger]);
  const mine = signed.key === key ? signed : { key, reasons: {}, done: false };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-title text-3xl leading-none">Write it, checked</h1>
        <button type="button" onClick={() => load(EMPTY)} className="inline-flex min-h-11 items-center gap-2 px-2 text-bench-muted hover:text-bench-ink"><RotateCcw className="size-4" aria-hidden />New patient</button>
      </div>

      <div className="mt-3 grid items-start gap-4 lg:grid-cols-2">
        <Glow className="!p-4 sm:!p-6">
          <h2 className="sr-only">The patient</h2>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <input aria-label="Systolic BP" inputMode="numeric" autoComplete="off" placeholder="156" value={sys} onChange={(e) => typeSys(e.target.value)} className={cx(field, 'h-16 text-4xl')} />
            <span className="font-mono text-4xl text-bench-muted" aria-hidden>/</span>
            <input ref={diaRef} aria-label="Diastolic BP" inputMode="numeric" autoComplete="off" placeholder="96" value={dia} onChange={(e) => typeDia(e.target.value)} className={cx(field, 'h-16 text-4xl')} />
          </div>
          {sys.length >= 2 && dia.length >= 2 && !bpOk && <p role="alert" className="mt-2 text-[#ff8f97]">Check the reading.</p>}
          <div role="group" aria-label="Age" className="mt-2.5 flex items-center gap-2">
            <span className="w-12 shrink-0 text-bench-muted">Age</span>
            <div className="flex min-w-0 flex-1 gap-1 rounded-xl border border-bench-rule bg-bench p-1">
              {AGES.map((o) => <button key={o.id} type="button" aria-pressed={age === o.id} onClick={() => setAge(o.id)} className={cx('min-h-11 flex-1 rounded-lg px-1', age === o.id ? 'bg-agar font-semibold text-ink' : 'text-bench-ink hover:bg-bench-raised')}>{o.label}</button>)}
            </div>
          </div>
          <div role="group" aria-label="Conditions" className="mt-3 grid grid-cols-3 gap-1.5">
            {FLAGS.map((f) => <Chip key={f.id} on={rest.flags.includes(f.id)} onClick={() => flip('flags', f.id)}>{f.label}</Chip>)}
          </div>
          {rest.flags.includes('noRaas') && <p className="mt-2 text-[0.9375rem] leading-snug text-bench-muted">Unsafe = potassium above 5.5, past angioedema, or both renal arteries narrowed.</p>}

          <h3 className="mt-5 font-semibold">BP drugs now</h3>
          <Drugs data={data} lines={rest.now} dark onChange={(now) => { setRest({ ...rest, now }); setWritten(undefined); }} />

          <details open={more} onToggle={(e) => setMore(e.currentTarget.open)} className="group mt-4 border-t border-bench-rule">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden"><span>Tests and other medicines{filled > 0 && <span className="ml-2 font-normal text-bench-muted">{filled} entered</span>}</span><ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden /></summary>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TESTS.map((t) => (
              <label key={t.id} className="text-[0.9375rem] text-bench-muted">{t.label}
                <input inputMode="decimal" autoComplete="off" value={tests[t.id] ?? ''} aria-invalid={badTests.includes(t)} onChange={(e) => setTests({ ...tests, [t.id]: e.target.value.replace(',', '.').replace(/[^\d.]/g, '').slice(0, 5) })} className={cx(field, 'mt-1 h-11 text-xl', badTests.includes(t) && '!border-[#ff8f97]')} />
              </label>
            ))}
          </div>
          {badTests.length > 0 && <p role="alert" className="mt-2 text-[#ff8f97]">Not used, please check: {badTests.map((t) => t.label.toLowerCase()).join(', ')}. Potassium and sodium in mmol/L, creatinine in mg/dL.</p>}

          <div role="group" aria-label="Also taking" className="mt-4 grid grid-cols-2 gap-1.5">
            {data.also.map((a) => <Chip key={a.id} on={rest.also.includes(a.id)} onClick={() => flip('also', a.id)}>{a.label}</Chip>)}
          </div>
          </details>
        </Glow>

        <StarBorder as="div" backgroundColor="#f3f1ec" textColor="#16181b" borderColor="rgba(22,24,27,0.2)" color="#a796ff" theme="light" radius={18} thickness={2} duration={6} hover="none" className="!block w-full !p-0 text-left">
          {patient
            ? <Slip data={data} rules={rules} p={patient} rx={rx} danger={danger} blocked={badTests.length > 0} onDanger={setDanger} onRx={setWritten} showAnswer={showAnswer} onShowAnswer={setShowAnswer} reasons={mine.reasons} done={mine.done} onSign={(s) => setSigned({ ...mine, ...s })} />
            : (
              <div className="p-5 sm:p-6">
                <p className="flex items-center gap-4 text-[1.0625rem]"><span className="font-title text-5xl text-agar-deep" aria-hidden>℞</span>{bpOk ? 'Now tap the age.' : 'Enter the BP and age, then write your prescription here.'}</p>
                <h2 className="mt-4 border-t border-ink/15 pt-3 font-semibold">Or try a patient</h2>
                <div className="mt-2 grid gap-2">
                  {data.cases.map((c) => <button key={c.label} type="button" onClick={() => load(c)} className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-ink/25 px-3.5 text-left leading-tight hover:border-agar-deep"><span>{c.label}</span><span className="font-mono">{c.sys}/{c.dia}</span></button>)}
                </div>
              </div>
            )}
        </StarBorder>
      </div>

      <div className="mt-8 border-t border-bench-rule pt-4 text-[0.9688rem] text-bench-muted">
        <p>Not covered: children, breastfeeding, dialysis, acute stroke, hypertension with a known secondary cause, and drugs not listed here. No alert does not mean safe.</p>
        <p className="mt-2 flex flex-wrap gap-x-5">
          {Object.values(data.sources).map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-agar underline-offset-4 hover:underline">{s.short}<ArrowUpRight className="size-4" aria-hidden /></a>)}
        </p>
      </div>
    </div>
  );
}

const field = 'w-full min-w-0 rounded-xl border border-bench-rule bg-bench text-center font-mono text-bench-ink placeholder:text-bench-muted/40 focus-visible:border-agar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agar';
const asText = (labs: Start['labs'] = {}) => Object.fromEntries(Object.entries(labs).map(([k, v]) => [k, String(v)])) as Partial<Record<Lab, string>>;

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={cx('min-h-11 rounded-xl border px-1.5 py-1 text-[0.9688rem] leading-tight', on ? 'border-agar bg-agar font-semibold text-ink' : 'border-bench-rule bg-bench text-bench-ink hover:border-agar')}>{children}</button>;
}

const dose = (l: Line) => (l.mg === undefined ? '' : ` ${l.mg} mg`);

/** Editable drug lines: tap a dose, remove a drug, or add one from the list. */
function Drugs({ data, lines, dark, onChange }: { data: BpRxData; lines: Line[]; dark?: boolean; onChange: (l: Line[]) => void }) {
  const edge = dark ? 'border-bench-rule bg-bench' : 'border-ink/25 bg-white/50';
  return (
    <>
      {lines.length > 0 && (
        <ul className="mt-2 space-y-2">
          {lines.map((l) => {
            const d = data.drugs[l.id];
            return (
              <li key={l.id} className={cx('rounded-xl border py-1 pl-3.5 pr-1', edge)}>
                <div className="flex items-center justify-between gap-2">
                  <span className={cx('leading-tight', !dark && 'font-title text-xl text-agar-deep')}>{d.name}<span className={cx('block font-sans text-[0.9375rem]', dark ? 'text-bench-muted' : 'text-ink-soft')}>{d.how}</span></span>
                  <button type="button" onClick={() => onChange(lines.filter((x) => x !== l))} aria-label={`Remove ${d.name}`} className="grid size-11 shrink-0 place-items-center"><X className="size-5" aria-hidden /></button>
                </div>
                {d.steps.length > 0 && (
                  <div role="group" aria-label={`${d.name} dose in mg`} className="flex flex-wrap items-center gap-1.5 pb-2 pt-1">
                    {d.steps.map((s) => <button key={s} type="button" aria-pressed={l.mg === s} onClick={() => onChange(lines.map((x) => (x === l ? { ...x, mg: s } : x)))} className={cx('min-h-11 min-w-12 rounded-lg border px-2 font-mono', l.mg === s ? (dark ? 'border-agar bg-agar font-semibold text-ink' : 'border-agar-deep bg-agar-deep font-semibold text-white') : dark ? 'border-bench-rule hover:border-agar' : 'border-ink/25 hover:border-agar-deep')}>{s}</button>)}
                    <span className={dark ? 'text-bench-muted' : 'text-ink-soft'}>mg</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <select aria-label={dark ? 'Add a drug the patient takes now' : 'Add a drug to the prescription'} value="" onChange={(e) => onChange([...lines, { id: e.target.value, mg: data.drugs[e.target.value].start }])} className={cx('mt-2 h-12 w-full rounded-xl border px-3', edge, dark ? 'text-bench-ink' : 'text-ink')}>
        <option value="" disabled>+ Add a drug</option>
        {(Object.keys(CLASSES) as Cls[]).map((c) => <optgroup key={c} label={CLASSES[c]}>{Object.entries(data.drugs).filter(([id, d]) => d.cls === c && !lines.some((l) => l.id === id)).map(([id, d]) => <option key={id} value={id}>{d.name}</option>)}</optgroup>)}
      </select>
    </>
  );
}

function Slip({ data, rules, p, rx, danger, blocked, onDanger, onRx, showAnswer, onShowAnswer, reasons, done, onSign }: {
  data: BpRxData; rules: Rule[]; p: Patient; rx: Line[]; danger?: boolean; blocked: boolean; onDanger: (v: boolean) => void; onRx: (l: Line[]) => void; showAnswer: boolean; onShowAnswer: (v: boolean) => void;
  reasons: Record<string, string>; done: boolean; onSign: (s: { reasons?: Record<string, string>; done?: boolean }) => void;
}) {
  const { plan, rx: best } = suggestRx(p, data, rules, danger);
  const alerts = checkRx(p, rx, data, rules);
  const bestAlerts = showAnswer ? checkRx(p, best, data, rules).filter((a) => a.level !== 'note') : [];
  const stops = alerts.filter((a) => a.level === 'stop');
  const warns = alerts.filter((a) => a.level === 'warn');
  const open = stops.filter((a) => (reasons[a.id] ?? '').trim().length < 5);
  // One problem at a time: cautions wait until every stop is settled, and Finish stays locked until then.
  const later = open.length && plan.tone !== 'refer' ? warns.length : 0;
  const shown = open.length && plan.tone !== 'refer' ? stops : alerts;
  const halt = plan.tone === 'ask' || plan.tone === 'refer';
  const changed = JSON.stringify(rx) !== JSON.stringify(p.now);
  const gone = p.now.filter((l) => !rx.some((x) => x.id === l.id));
  const wait = blocked ? 'Check the tests first' : open.length ? `${plural(open.length, 'stop', 'stops')} to settle first` : !rx.length && plan.tone === 'write' ? 'Add a drug first' : '';
  const Head = (
    <div className="flex items-baseline justify-between gap-3 border-b border-ink/15 pb-3">
      <span className="font-mono text-xl">{p.sys}/{p.dia}</span>
      <span className="text-right text-[0.9688rem] text-ink-soft">Target: <b className="font-semibold text-ink">{plan.target}</b></span>
    </div>
  );

  if (done && !halt && !wait) return (
    <div className="p-5 text-[1.0625rem] leading-snug sm:p-6">
      {Head}
      <h2 className="mt-4 font-title text-2xl">Your prescription</h2>
      <ul className="mt-1">{rx.map((l) => <li key={l.id} className="py-1.5"><RxLine data={data} l={l} now={p.now} /></li>)}{!rx.length && <li className="py-1.5">No BP drug today.</li>}</ul>
      {gone.length > 0 && <p className="mt-1"><b className="font-semibold text-[#b0202e]">Taken off:</b> {gone.map((l) => data.drugs[l.id].name).join(', ')}</p>}
      {stops.map((a) => <p key={a.id} className="mt-2 text-[#b0202e]"><b className="font-semibold">Given despite: {a.title}.</b> Reason: {reasons[a.id]}</p>)}
      {warns.length > 0 && <Lines title="Cautions" tone="text-[#8a5a00]" Icon={TriangleAlert} items={warns.map((a) => `${a.title}: ${a.fix}`)} />}
      {rx.length > 0 && <Lines title="Tell the patient" tone="text-[#1f6b43]" Icon={Check} items={[...new Set(rx.map((l) => data.tell[data.drugs[l.id].cls]))].filter((t): t is string => !!t)} />}
      {plan.checks.length > 0 && <Lines title="Check" tone="text-[#1f6b43]" Icon={Check} items={plan.checks} />}
      {plan.next && <p className="mt-4 font-semibold">{changed && plan.next.startsWith('Already at full dose') ? 'BP again in 4 weeks. Still high: refer.' : plan.next}</p>}
      <button type="button" onClick={() => onSign({ done: false })} className="mt-5 min-h-12 w-full rounded-xl border border-ink/40 font-semibold">Change it</button>
    </div>
  );

  return (
    <div className="p-5 text-[1.0625rem] leading-snug sm:p-6">
      {Head}
      {plan.tone !== 'write' && (
        <div className="mt-4 border-b border-ink/15 pb-4">
          <h2 className={cx('font-title text-2xl', TONE[plan.tone])}>{plan.title}</h2>
          {plan.note && <p className="mt-1.5">{plan.note}</p>}
          {plan.tone === 'ask' && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => onDanger(true)} className="min-h-12 rounded-xl bg-[#b0202e] font-semibold text-white">Yes</button>
              <button type="button" onClick={() => onDanger(false)} className="min-h-12 rounded-xl border border-ink/40 font-semibold">None of these</button>
            </div>
          )}
        </div>
      )}
      {plan.tone !== 'ask' && (
        <>
          {!halt && (
            <>
              <h2 className="mt-4 font-semibold">{p.now.length ? 'Change what you need to' : 'What would you write?'}</h2>
              <Drugs data={data} lines={rx} onChange={onRx} />
            </>
          )}
          <p aria-live="polite" className={cx('mt-4 font-semibold', stops.length ? 'text-[#b0202e]' : warns.length ? 'text-[#8a5a00]' : 'text-ink-soft')}>
            {stops.length ? plural(stops.length, 'stop', 'stops') : warns.length ? plural(warns.length, 'caution', 'cautions') : rx.length ? 'Nothing found by these checks' : ''}
          </p>
          <ul className="mt-2 space-y-2">
            {shown.map((a) => {
              const { Icon, box, text, name } = LEVEL[a.level];
              return (
                <li key={a.id} className={cx('rounded-xl border px-3.5 py-3', box)}>
                  <p className={cx('flex gap-2 font-semibold', text)}><Icon className="mt-0.5 size-5 shrink-0" aria-hidden /><span><span className="sr-only">{name}: </span>{a.title}</span></p>
                  <p className="mt-1">{a.fix}</p>
                  <p className="mt-1 text-[0.9375rem] text-ink-soft">{SOURCE[a.src]}</p>
                  {a.level === 'stop' && !halt && (
                    <details className="mt-1">
                      <summary className="flex min-h-11 cursor-pointer items-center text-[0.9688rem] underline underline-offset-4">Keep it anyway</summary>
                      <label className="block text-[0.9688rem]">Your reason<input value={reasons[a.id] ?? ''} maxLength={120} onChange={(e) => onSign({ reasons: { ...reasons, [a.id]: e.target.value } })} className="mt-1 h-12 w-full rounded-xl border border-ink/40 bg-white px-3" /></label>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
          {later > 0 && <p className="mt-2 text-ink-soft">Then {plural(later, 'caution', 'cautions')} to read.</p>}
        </>
      )}
      {!halt && (
        <>
          <button type="button" disabled={!!wait} onClick={() => onSign({ done: true })} className="mt-4 min-h-[3.25rem] w-full rounded-xl bg-agar-deep px-3 text-lg font-semibold text-white disabled:bg-ink/10 disabled:text-ink-soft">{wait || (warns.length ? `I have read the ${warns.length === 1 ? 'caution' : 'cautions'}: finish` : 'Finish')}</button>
          <button type="button" aria-expanded={showAnswer} onClick={() => onShowAnswer(!showAnswer)} className="mt-2 flex min-h-12 w-full items-center justify-center gap-1 font-semibold text-agar-deep">Compare with the guideline answer<ChevronDown className={cx('size-4', showAnswer && 'rotate-180')} aria-hidden /></button>
          {showAnswer && (
            <div className="mt-1 rounded-xl border border-agar-deep/40 px-3.5 py-3">
              <ul>{best.map((l) => <li key={l.id} className="py-1"><RxLine data={data} l={l} now={p.now} /></li>)}{!best.length && <li>No drug to suggest.</li>}</ul>
              {p.now.some((l) => !best.some((x) => x.id === l.id)) && <p className="mt-1"><b className="font-semibold text-[#b0202e]">Take off:</b> {p.now.filter((l) => !best.some((x) => x.id === l.id)).map((l) => data.drugs[l.id].name).join(', ')}</p>}
              {plan.tone === 'write' && plan.why && data.why[plan.why] && !p.now.length && <p className="mt-2">{data.why[plan.why]}</p>}
              {plan.tone === 'write' && plan.note && !p.now.length && <p className="mt-2">{plan.note}</p>}
              {best.map((l) => <p key={l.id} className="mt-1.5 text-[0.9688rem]"><b className="font-semibold">{data.drugs[l.id].name}:</b> {data.drugs[l.id].pick}</p>)}
              {bestAlerts.map((a) => <p key={a.id} className={cx('mt-2', LEVEL[a.level].text)}><b className="font-semibold">{a.title}.</b> {a.fix}</p>)}
              {best.length > 0 && <button type="button" onClick={() => { onRx(best); onShowAnswer(false); }} className="mt-3 min-h-11 w-full rounded-xl border border-agar-deep font-semibold text-agar-deep">Use this</button>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** One drug, marked with what changed from the current tablets. */
function RxLine({ data, l, now }: { data: BpRxData; l: Line; now: Line[] }) {
  const old = now.find((x) => x.id === l.id);
  const change = !now.length ? '' : !old ? 'New' : (l.mg ?? 0) > (old.mg ?? 0) ? `Up from ${old.mg}` : (l.mg ?? 0) < (old.mg ?? 0) ? `Down from ${old.mg}` : 'Same';
  return (
    <span>
      <span className="font-title text-[1.5rem] leading-tight text-agar-deep">{data.drugs[l.id].name}{dose(l)}</span>{' '}
      <span className="text-[0.9688rem] text-ink-soft">{data.drugs[l.id].how}{change && <b className="ml-2 font-semibold text-ink">{change}</b>}</span>
    </span>
  );
}

function Lines({ title, items, Icon, tone }: { title: string; items: string[]; Icon: typeof Check; tone: string }) {
  return (
    <div className="mt-4 border-t border-ink/15 pt-3">
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-1.5 space-y-1.5">{items.map((t) => <li key={t} className="flex gap-2"><Icon className={cx('mt-0.5 size-4 shrink-0', tone)} aria-hidden /><span>{t}</span></li>)}</ul>
    </div>
  );
}
