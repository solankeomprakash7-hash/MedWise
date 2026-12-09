import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useHospital, deptIndex, depts, hospitalMeta, type Dept, type Prev } from '../store/hospital';
import { orgById, drugById } from '../data';
import { groupVariants, itemVariants, spring, stagger, ease } from '../design/motion';
import { useReducedMotion } from '../systems/motionPrefs';
import { Pressable } from '../components/Pressable';
import { Segmented } from '../components/Segmented';
import { BugCharacter } from '../components/BugCharacter';
import { DrugToken } from '../components/AwareChip';
import { Sheet } from '../components/Sheet';
import { IsoHospital } from './IsoHospital';
import { WardRound } from './WardRound';
import { LocalAntibiogram } from './LocalAntibiogram';
import { useTrack } from '../store/profile';
import { useAntibiogram } from '../store/antibiogram';

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** The Evolving Hospital: every mission's prescribing pushes resistance up or lets it settle. */
export function HospitalScreen() {
  const prev = useHospital((s) => s.prev);
  const snapshot = useHospital((s) => s.snapshot);
  const reportDue = useHospital((s) => s.reportDue);
  const week = useHospital((s) => s.week);
  const left = useHospital((s) => s.missionsSinceReport);
  const log = useHospital((s) => s.log);
  const [dept, setDept] = useState<Dept>('casualty');
  const [report, setReport] = useState<{ before: Prev; after: Prev; week: number } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [round, setRound] = useState(false);
  const [abg, setAbg] = useState(false);
  const clinician = useTrack() === 'clinician';
  const abgCount = useAntibiogram((s) => Object.keys(s.pct).length);
  const abgName = useAntibiogram((s) => s.name);
  const heat = Object.fromEntries(depts.map((d) => [d, deptIndex(prev, d)])) as Record<Dept, number>;
  const meta = hospitalMeta.departments.find((d) => d.id === dept)!;
  const recent = [...new Set(log.slice(-6).flatMap((l) => l.drugs))].slice(0, 8);

  const openReport = () => {
    const w = week;
    const r = useHospital.getState().takeReport();
    setReport({ ...r, week: w });
  };

  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-4">
      <motion.div variants={groupVariants(stagger.base)} initial="hidden" animate="show">
        <motion.header variants={itemVariants} className="px-5 pt-1">
          <p className="label text-teal-ink">Evolving Hospital · Week {week}</p>
          <h1 className="text-[26px] leading-tight text-ink">Every prescription changes the next patient's bugs.</h1>
        </motion.header>
        <motion.div variants={itemVariants} className="px-3 pt-2">
          <div className="glass-strong overflow-hidden rounded-[28px] pt-1">
            <IsoHospital heat={heat} selected={dept} onSelect={setDept} />
            <div className="flex items-center justify-between px-4 pb-3">
              <Segmented<Dept> id="hosp-dept" small value={dept} onChange={setDept} options={[['casualty', 'Casualty'], ['ward', 'Ward'], ['icu', 'ICU']]} />
              <span className="font-mono text-[12px] text-ink-soft tnum">{pct(heat[dept])}</span>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="px-3 pt-3">
          {reportDue ? (
            <motion.div className="rounded-[24px] p-[2px]" style={{ background: 'linear-gradient(120deg,#e0475f,#e2a946,#18ab97,#e0475f)', backgroundSize: '300% 100%' }}
              animate={{ backgroundPositionX: ['0%', '100%'] }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
              <Pressable onClick={openReport} className="glass-strong flex w-full items-center gap-3 rounded-[22px] px-4 py-3 text-left">
                <div className="flex-1">
                  <p className="label text-[9.5px] text-rose">Microbiology lab</p>
                  <p className="text-[17px] text-ink">Week {week} antibiogram is in</p>
                </div>
                <span className="lit rounded-full px-3 py-1.5 text-[13px]">Open</span>
              </Pressable>
            </motion.div>
          ) : (
            <div className="glass flex items-center gap-3 rounded-[22px] px-4 py-3">
              <div className="flex-1">
                <p className="label text-[9.5px] text-ink-soft">Next antibiogram</p>
                <p className="text-[15px] text-ink">After {Math.max(1, 3 - left)} more mission{3 - left === 1 ? '' : 's'}</p>
              </div>
              <div className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className={`h-2 w-5 rounded-full ${i < left ? 'lit' : 'bg-line'}`} />)}</div>
            </div>
          )}
        </motion.div>

        {clinician && (
          <motion.div variants={itemVariants} className="flex gap-2 px-3 pt-3">
            <Pressable onClick={() => setRound(true)} className="glass-strong flex-1 rounded-[22px] px-4 py-3 text-left">
              <p className="label text-[9.5px] text-teal-ink">Ward Round</p>
              <p className="text-[15px] leading-tight text-ink">Six beds. Switch, narrow or stop.</p>
            </Pressable>
            <Pressable onClick={() => setAbg(true)} className="glass flex-1 rounded-[22px] px-4 py-3 text-left">
              <p className="label text-[9.5px] text-ink-soft">My antibiogram</p>
              <p className="truncate text-[15px] leading-tight text-ink">{abgCount ? (abgName || `${abgCount} numbers`) : 'Add your hospital'}</p>
            </Pressable>
          </motion.div>
        )}

        <motion.div variants={itemVariants} className="px-5 pt-4">
          <p className="label text-[10px] text-ink-soft">{meta.name}</p>
          <p className="text-[15px] text-ink">{meta.line}</p>
        </motion.div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={dept} className="flex flex-col gap-1.5 px-3 pt-2" variants={groupVariants(stagger.tight)} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
            {hospitalMeta.phenotypes.map((ph) => {
              const v = prev[dept][ph.id], was = snapshot[dept][ph.id];
              const delta = v - was;
              return (
                <motion.div key={ph.id} variants={itemVariants} className="glass flex items-center gap-2.5 rounded-[18px] px-3 py-2">
                  <BugCharacter look={orgById[ph.org]} size={30} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[13.5px] text-ink">{ph.name}</p>
                      <p className="shrink-0 font-mono text-[12.5px] tnum text-ink">{pct(v)}</p>
                    </div>
                    <Meter value={v} was={was} />
                  </div>
                  <Arrow delta={delta} />
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {recent.length > 0 && (
          <motion.div variants={itemVariants} className="px-5 pt-4">
            <p className="label text-[10px] text-ink-soft">Recently prescribed here</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">{recent.map((d) => <DrugToken key={d} abbr={drugById[d].abbr} group={drugById[d].aware} size={30} />)}</div>
          </motion.div>
        )}
        <motion.p variants={itemVariants} className="px-5 pt-4 text-[11.5px] leading-snug text-ink-soft">A teaching model, not real surveillance data. {hospitalMeta.source}.</motion.p>
        <motion.div variants={itemVariants} className="px-5 pt-2">
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-ink">Reset the hospital to week 1?</span>
              <Pressable onClick={() => { useHospital.getState().reset(); setConfirmReset(false); }} className="rounded-full bg-rose/15 px-3 py-1.5 text-[13px] text-rose">Reset</Pressable>
              <Pressable onClick={() => setConfirmReset(false)} className="rounded-full bg-line px-3 py-1.5 text-[13px] text-ink">Keep</Pressable>
            </div>
          ) : (
            <Pressable onClick={() => setConfirmReset(true)} className="min-h-11 px-3 text-[13px] text-ink-soft underline underline-offset-4">Reset hospital</Pressable>
          )}
        </motion.div>
      </motion.div>

      <Sheet open={!!report} onClose={() => setReport(null)} label="Antibiogram" title={report ? `Week ${report.week} antibiogram` : ''}>
        {report && <Antibiogram before={report.before} after={report.after} />}
      </Sheet>
      <Sheet open={abg} onClose={() => setAbg(false)} label="My antibiogram" title="My hospital antibiogram">
        <LocalAntibiogram />
      </Sheet>
      <AnimatePresence>{round && <WardRound key="wr" onClose={() => setRound(false)} />}</AnimatePresence>
    </div>
  );
}

