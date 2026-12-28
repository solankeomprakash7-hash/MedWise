'use client';
/* BP Rx: one screen for the moment of prescribing. Doses are never animated, so nobody reads a number mid-change. */
import { useRef, useState } from 'react';
import { ArrowUpRight, Ban, Check, ChevronDown, RotateCcw } from 'lucide-react';
import { FLAGS, planBp, validBp, type Age, type BpRxData, type Flag, type Plan, type Taking } from '@/lib/bpRx';
import SplitText from '../reactbits/SplitText';
import StarBorder from '../reactbits/StarBorder';
import { Glow } from '../GlanceCard';
import { cx } from '../ui';

const AGES: { id: Age; label: string }[] = [{ id: 'under65', label: '<65' }, { id: '65to79', label: '65–79' }, { id: '80plus', label: '80+' }];
const TAKING: { id: Taking; label: string }[] = [{ id: 0, label: 'None' }, { id: 1, label: '1' }, { id: 2, label: '2' }, { id: 3, label: '3' }];
const TONE: Record<Plan['tone'], string> = { refer: 'text-[#b0202e]', ask: 'text-[#b0202e]', write: 'text-ink', hold: 'text-[#8a5a00]', good: 'text-[#1f6b43]' };

export function BpRx({ data }: { data: BpRxData }) {
  const [sys, setSys] = useState('');
  const [dia, setDia] = useState('');
  const [age, setAge] = useState<Age>();
  const [taking, setTaking] = useState<Taking>(0);
  const [flags, setFlags] = useState<Flag[]>([]);
  const [danger, setDanger] = useState<boolean>();
  const diaRef = useRef<HTMLInputElement>(null);

  const typed = sys.length >= 2 && dia.length >= 2;
  const ok = validBp(+sys, +dia);
  const plan = ok && age ? planBp({ sys: +sys, dia: +dia, age, flags, taking, danger }) : undefined;
  const digits = (s: string) => s.replace(/\D/g, '').slice(0, 3);
  // A new reading always asks about danger signs again.
  const typeSys = (v: string) => { const d = digits(v); setSys(d); setDanger(undefined); if (d.length === 3) diaRef.current?.focus(); };
  const typeDia = (v: string) => { setDia(digits(v)); setDanger(undefined); };
  const toggle = (id: Flag) => setFlags((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const load = (c: BpRxData['cases'][number]) => { setSys(String(c.sys)); setDia(String(c.dia)); setAge(c.age); setTaking(c.taking); setFlags(c.flags as Flag[]); setDanger(undefined); };
  const clear = () => { setSys(''); setDia(''); setAge(undefined); setTaking(0); setFlags([]); setDanger(undefined); };

  const bpBox = 'h-16 w-full min-w-0 rounded-xl border border-bench-rule bg-bench text-center font-mono text-4xl text-bench-ink placeholder:text-bench-muted/40 focus-visible:border-agar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agar';
  return (
    <div className="pt-3 sm:pt-10">
      <div className="flex items-end justify-between gap-4 max-sm:items-center">
        <h1 className="font-title text-[clamp(1.875rem,8vw,3.5rem)] leading-none" aria-label="BP Rx"><SplitText text="BP Rx" tag="span" effect="rise" splitType="words" textAlign="left" trigger="load" accentColor="#a796ff" /></h1>
        <button type="button" onClick={clear} className="inline-flex min-h-11 items-center gap-2 px-2 text-bench-muted hover:text-bench-ink"><RotateCcw className="size-4" aria-hidden />New patient</button>
      </div>

      <div className="mt-3 grid items-start gap-4 lg:grid-cols-2">
        <Glow className="!p-4 sm:!p-6">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <input id="bp-sys" aria-label="Systolic BP" inputMode="numeric" autoComplete="off" placeholder="156" value={sys} onChange={(e) => typeSys(e.target.value)} className={bpBox} />
            <span className="font-mono text-4xl text-bench-muted" aria-hidden>/</span>
            <input id="bp-dia" ref={diaRef} aria-label="Diastolic BP" inputMode="numeric" autoComplete="off" placeholder="96" value={dia} onChange={(e) => typeDia(e.target.value)} className={bpBox} />
          </div>
          {typed && !ok && <p role="alert" className="mt-2 text-[#ff8f97]">Check the reading.</p>}
          <Pick label="Age" options={AGES} value={age} onPick={setAge} />
          <Pick label="Drugs now" options={TAKING} value={taking} onPick={setTaking} />
          <fieldset className="mt-3">
            <legend className="sr-only">Tap what applies</legend>
            <div className="grid grid-cols-3 gap-1.5">
              {FLAGS.map((f) => {
                const on = flags.includes(f.id);
                return <button key={f.id} type="button" aria-pressed={on} onClick={() => toggle(f.id)} className={cx('min-h-11 rounded-xl border px-1.5 py-1 text-[0.9688rem] leading-tight', on ? 'border-agar bg-agar font-semibold text-ink' : 'border-bench-rule bg-bench text-bench-ink hover:border-agar')}>{f.label}</button>;
              })}
            </div>
            {flags.includes('noRaas') && <p className="mt-2 text-[0.875rem] leading-snug text-bench-muted">Unsafe = potassium above 5.5, past angioedema, or both renal arteries narrowed.</p>}
          </fieldset>
        </Glow>

        <div aria-live="polite" className="lg:sticky lg:top-32">
          <StarBorder as="div" backgroundColor="#f3f1ec" textColor="#16181b" borderColor="rgba(22,24,27,0.2)" color="#a796ff" theme="light" radius={18} thickness={2} duration={6} hover="none" className="!block w-full !p-0 text-left">
            <Slip data={data} plan={plan} bp={ok ? `${sys}/${dia}` : ''} onDanger={setDanger} onCase={load} />
          </StarBorder>
        </div>
      </div>

      <div className="mt-8 border-t border-bench-rule pt-4 text-[0.9688rem] text-bench-muted">
        <p>Draft under review. For education only, not yet for treating real patients.</p>
        <p className="mt-1">Not covered: children, breastfeeding, dialysis, acute stroke, and hypertension with a known secondary cause.</p>
        <p className="mt-2 flex flex-wrap gap-x-5">
          {Object.values(data.sources).map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-agar underline-offset-4 hover:underline">{s.short}<ArrowUpRight className="size-4" aria-hidden /></a>)}
        </p>
      </div>
    </div>
  );
}

function Pick<T extends string | number>({ label, options, value, onPick }: { label: string; options: { id: T; label: string }[]; value?: T; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="mt-2.5 flex items-center gap-2">
      <span className="w-[4.75rem] shrink-0 text-[0.9688rem] text-bench-muted">{label}</span>
      <div className="flex min-w-0 flex-1 gap-1 rounded-xl border border-bench-rule bg-bench p-1">
        {options.map((o) => <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onPick(o.id)} className={cx('min-h-11 flex-1 whitespace-nowrap rounded-lg px-1', value === o.id ? 'bg-agar font-semibold text-ink' : 'text-bench-ink hover:bg-bench-raised')}>{o.label}</button>)}
      </div>
    </div>
  );
}

function Slip({ data, plan, bp, onDanger, onCase }: { data: BpRxData; plan?: Plan; bp: string; onDanger: (v: boolean) => void; onCase: (c: BpRxData['cases'][number]) => void }) {
  if (!plan) return (
    <div className="p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <span className="font-title text-5xl text-agar-deep" aria-hidden>℞</span>
        <p className="text-[1.0625rem] text-ink-soft">{bp ? 'Now tap the age.' : 'Enter the BP and the age.'}</p>
      </div>
      {!bp && (
        <div className="mt-4 border-t border-ink/15 pt-3">
          <p className="text-[0.9688rem] text-ink-soft">Or decide first, then tap to see the answer:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {data.cases.map((c) => <button key={c.label} type="button" onClick={() => onCase(c)} className="min-h-11 rounded-xl border border-ink/25 px-3 py-1.5 text-left leading-tight hover:border-agar-deep">{c.label}: {c.sys}/{c.dia}</button>)}
          </div>
        </div>
      )}
    </div>
  );
  return (
    <div className="p-5 text-[1.0625rem] leading-snug sm:p-6">
      <div className="flex items-baseline justify-between gap-3 border-b border-ink/15 pb-3">
        <span className="font-mono text-xl">{bp}</span>
        <span className="text-right text-[0.9688rem] text-ink-soft">Target: <b className="font-semibold text-ink">{plan.target}</b></span>
      </div>
      <h2 className={cx('mt-4 font-title text-2xl', TONE[plan.tone])}>{plan.title}</h2>
      {plan.drugs.length > 0 && (
        <ul className="mt-2">
          {plan.drugs.map((d, i) => {
            const drug = data.drugs[d.id];
            return (
              <li key={d.id} className="py-1.5">
                {i > 0 && <span className="text-[0.9688rem] text-ink-soft">{plan.join === 'or' ? 'or ' : 'with '}</span>}
                <span className="font-title text-[1.625rem] leading-tight text-agar-deep">{drug.name} {drug[d.dose]}</span>
                {' '}<span className="text-[0.9688rem] text-ink-soft">{drug.how}</span>
              </li>
            );
          })}
        </ul>
      )}
      {plan.add && <p className="mt-2">Already at full dose? Add <b className="font-semibold text-agar-deep">{data.drugs[plan.add].name} {data.drugs[plan.add].start}</b>, {data.drugs[plan.add].how}.</p>}
      {plan.note && <p className="mt-2">{plan.note}</p>}
      {plan.tone === 'ask' && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => onDanger(true)} className="min-h-12 rounded-xl bg-[#b0202e] font-semibold text-white">Yes</button>
          <button type="button" onClick={() => onDanger(false)} className="min-h-12 rounded-xl border border-ink/40 font-semibold">None of these</button>
        </div>
      )}
      {plan.why && <p className="mt-3">{data.why[plan.why]}</p>}
      {plan.next && <p className="mt-3 font-semibold">{plan.next}</p>}
      {plan.avoid.length > 0 && <Lines title="Do not give" tone="text-[#b0202e]" Icon={Ban} items={plan.avoid.map((a) => data.avoid[a])} />}
      {plan.checks.length > 0 && <Lines title="Check" tone="text-[#1f6b43]" Icon={Check} items={plan.checks} />}
      {plan.drugs.length > 0 && (
        <details className="mt-4 border-t border-ink/15 pt-1">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Why these drugs?<ChevronDown className="ml-1 size-4" aria-hidden /></summary>
          {[...plan.drugs.map((d) => d.id), ...(plan.add ? [plan.add] : [])].map((id) => <p key={id} className="mt-1.5"><b className="font-semibold">{data.drugs[id].name}:</b> {data.drugs[id].pick}</p>)}
        </details>
      )}
    </div>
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
