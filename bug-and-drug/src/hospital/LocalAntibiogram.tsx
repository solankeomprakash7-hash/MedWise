import { motion } from 'framer-motion';
import { useState } from 'react';
import { baseCover, drugs, orgById } from '../data';
import { useAntibiogram } from '../store/antibiogram';
import { groupVariants, itemVariants, stagger } from '../design/motion';
import { tapFeedback } from '../systems/feedback';
import { Pressable } from '../components/Pressable';
import { DrugToken } from '../components/AwareChip';
import { BugCharacter } from '../components/BugCharacter';

/** The isolates a hospital lab reports most often. */
const ORGS = ['ecoli', 'kpn', 'pae', 'acin', 'mssa', 'efae', 'entb', 'prot', 'typh'];
const tone = (v: number) => (v >= 80 ? 'text-ok' : v >= 60 ? 'text-ink' : 'text-rose');

/** Enter your own hospital's percent-susceptible numbers. The map, cards and drill then use them. */
export function LocalAntibiogram() {
  const pct = useAntibiogram((s) => s.pct);
  const name = useAntibiogram((s) => s.name);
  const { set, setName, importText, clear } = useAntibiogram.getState();
  const [org, setOrg] = useState('ecoli');
  const [mode, setMode] = useState<'edit' | 'paste'>('edit');
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [confirm, setConfirm] = useState(false);
  const count = Object.keys(pct).length;
  const list = drugs.filter((d) => !d.siteOnly && ['covered', 'variable'].includes(baseCover(d.id, org).kind));

  const asText = () => Object.entries(pct).map(([k, v]) => { const [d, o] = k.split(':'); return `${orgById[o]?.short ?? o}, ${d}, ${v}`; }).join('\n');
  const copy = async () => {
    const t = asText();
    try { await navigator.clipboard.writeText(t); setMsg('Copied. Paste it anywhere to keep a backup.'); }
    catch { setMode('paste'); setText(t); setMsg('Copy blocked here. Select the text below and copy it.'); }
  };

  return (
    <div className="flex flex-col gap-3 px-5 pb-4">
      <p className="text-[14px] leading-snug text-ink">Type in your lab's percent susceptible. Under 60% turns a drug red on the map.</p>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Hospital and year, for example AIIMS 2025"
        className="glass rounded-2xl px-3 py-2.5 text-[14px] text-ink outline-none placeholder:text-ink-soft" aria-label="Antibiogram name" />
      <div className="flex gap-2">
        {(['edit', 'paste'] as const).map((m) => (
          <Pressable key={m} onClick={() => setMode(m)} className={`rounded-full px-3.5 py-1.5 text-[13px] ${mode === m ? 'lit' : 'bg-line text-ink'}`}>{m === 'edit' ? 'Enter by bug' : 'Paste a list'}</Pressable>
        ))}
        <span className="ml-auto self-center font-mono text-[11.5px] text-ink-soft">{count} saved</span>
      </div>

      {mode === 'edit' ? (
        <>
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            {ORGS.map((o) => {
              const n = Object.keys(pct).filter((k) => k.endsWith(`:${o}`)).length;
              return (
                <Pressable key={o} onClick={() => { tapFeedback(); setOrg(o); }} aria-pressed={org === o}
                  className={`flex shrink-0 flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 ${org === o ? 'glass-strong ring-2 ring-teal' : 'glass'}`}>
                  <BugCharacter look={orgById[o]} size={30} />
                  <span className="text-[10.5px] text-ink">{orgById[o].short}{n > 0 && <span className="text-teal-ink"> · {n}</span>}</span>
                </Pressable>
              );
            })}
          </div>
          <motion.div key={org} className="flex flex-col gap-1.5" variants={groupVariants(stagger.tight)} initial="hidden" animate="show">
            {list.map((d) => {
              const v = pct[`${d.id}:${org}`];
              return (
                <motion.label key={d.id} variants={itemVariants} className="glass flex items-center gap-2.5 rounded-[16px] px-3 py-1.5">
                  <DrugToken abbr={d.abbr} group={d.aware} size={28} />
                  <span className="flex-1 truncate text-[13.5px] text-ink">{d.name}</span>
                  <input inputMode="numeric" value={v ?? ''} placeholder="—" aria-label={`${d.name} percent susceptible for ${orgById[org].short}`}
                    onChange={(e) => { const t = e.target.value.replace(/[^0-9]/g, ''); set(d.id, org, t === '' ? null : Number(t)); }}
                    className={`w-14 rounded-xl bg-line px-2 py-1.5 text-right font-mono text-[14px] outline-none ${v != null ? tone(v) : 'text-ink'}`} />
                  <span className="font-mono text-[11px] text-ink-soft">%</span>
                </motion.label>
              );
            })}
          </motion.div>
        </>
      ) : (
        <>
          <p className="text-[12.5px] leading-snug text-ink-soft">One line each: bug, drug, percent. For example: Klebsiella, meropenem, 58</p>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} aria-label="Antibiogram list"
            placeholder={'E. coli, ceftriaxone, 38\nKlebsiella, meropenem, 58\nPseudomonas, amikacin, 74'}
            className="glass rounded-2xl px-3 py-2.5 font-mono text-[12.5px] text-ink outline-none placeholder:text-ink-soft" />
          <Pressable onClick={() => { const r = importText(text); setMsg(`Added ${r.added}.${r.skipped.length ? ` Could not read ${r.skipped.length} line${r.skipped.length === 1 ? '' : 's'}.` : ''}`); }}
            className="lit self-start rounded-full px-4 py-2 text-[14px]">Import</Pressable>
        </>
      )}

      {msg && <p className="text-[12.5px] text-teal-ink" role="status">{msg}</p>}
      <div className="flex items-center gap-3 pt-1">
        <Pressable onClick={copy} disabled={!count} className="rounded-full bg-line px-3.5 py-1.5 text-[13px] text-ink disabled:opacity-40">Copy as text</Pressable>
        {confirm ? (
          <>
            <Pressable onClick={() => { clear(); setConfirm(false); setMsg('Cleared. Back to the general data.'); }} className="rounded-full bg-rose/15 px-3 py-1.5 text-[13px] text-rose">Clear all</Pressable>
            <Pressable onClick={() => setConfirm(false)} className="text-[13px] text-ink-soft">Keep</Pressable>
          </>
        ) : (
          <Pressable onClick={() => setConfirm(true)} disabled={!count} className="text-[13px] text-ink-soft underline underline-offset-4 disabled:opacity-40">Clear</Pressable>
        )}
      </div>
      <p className="text-[11px] leading-snug text-ink-soft">Stays on this phone only. Numbers only override drugs that normally work on that bug.</p>
    </div>
  );
}