function Meter({ value, was }: { value: number; was: number }) {
  return (
    <div className="relative mt-1 h-1.5 overflow-hidden rounded-full bg-line">
      <motion.div className="absolute inset-y-0 left-0 w-full origin-left rounded-full"
        style={{ background: value > 0.5 ? '#d9576f' : value > 0.25 ? '#e2a946' : '#2E9E6A' }}
        initial={{ scaleX: was }} animate={{ scaleX: value }} transition={{ duration: 0.9, ease: ease.enter }} />
      <span className="absolute inset-y-0 w-px bg-ink/50" style={{ left: `${was * 100}%` }} />
    </div>
  );
}

function Arrow({ delta }: { delta: number }) {
  if (Math.abs(delta) < 0.005) return <span className="w-9 shrink-0 text-right font-mono text-[11px] text-ink-soft">—</span>;
  const up = delta > 0;
  return (
    <span className={`flex w-9 shrink-0 items-center justify-end gap-0.5 font-mono text-[11px] tnum ${up ? 'text-rose' : 'text-ok'}`}>
      <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden style={{ transform: up ? undefined : 'rotate(180deg)' }}><path d="M5 1l4 6H1z" fill="currentColor" /></svg>
      {Math.round(Math.abs(delta) * 100)}
    </span>
  );
}

