import { motion } from 'framer-motion';
import { useTrack } from '../store/profile';
import { hookById } from '../exam/content';
import { adverseById, cover, districtById, drugById, drugs, organisms, powerById, spectrum, type Drug, type Organism } from '../data';
import { aware, awareGlow } from '../design/tokens';
import { BugCharacter } from '../components/BugCharacter';
import { AwareChip, DrugToken } from '../components/AwareChip';
import { FactIcon } from '../components/FactIcons';
import { Pressable } from '../components/Pressable';
import { RulerBar } from '../components/RulerBar';
import { stagger, ease } from '../design/motion';

const gramLabel: Record<string, string> = { '+': 'Gram-positive', '-': 'Gram-negative', none: 'No Gram stain' };
const morphLabel: Record<string, string> = {
  cluster: 'Cocci in clusters', chain: 'Cocci in chains', lancet: 'Lancet diplococci', pair: 'Cocci in pairs', rod: 'Rod', cocco: 'Coccobacillus',
  bipolar: 'Safety-pin rod', 'pleo-rod': 'Pleomorphic rod', spore: 'Spore-forming rod', fusi: 'Mixed, fusiform', pleo: 'No cell wall',
  thin: 'Thin rod', inclusion: 'Inside inclusions', spiro: 'Spirochete', intracell: 'Inside host cells', 'intracell-rod': 'Rods inside host cells',
  diplo: 'Kidney diplococci', 'short-rod': 'Short rod',
};

const appear = (i: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.15 + i * stagger.base, duration: 0.4, ease: ease.enter },
});

export function BugFront({ o, big = false }: { o: Organism; big?: boolean }) {
  const d = districtById[o.district];
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <span className="label text-[9px]" style={{ color: d.hue }}>{d.short}</span>
        {o.armor && <span className="label rounded-full bg-navy px-1.5 py-0.5 text-[8.5px] text-white">Resistant</span>}
      </div>
      <div className="grid flex-1 place-items-center">
        <BugCharacter look={o} size={big ? 150 : 58} mood={big ? 'cheer' : 'idle'} />
      </div>
      <p className={`${big ? 'text-[28px]' : 'text-[13px]'} font-medium leading-tight text-ink`}>{o.short}</p>
      {big && <p className="text-[14px] italic text-ink-soft">{o.name}</p>}
      {big && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="label rounded-full bg-line px-2 py-1 text-[9.5px] text-ink">{gramLabel[o.gram]}</span>
          <span className="label rounded-full bg-line px-2 py-1 text-[9.5px] text-ink">{morphLabel[o.morphology] ?? o.morphology}</span>
        </div>
      )}
    </div>
  );
}

/** Narrowest drugs that cover this bug, so the back of the card says what counters it. */
function counters(o: Organism, n = 5) {
  return drugs
    .filter((dr) => cover(dr.id, o.id).kind === 'covered' && !dr.siteOnly)
    .sort((a, b) => spectrum([a.id]) - spectrum([b.id]))
    .slice(0, n);
}

export function BugBack({ o, onDrug, onTheatre }: { o: Organism; onDrug: (id: string) => void; onTheatre: (id: string) => void }) {
  const best = counters(o);
  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden">
      <motion.p {...appear(0)} className="text-[14px] leading-snug text-ink">{o.habitat}</motion.p>
      <motion.div {...appear(1)}>
        <p className="label text-[9.5px] text-ink-soft">Causes</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {o.infections.map((i) => <span key={i} className="rounded-full bg-line px-2.5 py-1 text-[12px] text-ink">{i}</span>)}
        </div>
      </motion.div>
      <motion.div {...appear(2)}>
        <p className="label text-[9.5px] text-ink-soft">Powers</p>
        <div className="mt-1 flex flex-wrap gap-2">
          {o.powers.map((p, i) => {
            const pw = powerById[p];
            const linked = !!pw?.theatre;
            return (
              <Pressable key={p} disabled={!linked} onClick={() => linked && onTheatre(pw.theatre!)} className="flex items-center gap-1.5 rounded-xl bg-line py-1 pr-2.5 pl-1.5 text-left" aria-label={`${pw?.name}: ${pw?.line}`}>
                <motion.span
                  className="grid h-7 w-7 place-items-center rounded-lg bg-navy text-white"
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 1.6, repeat: 2, delay: 0.4 + i * 0.25 }}
                >
                  <FactIcon id={p} size={17} />
                </motion.span>
                <span className="text-[11.5px] leading-tight text-ink">{pw?.name}{linked && <span className="text-teal-ink"> ▸</span>}</span>
              </Pressable>
            );
          })}
        </div>
      </motion.div>
      <motion.div {...appear(3)}>
        <p className="label text-[9.5px] text-ink-soft">Narrowest counters</p>
        <div className="mt-1.5 flex gap-2">
          {best.length ? best.map((d) => (
            <Pressable key={d.id} onClick={() => onDrug(d.id)} aria-label={d.name} className="flex flex-col items-center gap-0.5">
              <DrugToken abbr={d.abbr} group={d.aware} size={38} />
              <span className="text-[9.5px] text-ink-soft">{d.name.split(/[- ]/)[0]}</span>
            </Pressable>
          )) : <span className="text-[12.5px] text-ink-soft">No reliable single drug here: see the notes.</span>}
        </div>
      </motion.div>
    </div>
  );
}

