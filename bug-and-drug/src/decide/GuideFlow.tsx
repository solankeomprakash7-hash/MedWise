import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { drugById } from '../data';
import { ease, spring } from '../design/motion';
import { tapFeedback } from '../systems/feedback';
import { Pressable } from '../components/Pressable';
import { DrugToken } from '../components/AwareChip';
import { CloseIcon } from '../components/Icons';
import { GlossText } from '../components/Gloss';
import { cardById, stopDate, synById, type Outcome, type Rx } from './guide';

const KIND = {
  none: { label: 'No antibiotic', tone: 'var(--ok)' },
  treat: { label: 'Treat', tone: 'var(--teal)' },
  refer: { label: 'Act now', tone: 'var(--rose)' },
} as const;

/** One syndrome, one question at a time, ending in a clear answer: none, a regimen, or act now. */
export function GuideFlow({ id, onClose, onOpenCard, onOutcome }: { id: string; onClose: () => void; onOpenCard?: (id: string) => void; onOutcome?: () => void }) {
  const [synId, setSynId] = useState(id);
  const s = synById[synId];
  const [trail, setTrail] = useState<{ node: string; ans: boolean }[]>([]);
  const [at, setAt] = useState(s.start);
  const outcome: Outcome | undefined = s.outcomes[at];
  const node = s.nodes[at];
  useEffect(() => { if (outcome) onOutcome?.(); }, [outcome, onOutcome]);

  const answer = (yes: boolean) => {
    tapFeedback();
    setTrail((t) => [...t, { node: at, ans: yes }]);
    setAt(yes ? node.yes : node.no);
  };
  const back = () => {
    const last = trail.at(-1);
    if (!last) return;
    setTrail((t) => t.slice(0, -1));
    setAt(last.node);
  };
  const restart = (sid = synId) => { setSynId(sid); setTrail([]); setAt(synById[sid].start); };

  return (
    <motion.div className="fixed inset-0 z-[55] flex flex-col bg-sky/75 backdrop-blur-xl" role="dialog" aria-label={s.name}
      initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40, transition: { duration: 0.22, ease: ease.exit } }} transition={spring.default}>
      <div className="flex items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+12px)] pb-2">
        <Pressable onClick={onClose} aria-label="Close guide" className="glass-strong grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink"><CloseIcon /></Pressable>
        <div className="min-w-0 flex-1">
          <p className="label truncate text-[9.5px] text-teal-ink">{s.group === 'hospital' ? 'Hospital' : 'Clinic or ward'} · adults</p>
          <p className="truncate text-[17px] leading-tight text-ink">{s.name}</p>
        </div>
      </div>
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-1 pb-[calc(env(safe-area-inset-bottom)+20px)]">
        {trail.length === 0 && <p className="px-1 pb-3 text-[14px] leading-snug text-ink-soft"><GlossText text={s.intro} /></p>}
        {trail.length > 0 && (
          <div className="flex flex-col gap-1.5 pb-3">
            {trail.map((t, i) => (
              <div key={i} className="flex items-start gap-2 px-1">
                <span className={`label mt-0.5 shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] ${t.ans ? 'bg-teal/20 text-teal-ink' : 'bg-line text-ink-soft'}`}>{t.ans ? 'Yes' : 'No'}</span>
                <span className="line-clamp-2 text-[12.5px] leading-snug text-ink-soft">{s.nodes[t.node].q}</span>
              </div>
            ))}
          </div>
        )}
        <AnimatePresence mode="wait" initial={false}>
          {node ? (
            <motion.div key={at} className="glass-strong rounded-[26px] px-5 py-5" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24, transition: { duration: 0.12 } }} transition={spring.default}>
              <p className="label text-[9.5px] text-ink-soft">Question {trail.length + 1}</p>
              <p className="mt-1 text-[19px] leading-snug text-ink"><GlossText text={node.q} /></p>
              <div className="mt-5 flex gap-2.5">
                <Pressable onClick={() => answer(true)} className="lit flex-1 rounded-full py-3 text-[16px] font-medium">Yes</Pressable>
                <Pressable onClick={() => answer(false)} className="glass flex-1 rounded-full py-3 text-[16px] text-ink">No</Pressable>
              </div>
              {trail.length > 0 && <Pressable onClick={back} className="mt-3 text-[13px] text-ink-soft underline underline-offset-4">Back one step</Pressable>}
            </motion.div>
          ) : outcome ? (
            <motion.div key={at} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={spring.default} className="flex flex-col gap-3">
              <Result o={outcome} />
              {outcome.script && cardById[outcome.script] && onOpenCard && (
                <Pressable onClick={() => onOpenCard?.(outcome.script!)} className="glass flex items-center justify-between rounded-[20px] px-4 py-3 text-left">
                  <span className="text-[14.5px] text-ink">What to tell the patient</span>
                  <span className="label text-[9.5px] text-teal-ink">English · हिंदी</span>
                </Pressable>
              )}
              {outcome.link && synById[outcome.link] && (
                <Pressable onClick={() => restart(outcome.link)} className="lit rounded-full py-3 text-[15px] font-medium">Open: {synById[outcome.link].name}</Pressable>
              )}
              <div className="flex gap-4 px-1">
                <Pressable onClick={back} className="text-[13px] text-ink-soft underline underline-offset-4">Back one step</Pressable>
                <Pressable onClick={() => restart()} className="text-[13px] text-ink-soft underline underline-offset-4">Start over</Pressable>
              </div>
              <p className="px-1 pt-2 text-[11px] leading-snug text-ink-soft">{s.source}. Adults with normal kidneys. Not yet clinically reviewed.</p>
              <p className="px-1 text-[11px] leading-snug text-ink-soft">Educational use only, not a prescribing tool. Follow local antibiogram and institutional policy.</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function Result({ o }: { o: Outcome }) {
  const k = KIND[o.kind];
  return (
    <div className="glass-strong overflow-hidden rounded-[26px]">
      <div className="px-5 pt-4 pb-3" style={{ background: `color-mix(in srgb, ${k.tone} 14%, transparent)` }}>
        <p className="label text-[10px]" style={{ color: k.tone }}>{k.label}</p>
        <p className="mt-0.5 text-[21px] leading-tight text-ink">{o.title}</p>
        <p className="mt-1 text-[14px] leading-snug text-ink"><GlossText text={o.line} /></p>
      </div>
      {o.rx && (
        <div className="flex flex-col gap-2.5 px-5 py-4">
          {o.rx.map((r, i) => <RxLine key={i} r={r} />)}
          <StopLine days={Math.max(...o.rx.map((r) => r.days))} />
        </div>
      )}
      {o.why && (
        <div className="border-t border-line px-5 py-3">
          <p className="label text-[9.5px] text-teal-ink">Why this drug</p>
          <p className="mt-1 text-[14px] leading-snug text-ink"><GlossText text={o.why} /></p>
        </div>
      )}
      {(o.alt || o.alt2) && (
        <div className="flex flex-col gap-3 border-t border-line px-5 py-3">
          {[o.alt, o.alt2].filter(Boolean).map((a, i) => (
            <div key={i}>
              <p className="label text-[9.5px] text-ink-soft">{a!.label}</p>
              <div className="mt-1.5 flex flex-col gap-2">{a!.rx.map((r, j) => <RxLine key={j} r={r} small />)}</div>
            </div>
          ))}
        </div>
      )}
      {(o.note || o.safety) && (
        <div className="flex flex-col gap-1.5 border-t border-line px-5 py-3">
          {o.note && <p className="text-[13px] leading-snug text-ink"><GlossText text={o.note} /></p>}
          {o.safety && <p className="text-[13px] leading-snug text-ink"><span className="label mr-1.5 text-[9px] text-rose">Safety net</span>{o.safety}</p>}
        </div>
      )}
      {o.compare && (
        <div className="border-t border-line px-5 py-3">
          <p className="label text-[9.5px] text-ink-soft">Where {o.compare.src} differs</p>
          <p className="mt-1 text-[13px] leading-snug text-ink"><GlossText text={o.compare.line} /></p>
          {o.compare.rx && <div className="mt-2 flex flex-col gap-2 opacity-80">{o.compare.rx.map((r, j) => <RxLine key={j} r={r} small />)}</div>}
        </div>
      )}
      {o.cite && (
        <div className="flex items-center gap-2 border-t border-line px-5 py-2.5">
          <span className="label shrink-0 rounded-full bg-teal/15 px-2 py-0.5 text-[8.5px] text-teal-ink">India</span>
          <p className="font-mono text-[11px] leading-snug text-ink-soft">{o.cite}</p>
        </div>
      )}
    </div>
  );
}

function RxLine({ r, small = false }: { r: Rx; small?: boolean }) {
  const d = r.drug ? drugById[r.drug] : null;
  return (
    <div className="flex items-center gap-3">
      {d ? <DrugToken abbr={d.abbr} group={d.aware} size={small ? 30 : 38} /> : <span className={`grid shrink-0 place-items-center rounded-full bg-line font-mono text-[10px] text-ink-soft ${small ? 'h-[30px] w-[30px]' : 'h-[38px] w-[38px]'}`}>Rx</span>}
      <div className="min-w-0 flex-1">
        <p className={`${small ? 'text-[14px]' : 'text-[16px]'} font-medium leading-tight text-ink`}>{r.name}</p>
        <p className="text-[12.5px] leading-snug text-ink-soft">{r.dose}{r.days > 1 ? ` · ${r.days} days` : ''}</p>
      </div>
      {(d?.dose.renalAdjust || r.renal) && <span className="label shrink-0 rounded-full bg-watch/25 px-1.5 py-0.5 text-[8.5px] text-ink">Renal</span>}
    </div>
  );
}

function StopLine({ days }: { days: number }) {
  return (
    <div className="mt-1 flex items-center justify-between rounded-2xl bg-line px-3 py-2">
      <span className="label text-[9.5px] text-ink-soft">{days <= 1 ? 'Single dose' : `${days} days in total`}</span>
      {days > 1 && <span className="font-mono text-[12.5px] text-ink">Stop {stopDate(days)}</span>}
    </div>
  );
}