/** The weekly antibiogram: bars grow from last week's value; red arrows mark what got worse. */
function Antibiogram({ before, after }: { before: Prev; after: Prev }) {
  const reduced = useReducedMotion();
  const [d, setD] = useState<Dept>('icu');
  const worse = hospitalMeta.phenotypes.filter((ph) => depts.some((x) => after[x][ph.id] - before[x][ph.id] > 0.01)).length;
  return (
    <div className="flex flex-col gap-3 px-5 pb-3">
      <p className="text-[15px] leading-snug text-ink">
        {worse === 0 ? 'Resistance held or fell this week. Good stewardship shows.' : `${worse} resistance pattern${worse === 1 ? '' : 's'} rose this week.`}
      </p>
      <Segmented<Dept> id="abg-dept" small value={d} onChange={setD} options={[['casualty', 'Casualty'], ['ward', 'Ward'], ['icu', 'ICU']]} />
      <div key={d} className="flex flex-col gap-2.5">
        {hospitalMeta.phenotypes.map((ph, i) => {
          const a = before[d][ph.id], b = after[d][ph.id];
          const delta = b - a;
          const up = delta > 0.005, down = delta < -0.005;
          return (
            <div key={ph.id}>
              <div className="flex items-baseline justify-between">
                <p className="truncate text-[13px] text-ink">{ph.name.replace('Carbapenem-resistant', 'CR')}{ph.id !== 'cdiff' && <span className="font-mono text-[10.5px] text-ink-soft"> · R to {ph.drug.toLowerCase()}</span>}</p>
                <span className="font-mono text-[12px] tnum text-ink">{pct(b)}</span>
              </div>
              <div className="relative mt-1 h-3 overflow-visible rounded-full bg-line">
                <motion.div className="absolute inset-y-0 left-0 w-full origin-left rounded-full"
                  style={{ background: b > 0.5 ? 'linear-gradient(90deg,#e2626d,#9e1c1c)' : b > 0.25 ? 'linear-gradient(90deg,#f2bd45,#e2626d)' : 'linear-gradient(90deg,#3fcf8e,#2E9E6A)' }}
                  initial={{ scaleX: reduced ? b : a }} animate={{ scaleX: b }}
                  transition={{ delay: reduced ? 0 : 0.25 + i * 0.08, duration: 1.1, ease: ease.enter }} />
                {(up || down) && (
                  <motion.span className={`absolute -top-1 flex h-5 items-center gap-0.5 font-mono text-[10.5px] ${up ? 'text-rose' : 'text-ok'}`}
                    style={{ left: `calc(${Math.min(b, 0.86) * 100}% + 6px)` }}
                    initial={{ opacity: 0, y: up ? 6 : -6 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ ...spring.playful, delay: reduced ? 0 : 1.1 + i * 0.08 }}>
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden style={{ transform: up ? undefined : 'rotate(180deg)' }}><path d="M5 0l5 8H0z" fill="currentColor" /></svg>
                    {up ? '+' : '−'}{Math.round(Math.abs(delta) * 100)}
                  </motion.span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-[11.5px] leading-snug text-ink-soft">CR means carbapenem-resistant. Bars show the share of isolates resistant to the named drug. Teaching model; follow your local antibiogram.</p>
    </div>
  );
}
