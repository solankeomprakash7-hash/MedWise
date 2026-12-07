import { AnimatePresence, motion } from 'framer-motion';
import type { Case, Option, Variant } from '../model';
import { finalRegimen, customOption } from '../model';
import { useMemo, useState } from 'react';
import { drugById } from '../../data';
import { groupVariants, itemVariants, spring, stagger } from '../../design/motion';
import { DrugToken } from '../../components/AwareChip';
import { Pressable } from '../../components/Pressable';

const kindStyle: Record<Option['kind'], { label: string; colour: string }> = {
  deescalate: { label: 'De-escalate', colour: '#2E9E6A' },
  continue: { label: 'Continue', colour: '#3f8fd6' },
  escalate: { label: 'Escalate', colour: '#E0A526' },
  stop: { label: 'Stop / switch', colour: '#d9576f' },
};

export function Decide({ c, v, empiric, option, setOption, days, setDays, onFinish, clinician = false }: {
  c: Case; v: Variant; empiric: string[]; option: Option | null; setOption: (o: Option) => void; days: number | null; setDays: (d: number) => void; onFinish: () => void; clinician?: boolean;
}) {
  // Clinicians get the options shuffled and unlabelled, so the answer isn't signposted.
  const options = useMemo(() => (clinician ? [...v.decision].sort(() => Math.random() - 0.5) : v.decision), [v, clinician]);
  const [building, setBuilding] = useState(false);
  const [own, setOwn] = useState<string[]>([]);
  const [route, setRoute] = useState<'IV' | 'PO'>('IV');
  const ownChosen = option != null && !v.decision.includes(option);
  const toggle = (d: string) => setOwn((r) => (r.includes(d) ? r.filter((x) => x !== d) : r.length >= 3 ? r : [...r, d]));
  return (
    <div className="flex flex-col gap-3 px-4 pb-4">
      <p className="label text-[10px] text-teal-ink">Your move</p>
      <h2 className="text-[22px] leading-tight text-ink">With the result in hand, what now?</h2>
      <motion.div className="flex flex-col gap-2" variants={groupVariants(stagger.base)} initial="hidden" animate="show">
        {options.map((o) => {
          const on = option === o;
          const reg = finalRegimen(o, empiric);
          const k = kindStyle[o.kind];
          return (
            <motion.div key={o.label} variants={itemVariants}>
              <Pressable
                onClick={() => setOption(o)}
                aria-pressed={on}
                className={`flex w-full items-center gap-3 rounded-[20px] px-3.5 py-3 text-left transition-shadow ${on ? 'glass-strong' : 'glass'}`}
                style={{ boxShadow: on ? `0 0 0 2px ${clinician ? 'var(--teal)' : k.colour}, var(--shadow)` : undefined }}
              >
                <div className="min-w-0 flex-1">
                  {!clinician && <span className="label text-[9.5px]" style={{ color: k.colour }}>{k.label}</span>}
                  <p className="text-[14.5px] leading-snug text-ink">{o.label}</p>
                </div>
                <div className="flex shrink-0 items-center -space-x-2">
                  {reg.length ? reg.map((d) => <DrugToken key={d} abbr={drugById[d].abbr} group={drugById[d].aware} size={32} />) : <span className="label text-[9.5px] text-ink-soft">None</span>}
                </div>
                {o.route !== '-' && <span className="label shrink-0 rounded-full bg-line px-1.5 py-0.5 text-[9px] text-ink">{o.regimen === 'same' ? 'IV' : o.route}</span>}
              </Pressable>
            </motion.div>
          );
        })}
        {clinician && (
          <motion.div variants={itemVariants} className={`rounded-[20px] px-3.5 py-3 ${ownChosen || building ? 'glass-strong' : 'glass'}`}
            style={{ boxShadow: ownChosen ? '0 0 0 2px var(--teal), var(--shadow)' : undefined }}>
            <Pressable onClick={() => setBuilding(!building)} className="flex w-full items-center justify-between text-left">
              <span className="text-[14.5px] text-ink">{ownChosen ? `Your regimen: ${own.map((d) => drugById[d].abbr).join(' + ') || 'none'} · ${route}` : 'Build my own regimen'}</span>
              <span className="label text-[9.5px] text-teal-ink">{building ? 'Close' : 'Open'}</span>
            </Pressable>
            {building && (
              <div className="mt-2.5">
                <div className="flex flex-wrap gap-2">
                  {[...new Set([...c.tray, ...empiric])].map((d) => (
                    <Pressable key={d} onClick={() => toggle(d)} aria-pressed={own.includes(d)} aria-label={drugById[d].name}
                      className={`rounded-full p-0.5 ${own.includes(d) ? 'ring-2 ring-teal' : 'opacity-70'}`}>
                      <DrugToken abbr={drugById[d].abbr} group={drugById[d].aware} size={36} />
                    </Pressable>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  {(['IV', 'PO'] as const).map((r) => (
                    <Pressable key={r} onClick={() => setRoute(r)} aria-pressed={route === r} className={`rounded-full px-3 py-1.5 text-[13px] ${route === r ? 'lit' : 'bg-line text-ink'}`}>{r === 'IV' ? 'IV' : 'Oral'}</Pressable>
                  ))}
                  <div className="flex-1" />
                  <Pressable onClick={() => { setOption(customOption(c, v, empiric, own, route)); setBuilding(false); }} className="lit rounded-full px-4 py-1.5 text-[13px] font-medium">
                    {own.length ? 'Use this' : 'Use no antibiotics'}
                  </Pressable>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
      <AnimatePresence>
        {option && (
          <motion.div key="dur" className="glass mt-1 rounded-[24px] px-4 py-3" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring.default}>
            <p className="label text-[9.5px] text-ink-soft">Total course</p>
            <div className="mt-2 flex items-center gap-2">
              {c.duration.options.map((d) => (
                <Pressable
                  key={d}
                  onClick={() => setDays(d)}
                  aria-pressed={days === d}
                  className={`relative flex-1 rounded-2xl py-2.5 text-center ${days === d ? 'text-white' : 'text-ink'}`}
                >
                  {days === d && <motion.span layoutId="days-pill" className="lit absolute inset-0 rounded-2xl" transition={spring.default} />}
                  <span className="relative font-mono text-[20px] tnum">{d === 0 ? '0' : d}</span>
                  <span className="relative block text-[10px] opacity-75">{d === 0 ? 'no course' : 'days'}</span>
                </Pressable>
              ))}
            </div>
            <Pressable disabled={days == null} onClick={onFinish} className={`mt-3 w-full rounded-full py-3 text-[15px] font-medium ${days != null ? 'lit' : 'bg-line text-ink-soft'}`}>
              See the outcome
            </Pressable>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
