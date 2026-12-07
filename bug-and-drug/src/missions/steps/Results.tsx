import { motion } from 'framer-motion';
import type { Variant } from '../model';
import { drugById, orgById } from '../../data';
import { BugCharacter } from '../../components/BugCharacter';
import { Typewriter } from '../../components/Typewriter';
import { Pressable } from '../../components/Pressable';
import { ease, spring } from '../../design/motion';
import { useReducedMotion } from '../../systems/motionPrefs';

const R = 92;

/** The sensitivity panel: discs land one by one; a big clear ring means sensitive, no ring means resistant. */
export function Results({ v, cultures, effective, onNext }: { v: Variant; cultures: boolean; effective: boolean; onNext: () => void }) {
  const reduced = useReducedMotion();
  const discs = Object.entries(v.discs);
  const step = reduced ? 0 : 0.32;
  return (
    <div className="flex flex-col gap-3 px-4 pb-4">
      <p className="label text-[10px] text-teal-ink">Hour 48 · Results</p>
      {!cultures ? (
        <div className="glass rounded-[24px] p-5">
          <p className="text-[18px] text-ink">No culture was sent.</p>
          <p className="mt-1 text-[14px] text-ink-soft">You'll have to decide blind. The patient is {effective ? 'improving' : 'not improving'}.</p>
        </div>
      ) : (
        <>
          <div className="glass rounded-[24px] px-4 py-3">
            <div className="flex items-center gap-3">
              {v.culprit && <BugCharacter look={orgById[v.culprit]} size={46} mood={effective ? 'hit' : 'shield'} />}
              <p className="text-[15px] leading-snug text-ink"><Typewriter text={v.resultLine} cps={70} /></p>
            </div>
          </div>
          {v.resultKind === 'culture' && discs.length > 0 && (
            <div className="relative mx-auto aspect-square w-full max-w-[300px]">
              <svg viewBox="-110 -110 220 220" className="absolute inset-0 h-full w-full">
                <defs>
                  <radialGradient id="agar2" cx="45%" cy="35%"><stop offset="0" stopColor="#f6e9d3" /><stop offset="1" stopColor="#dfc9a6" /></radialGradient>
                </defs>
                <circle r={104} fill="url(#agar2)" stroke="rgba(26,28,73,0.25)" />
                {/* lawn of growth */}
                <circle r={100} fill="rgba(176,140,90,0.25)" />
                {discs.map(([id, s], i) => {
                  const a = -Math.PI / 2 + (i / discs.length) * Math.PI * 2;
                  const x = Math.cos(a) * (R * 0.62), y = Math.sin(a) * (R * 0.62);
                  const zone = s === 'S' ? 30 : 0;
                  return (
                    <g key={id} transform={`translate(${x} ${y})`}>
                      {zone > 0 && (
                        <motion.circle
                          r={zone}
                          fill="rgba(250,244,232,0.95)"
                          stroke="rgba(24,171,151,0.8)"
                          strokeWidth={1.2}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.3 + i * step + 0.25, duration: reduced ? 0.01 : 0.7, ease: ease.enter }}
                        />
                      )}
                      <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduced ? { duration: 0.01 } : { ...spring.playful, delay: 0.3 + i * step }}>
                        <circle r={10} fill="#fff" stroke="rgba(26,28,73,0.35)" />
                        <text y={3} textAnchor="middle" fontSize={7} fontFamily="'Chivo Mono', monospace" fill="#1a1c49">{drugById[id]?.abbr ?? id.toUpperCase()}</text>
                      </motion.g>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
          {v.resultKind === 'culture' && discs.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5">
              {discs.map(([id, s], i) => (
                <motion.span
                  key={id}
                  className={`label rounded-full px-2 py-1 text-[9.5px] ${s === 'S' ? 'bg-access/15 text-ok' : 'bg-rose/15 text-rose'}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * step }}
                >
                  {drugById[id]?.name.split(/[- ]/)[0]} {s === 'S' ? 'sensitive' : 'resistant'}
                </motion.span>
              ))}
            </div>
          )}
          {v.resultKind === 'serology' && <Elisa positive={v.resultLine} />}
          {v.resultKind === 'none' && (
            <div className="glass rounded-[24px] p-4 text-[14px] text-ink-soft">No organism grows. Decide on the clinical response.</div>
          )}
        </>
      )}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduced ? 0 : 0.6 + discs.length * step }}>
        <Pressable onClick={onNext} className="lit w-full rounded-full py-3 text-[15px] font-medium">Decide the next step</Pressable>
      </motion.div>
    </div>
  );
}

/** ELISA strip: wells change colour one by one; the patient's well turns positive. */
function Elisa({ positive }: { positive: string }) {
  const wells = ['Neg ctrl', 'Pos ctrl', 'Patient', 'Other'];
  const colours = ['#f2eee2', '#e8b72b', '#e8b72b', '#f2eee2'];
  return (
    <div className="glass flex items-end justify-around rounded-[24px] px-3 py-4" aria-label={positive}>
      {wells.map((w, i) => (
        <div key={w} className="flex flex-col items-center gap-1.5">
          <motion.div
            className="h-12 w-12 rounded-full ring-2 ring-line"
            initial={{ backgroundColor: '#f2eee2' }}
            animate={{ backgroundColor: colours[i] }}
            transition={{ delay: 0.6 + i * 0.35, duration: 0.6 }}
          />
          <span className="label text-[9px] text-ink-soft">{w}</span>
        </div>
      ))}
    </div>
  );
}
