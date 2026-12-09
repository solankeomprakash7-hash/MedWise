import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { drugs } from '../data';
import { groupVariants, itemVariants, stagger } from '../design/motion';
import { Pressable } from '../components/Pressable';
import { Segmented } from '../components/Segmented';
import { Sheet } from '../components/Sheet';
import { DrugToken } from '../components/AwareChip';
import { cardById, cards, crcl, syndromes } from './guide';
import { GuideFlow } from './GuideFlow';
import { BodyMap, siteById } from './BodyMap';
import { BugCharacter } from '../components/BugCharacter';
import { orgById } from '../data';
import { useNav } from '../store/nav';
import { synById } from './guide';

type Mode = 'guide' | 'none' | 'tools';

/** Decide: the bedside answer in a few taps. Syndrome first, no-antibiotic first, stop date always. */
export function DecideScreen() {
  const [mode, setMode] = useState<Mode>('guide');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [card, setCard] = useState<string | null>(null);
  const [site, setSite] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const pickSite = (id: string) => { setSite(id); setSheet(true); };
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? syndromes.filter((s) => `${s.name} ${s.short} ${s.intro}`.toLowerCase().includes(t)) : syndromes;
  }, [q]);

  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-6">
      <header className="px-5 pt-1">
        <p className="label text-teal-ink">Decide · adults</p>
        <h1 className="text-[26px] leading-tight text-ink">Does this patient need an antibiotic?</h1>
      </header>
      <div className="px-4 pt-3">
        <Segmented<Mode> id="decide-mode" value={mode} onChange={setMode} options={[['guide', 'By problem'], ['none', 'No antibiotic'], ['tools', 'Tools']]} />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {mode === 'guide' && (
          <motion.div key="guide" className="px-4 pt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
            {!q && (
              <div className="glass-strong rounded-[26px] px-2 pt-3 pb-2">
                <p className="label px-3 text-[10px] text-teal-ink">Start here · where is the infection?</p>
                <BodyMap active={site} onPick={pickSite} />
                <div className="flex gap-2 px-2 pt-1">
                  <Pressable onClick={() => setOpen('surgery')} className="glass min-h-11 flex-1 rounded-full text-[13px] text-ink">Before surgery</Pressable>
                  <Pressable onClick={() => setMode('none')} className="glass min-h-11 flex-1 rounded-full text-[13px] text-ink">Probably viral</Pressable>
                </div>
              </div>
            )}
            <p className="label px-1 pt-4 pb-1.5 text-[10px] text-ink-soft">Or search all {syndromes.length} problems</p>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: fever, urine, cough, surgery" aria-label="Search problems"
              className="glass w-full rounded-2xl px-4 py-3 text-[15px] text-ink outline-none placeholder:text-ink-soft" />
            {(['community', 'fever', 'hospital'] as const).map((g) => {
              const items = list.filter((s) => s.group === g);
              if (!items.length) return null;
              return (
                <div key={g} className="pt-4">
                  <p className="label px-1 pb-1.5 text-[10px] text-ink-soft">{g === 'community' ? 'Clinic and emergency' : g === 'fever' ? 'Fever and tropical infections' : 'In hospital'}</p>
                  <motion.div className="flex flex-col gap-2" variants={groupVariants(stagger.tight)} initial="hidden" animate="show">
                    {items.map((s) => (
                      <motion.div key={s.id} variants={itemVariants}>
                        <Pressable onClick={() => setOpen(s.id)} className="glass flex w-full items-center gap-3 rounded-[20px] px-4 py-3 text-left">
                          <div className="min-w-0 flex-1">
                            <p className="text-[15.5px] leading-tight text-ink">{s.name}</p>
                            <p className="mt-0.5 truncate text-[12.5px] text-ink-soft">{s.short}</p>
                          </div>
                          <span className="text-[18px] text-ink-soft" aria-hidden>›</span>
                        </Pressable>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              );
            })}
            {!list.length && <p className="px-1 pt-6 text-[14px] text-ink-soft">Nothing matches yet. Try "fever" or "urine".</p>}
          </motion.div>
        )}
        {mode === 'none' && (
          <motion.div key="none" className="flex flex-col gap-2 px-4 pt-3" variants={groupVariants(stagger.tight)} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.1 } }}>
            <p className="px-1 pb-1 text-[13.5px] leading-snug text-ink-soft">The commonest reasons antibiotics are given for nothing, with words for the patient.</p>
            {cards.map((c) => (
              <motion.div key={c.id} variants={itemVariants}>
                <Pressable onClick={() => setCard(c.id)} className="glass flex w-full flex-col rounded-[20px] px-4 py-3 text-left">
                  <p className="text-[15.5px] leading-tight text-ink">{c.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-ink-soft">{c.why}</p>
                </Pressable>
              </motion.div>
            ))}
          </motion.div>
        )}
        {mode === 'tools' && (
          <motion.div key="tools" className="flex flex-col gap-3 px-4 pt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
            <KidneyTool />
            <TimeOut />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{open && <GuideFlow key={open} id={open} onClose={() => setOpen(null)} onOpenCard={setCard} />}</AnimatePresence>
      <Sheet open={sheet && !!site} onClose={() => setSheet(false)} label={site ? siteById[site].name : 'Site'}
        title={site && <h2 className="text-[22px] leading-tight text-ink">{siteById[site].name}</h2>}>
        {site && <SitePanel id={site} onPick={(id) => { setSheet(false); setOpen(id); }} />}
      </Sheet>
      <Sheet open={!!card} onClose={() => setCard(null)} label="What to tell the patient" title={card ? cardById[card].title : ''} z={70}>
        {card && <ScriptCard id={card} />}
      </Sheet>
    </div>
  );
}

function ScriptCard({ id }: { id: string }) {
  const c = cardById[id];
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  return (
    <div className="flex flex-col gap-3 px-5 pb-5">
      <p className="text-[14px] leading-snug text-ink-soft">{c.why}</p>
      <Segmented<'en' | 'hi'> id="script-lang" small value={lang} onChange={setLang} options={[['en', 'English'], ['hi', 'हिंदी']]} />
      <blockquote className="glass rounded-[20px] px-4 py-3.5 text-[17px] leading-snug text-ink" lang={lang}>{c[lang]}</blockquote>
      <p className="text-[13.5px] leading-snug text-ink"><span className="label mr-1.5 text-[9px] text-rose">Come back if</span>{c.back}</p>
      <p className="text-[11px] leading-snug text-ink-soft">{c.source}. Not yet clinically reviewed.</p>
    </div>
  );
}

/** Cockcroft-Gault, then which common drugs need a dose change. Teaching, not dosing. */
function KidneyTool() {
  const [age, setAge] = useState('');
  const [kg, setKg] = useState('');
  const [cr, setCr] = useState('');
  const [female, setFemale] = useState(false);
  const v = crcl(Number(age), Number(kg), Number(cr), female);
  const band = v == null ? null : v >= 50 ? { t: 'Usual doses for most drugs', c: 'text-ok' } : v >= 30 ? { t: 'Reduce several drugs', c: 'text-ink' } : v >= 10 ? { t: 'Reduce most renal drugs; avoid nitrofurantoin', c: 'text-rose' } : { t: 'Severe: ask pharmacy for every dose', c: 'text-rose' };
  const renal = drugs.filter((d) => d.dose.renalAdjust).slice(0, 14);
  const field = (label: string, val: string, set: (s: string) => void, unit: string) => (
    <label className="flex flex-1 flex-col gap-1">
      <span className="label text-[9px] text-ink-soft">{label}</span>
      <span className="flex items-baseline gap-1 rounded-xl bg-line px-2.5 py-2">
        <input inputMode="decimal" value={val} onChange={(e) => set(e.target.value.replace(/[^0-9.]/g, ''))} aria-label={label} className="w-full bg-transparent font-mono text-[16px] text-ink outline-none" />
        <span className="text-[11px] text-ink-soft">{unit}</span>
      </span>
    </label>
  );
  return (
    <div className="glass-strong rounded-[24px] px-4 py-4">
      <p className="label text-[10px] text-teal-ink">Kidney function</p>
      <p className="text-[16px] leading-tight text-ink">Creatinine clearance (Cockcroft-Gault)</p>
      <div className="mt-3 flex gap-2">
        {field('Age', age, setAge, 'yr')}
        {field('Weight', kg, setKg, 'kg')}
        {field('Creatinine', cr, setCr, 'mg/dL')}
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <Segmented<'m' | 'f'> id="crcl-sex" small value={female ? 'f' : 'm'} onChange={(x) => setFemale(x === 'f')} options={[['m', 'Male'], ['f', 'Female']]} />
        <span className="font-mono text-[22px] text-ink tnum">{v == null ? '—' : Math.max(0, Math.round(v))}<span className="ml-1 text-[11px] text-ink-soft">mL/min</span></span>
      </div>
      {band && <p className={`mt-1 text-[13.5px] ${band.c}`}>{band.t}</p>}
      <p className="label mt-3 text-[9px] text-ink-soft">These need adjusting when kidneys are weak</p>
      <div className="no-scrollbar mt-1.5 flex gap-1.5 overflow-x-auto pb-1">
        {renal.map((d) => <DrugToken key={d.id} abbr={d.abbr} group={d.aware} size={30} />)}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-ink-soft">Uses actual body weight. In obesity or unstable kidneys, check with pharmacy.</p>
    </div>
  );
}

const TO = [
  { id: 'infection', q: 'Is there still good evidence of a bacterial infection?', no: 'Stop the antibiotic today.' },
  { id: 'culture', q: 'Is a culture result back?', yes: 'Narrow to the narrowest drug that covers it.', no: 'Chase it; plan to narrow when it lands.' },
  { id: 'oral', q: 'Afebrile, improving and able to swallow?', yes: 'Switch IV to oral today.' },
  { id: 'days', q: 'Is the stop date written on the chart?', no: 'Write it now: most infections need 5 to 7 days.' },
] as const;

/** The day-3 antibiotic time-out: four questions, each with its action. */
function TimeOut() {
  const [a, setA] = useState<Record<string, boolean>>({});
  const actions = TO.map((t) => (a[t.id] === true ? ('yes' in t ? t.yes : null) : a[t.id] === false ? ('no' in t ? t.no : null) : null)).filter(Boolean) as string[];
  const stop = a.infection === false;
  return (
    <div className="glass-strong rounded-[24px] px-4 py-4">
      <p className="label text-[10px] text-teal-ink">Day 2 to 3 time-out</p>
      <p className="text-[16px] leading-tight text-ink">Review every antibiotic at 48 to 72 hours</p>
      <div className="mt-3 flex flex-col gap-2.5">
        {TO.map((t) => (
          <div key={t.id} className={stop && t.id !== 'infection' ? 'opacity-40' : ''}>
            <p className="text-[13.5px] leading-snug text-ink">{t.q}</p>
            <div className="mt-1 flex gap-1.5">
              {([true, false] as const).map((v) => (
                <Pressable key={String(v)} disabled={stop && t.id !== 'infection'} onClick={() => setA((x) => ({ ...x, [t.id]: v }))} aria-pressed={a[t.id] === v}
                  className={`rounded-full px-3.5 py-1 text-[13px] ${a[t.id] === v ? 'lit' : 'bg-line text-ink'}`}>{v ? 'Yes' : 'No'}</Pressable>
              ))}
            </div>
          </div>
        ))}
      </div>
      {actions.length > 0 && (
        <div className="mt-3 flex flex-col gap-1 rounded-2xl bg-line px-3 py-2.5">
          {(stop ? actions.slice(0, 1) : actions).map((x) => <p key={x} className="text-[13.5px] leading-snug text-ink">{x}</p>)}
        </div>
      )}
      <p className="mt-2 text-[11px] leading-snug text-ink-soft">CDC Core Elements of Hospital Antibiotic Stewardship 2019.</p>
    </div>
  );
}

/** A body site: who lives there, then the problems to choose from. Site, then bug, then drug. */
function SitePanel({ id, onPick }: { id: string; onPick: (syndrome: string) => void }) {
  const st = siteById[id];
  const openDetail = useNav((s) => s.openDetail);
  return (
    <div className="flex flex-col gap-3 px-5 pb-5">
      <p className="text-[14px] leading-snug text-ink-soft">{st.line}</p>
      <div>
        <p className="label text-[9.5px] text-teal-ink">Usual bugs here</p>
        <motion.div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pt-1.5" variants={groupVariants(stagger.tight)} initial="hidden" animate="show">
          {st.bugs.map((b) => orgById[b] && (
            <motion.div key={b} variants={itemVariants}>
              <Pressable onClick={() => openDetail({ kind: 'bug', id: b })} className="flex w-[82px] shrink-0 flex-col items-center gap-1 rounded-2xl py-1">
                <BugCharacter look={orgById[b]} size={46} />
                <span className="text-center text-[10.5px] leading-tight text-ink">{orgById[b].short}</span>
              </Pressable>
            </motion.div>
          ))}
        </motion.div>
      </div>
      <div>
        <p className="label text-[9.5px] text-ink-soft">Choose the problem</p>
        <motion.div className="flex flex-col gap-2 pt-1.5" variants={groupVariants(stagger.tight)} initial="hidden" animate="show">
          {st.syndromes.map((sid) => synById[sid] && (
            <motion.div key={sid} variants={itemVariants}>
              <Pressable onClick={() => onPick(sid)} className="glass flex w-full items-center gap-3 rounded-[20px] px-4 py-3 text-left">
                <div className="min-w-0 flex-1">
                  <p className="text-[15.5px] leading-tight text-ink">{synById[sid].name}</p>
                  <p className="mt-0.5 truncate text-[12.5px] text-ink-soft">{synById[sid].short}</p>
                </div>
                {synById[sid].group === 'hospital' && <span className="label shrink-0 rounded-full bg-line px-1.5 py-0.5 text-[10px] text-ink-soft">Ward</span>}
                <span className="text-[18px] text-ink-soft" aria-hidden>›</span>
              </Pressable>
            </motion.div>
          ))}
        </motion.div>
      </div>
      <p className="font-mono text-[10.5px] leading-snug text-ink-soft">{st.source}</p>
    </div>
  );
}
