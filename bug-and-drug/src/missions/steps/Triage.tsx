import { motion } from 'framer-motion';
import type { Case } from '../model';
import { groupVariants, itemVariants, stagger, spring } from '../../design/motion';
import { Pressable } from '../../components/Pressable';
import { CheckIcon } from '../../components/Icons';
import { GlossText } from '../../components/Gloss';
import { PatientFigure } from '../PatientFigure';

function Vital({ k, v, unit, alarm }: { k: string; v: string; unit?: string; alarm?: boolean }) {
  return (
    <motion.div variants={itemVariants} className="glass rounded-2xl px-2.5 py-2">
      <p className="label text-[9px] text-ink-soft">{k}</p>
      <p className={`font-mono text-[19px] leading-tight tnum ${alarm ? 'text-rose' : 'text-ink'}`}>
        {v}<span className="text-[11px] text-ink-soft">{unit}</span>
      </p>
    </motion.div>
  );
}

export function Triage({ c, cultures, setCultures, onNext }: { c: Case; cultures: boolean; setCultures: (v: boolean) => void; onNext: () => void }) {
  const v = c.vitals;
  const map = Math.round((v.sbp + 2 * v.dbp) / 3);
  return (
    <motion.div className="flex flex-col gap-3 px-4 pb-4" variants={groupVariants(stagger.base)} initial="hidden" animate="show">
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <div className="w-32 shrink-0"><PatientFigure /></div>
        <div className="min-w-0">
          <p className="label text-[10px] text-teal-ink">{c.department} · {c.patient.place}</p>
          <h2 className="text-[22px] leading-tight text-ink">{c.patient.name}, {c.patient.age}{c.patient.sex}</h2>
          <p className="text-[13px] text-ink-soft">{c.patient.job}</p>
        </div>
      </motion.div>
      {c.factors && (
        <motion.div variants={itemVariants} className="flex flex-wrap gap-1.5">
          {c.factors.map((f) => <span key={f} className="rounded-full bg-watch/20 px-2.5 py-1 text-[12.5px] text-ink">{f}</span>)}
        </motion.div>
      )}
      {c.history.map((h) => (
        <motion.p key={h} variants={itemVariants} className="text-[15px] leading-snug text-ink"><GlossText text={h} /></motion.p>
      ))}
      <motion.div variants={groupVariants(stagger.tight)} className="grid grid-cols-3 gap-2">
        <Vital k="Temp" v={v.temp.toFixed(1)} unit="°C" alarm={v.temp >= 38.3} />
        <Vital k="Pulse" v={String(v.hr)} unit="/min" alarm={v.hr > 110} />
        <Vital k="BP" v={`${v.sbp}/${v.dbp}`} alarm={map < 65 || v.sbp < 100} />
        <Vital k="RR" v={String(v.rr)} unit="/min" alarm={v.rr >= 22} />
        <Vital k="SpO₂" v={String(v.spo2)} unit="%" alarm={v.spo2 < 94} />
        <Vital k="MAP" v={String(map)} alarm={map < 65} />
      </motion.div>
      <motion.div variants={itemVariants} className="flex flex-wrap gap-1.5">
        {c.exam.map((e) => <span key={e} className="glass rounded-full px-3 py-1.5 text-[13px] text-ink">{e}</span>)}
      </motion.div>
      <motion.div variants={itemVariants} className="flex flex-wrap gap-1.5">
        {c.labs.map((l) => (
          <span key={l.k} className="glass rounded-xl px-2.5 py-1.5">
            <span className="label block text-[8.5px] text-ink-soft">{l.k}</span>
            <span className={`font-mono text-[13px] ${l.flag === 'high' ? 'text-rose' : l.flag === 'low' ? 'text-blue' : 'text-ink'}`}>{l.v}{l.flag === 'high' ? ' ↑' : l.flag === 'low' ? ' ↓' : ''}</span>
          </span>
        ))}
      </motion.div>
      <motion.div variants={itemVariants}>
        <Pressable
          onClick={() => setCultures(!cultures)}
          aria-pressed={cultures}
          className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left ${cultures ? 'bg-access/15 ring-1 ring-access/50' : 'glass'}`}
        >
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${cultures ? 'bg-access text-white' : 'ring-1 ring-line'}`}>
            <motion.span animate={{ scale: cultures ? 1 : 0 }} transition={spring.playful}><CheckIcon width={16} height={16} /></motion.span>
          </span>
          <span className="min-w-0">
            <span className="block text-[14.5px] font-medium text-ink">Send before the first dose</span>
            <span className="block truncate text-[12.5px] text-ink-soft">{c.cultures}</span>
          </span>
        </Pressable>
      </motion.div>
      <motion.div variants={itemVariants}>
        <Pressable onClick={onNext} className="lit w-full rounded-full py-3 text-[15px] font-medium">Choose empiric therapy</Pressable>
      </motion.div>
    </motion.div>
  );
}