export function DrugFront({ d, big = false, onTheatre }: { d: Drug; big?: boolean; onTheatre?: (id: string) => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <AwareChip group={d.aware} />
        {big && <span className="label text-[9px] text-ink-soft">{d.routes.join(' · ')}</span>}
      </div>
      <div className="relative grid flex-1 place-items-center">
        <div className="absolute h-2/3 w-2/3 rounded-full" style={{ background: `radial-gradient(circle, ${awareGlow[d.aware]}55, transparent 70%)` }} />
        <DrugToken abbr={d.abbr} group={d.aware} size={big ? 120 : 52} />
      </div>
      <p className={`${big ? 'text-[26px]' : 'text-[12.5px]'} font-medium leading-tight text-ink`}>{d.name}</p>
      {big && (
        <>
          <p className="text-[13.5px] text-ink-soft">{d.cls}</p>
          <p className="mt-2 text-[13.5px] leading-snug text-ink">{d.mechanism}</p>
          {d.theatre[0] && onTheatre && (
            <Pressable onClick={() => onTheatre(d.theatre[0])} className="mt-2 self-start rounded-full bg-line px-3 py-1.5 text-[12.5px] text-teal-ink">
              Watch the mechanism ▸
            </Pressable>
          )}
        </>
      )}
    </div>
  );
}

export function DrugBack({ d, onBug }: { d: Drug; onBug: (id: string) => void }) {
  const track = useTrack();
  const kills = organisms.filter((o) => cover(d.id, o.id).kind === 'covered');
  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden">
      <motion.div {...appear(0)} className="rounded-2xl px-3 py-2" style={{ background: `${aware[d.aware]}18` }}>
        <p className="label text-[9.5px]" style={{ color: d.aware === 'reserve' ? awareGlow.reserve : aware[d.aware] }}>Stewardship note</p>
        <p className="text-[13.5px] leading-snug text-ink">{d.stewardship}</p>
      </motion.div>
      <motion.div {...appear(1)}>
        <p className="label text-[9.5px] text-ink-soft">Watch out for</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {d.adverse.map((a) => (
            <span key={a} className="flex w-[54px] flex-col items-center gap-0.5" title={adverseById[a]?.line}>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-line text-ink"><FactIcon id={a} size={19} /></span>
              <span className="text-center text-[9.5px] leading-tight text-ink-soft">{adverseById[a]?.label}</span>
            </span>
          ))}
        </div>
      </motion.div>
      <motion.div {...appear(2)}>
        <p className="label text-[9.5px] text-ink-soft">Adult dose · normal renal function</p>
        <p className="text-[13px] leading-snug text-ink">{d.dose.text}</p>
        {d.dose.renalAdjust && <span className="label mt-1 inline-block rounded-full bg-watch/25 px-2 py-0.5 text-[9px] text-ink">Adjust for renal function</span>}
        {track === 'clinician' && d.clinical ? (
          <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-teal-ink">{d.clinical.text}</p>
        ) : hookById[d.id] ? (
          <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-teal-ink">{hookById[d.id]}</p>
        ) : null}
      </motion.div>
      <motion.div {...appear(3)}>
        <div className="flex items-center justify-between">
          <p className="label text-[9.5px] text-ink-soft">Spectrum</p>
          <span className="font-mono text-[10px] text-ink-soft">{Math.round(spectrum([d.id]) * 100)}%</span>
        </div>
        <RulerBar value={spectrum([d.id])} className="mt-1" height={5} label="Spectrum" />
        <div className="no-scrollbar mt-2 flex gap-1 overflow-x-auto">
          {kills.map((o) => (
            <Pressable key={o.id} onClick={() => onBug(o.id)} aria-label={o.name} className="shrink-0">
              <BugCharacter look={o} size={26} mood="hit" />
            </Pressable>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export const lookupDrug = (id: string) => drugById[id];
