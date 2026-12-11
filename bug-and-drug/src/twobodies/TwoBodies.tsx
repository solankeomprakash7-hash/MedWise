import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import tb from '../data/twobodies.json';
import { drugById, drugs } from '../data';
import { aware } from '../design/tokens';
import { spring } from '../design/motion';
import { Pressable } from '../components/Pressable';
import { Segmented } from '../components/Segmented';
import { Silhouette } from '../decide/BodyMap';
import { useReducedMotion } from '../systems/motionPrefs';
import { haptic, sfx } from '../systems/feedback';
import { useNav } from '../store/nav';
import { useSrs } from '../store/srs';

/**
 * Two bodies: every antibiotic hits two bodies, the bug's and yours.
 * Where it hits the bug explains how it kills and whom it reaches;
 * what it hits in you explains its side effects; both together explain when we use it.
 */
type Kind = 'mirror' | 'chem' | 'flora' | 'build';
interface Hit { organ: string; kind: Kind; what: string; why: string }
interface Line { what: string; why: string }
export interface TbDrug { id: string; target: string; kill: string; reach: { line: string; why: string }; hits: Hit[]; uses: Line[]; avoid: Line[]; source: string; reviewed: boolean }
export const tbDrugs = tb.drugs as TbDrug[];
const tbById = Object.fromEntries(tbDrugs.map((d) => [d.id, d])) as Record<string, TbDrug>;
const targets = Object.fromEntries(tb.targets.map((t) => [t.id, t])) as Record<string, { id: string; name: string; line: string }>;
const organName = Object.fromEntries(tb.organs.map((o) => [o.id, o.name])) as Record<string, string>;
const kinds = tb.kinds as { id: Kind; name: string; line: string }[];
const KIND_COLOR: Record<Kind, string> = { mirror: 'var(--rose)', chem: '#E0A526', flora: 'var(--teal)', build: '#5b63c7' };

/** Recall cards: one "why does it hurt here" card per side effect. */
export const twoBodyCards = tbDrugs.flatMap((d) => d.hits.map((h, i) => ({
  id: `tb:${d.id}-${i}`,
  q: `Why can ${drugById[d.id]?.name ?? d.id} affect the ${organName[h.organ].toLowerCase()}?`,
  a: `${h.what}. ${h.why}`,
  from: 'Two bodies',
})));

/* ---------- the bacterium ---------- */
const TPOS: Record<string, { x: number; y: number }> = {
  wall: { x: 96, y: 36 }, dala: { x: 252, y: 36 }, membrane: { x: 320, y: 112 }, r50: { x: 128, y: 98 },
  r30: { x: 128, y: 124 }, dna: { x: 228, y: 92 }, folate: { x: 74, y: 128 }, radical: { x: 206, y: 134 },
};
const EDGE = 'color-mix(in srgb, var(--ink) 30%, transparent)';

function BugCell({ drug, onTarget }: { drug: TbDrug; onTarget: (t: string) => void }) {
  const reduced = useReducedMotion();
  const pos = TPOS[drug.target];
  const col = aware[drugById[drug.id].aware];
  return (
    <svg viewBox="0 0 360 180" className="block w-full" role="group" aria-label="Inside the bacterium: tap a target">
      {/* outer membrane, wall, inner membrane */}
      <rect x="14" y="18" width="332" height="144" rx="72" fill="color-mix(in srgb, var(--teal) 7%, transparent)" stroke={EDGE} strokeWidth="1.2" />
      <rect x="22" y="26" width="316" height="128" rx="64" fill="none" stroke="color-mix(in srgb, var(--ink) 18%, transparent)" strokeWidth="5" strokeDasharray="7 4" />
      <rect x="31" y="35" width="298" height="110" rx="55" fill="color-mix(in srgb, var(--teal) 5%, transparent)" stroke={EDGE} strokeWidth="1" />
      {/* ribosome: 50S over 30S */}
      <ellipse cx="128" cy="100" rx="17" ry="12" fill="color-mix(in srgb, var(--ink) 14%, transparent)" />
      <ellipse cx="128" cy="121" rx="12" ry="7" fill="color-mix(in srgb, var(--ink) 20%, transparent)" />
      {/* DNA coil */}
      <path d="M176 104 C190 74 214 124 228 92 S262 118 272 90 S296 112 300 100 M176 112 C190 142 214 92 228 124 S262 98 272 126" fill="none" stroke="color-mix(in srgb, var(--ink) 30%, transparent)" strokeWidth="1.6" />
      {/* folate gear */}
      <g transform="translate(74 128)" fill="none" stroke="color-mix(in srgb, var(--ink) 28%, transparent)" strokeWidth="1.4">
        <circle r="7" /><path d="M0 -11 V-7 M0 7 V11 M-11 0 H-7 M7 0 H11 M-8 -8 L-5 -5 M5 5 L8 8 M-8 8 L-5 5 M5 -5 L8 -8" />
      </g>
      {/* tappable targets */}
      {tb.targets.map((t) => {
        const p = TPOS[t.id];
        const on = t.id === drug.target;
        return (
          <g key={t.id} role="button" tabIndex={0} aria-label={t.name} aria-pressed={on} className="cursor-pointer outline-none"
            onClick={() => onTarget(t.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTarget(t.id); } }}>
            <circle cx={p.x} cy={p.y} r={on ? 9 : 5} fill={on ? col : 'white'} stroke={on ? col : 'var(--teal)'} strokeWidth={1.6} style={{ transition: 'r .2s, fill .2s' }} />
            {on && !reduced && (
              <motion.circle key={drug.id} cx={p.x} cy={p.y} r={9} fill="none" stroke={col} strokeWidth={2}
                style={{ transformOrigin: `${p.x}px ${p.y}px` }}
                initial={{ scale: 1, opacity: 0 }} animate={{ scale: [1, 2.6], opacity: [0.9, 0] }}
                transition={{ delay: 0.55, duration: 0.9, repeat: 2 }} />
            )}
            <circle cx={p.x} cy={p.y} r={20} fill="transparent" />
          </g>
        );
      })}
      {/* the drug travels in from outside to its target */}
      <motion.g key={drug.id}
        initial={reduced ? { opacity: 0, x: pos.x, y: pos.y } : { x: -10, y: 8, opacity: 1 }}
        animate={reduced ? { opacity: 1, x: pos.x, y: pos.y } : { x: [-10, pos.x - 28, pos.x], y: [8, pos.y - 22, pos.y - 14], opacity: [1, 1, 1] }}
        transition={{ duration: reduced ? 0.2 : 0.6, ease: [0.16, 1, 0.3, 1] }}>
        <rect x={-15} y={-8} width={30} height={14} rx={7} fill={col} />
        <text y={2.5} textAnchor="middle" fontSize={7.5} fill="white" style={{ fontFamily: 'var(--font-mono, monospace)' }}>{drugById[drug.id].abbr}</text>
      </motion.g>
    </svg>
  );
}

/* ---------- the patient ---------- */
const OPOS: Record<string, { x: number; y: number; ly: number; side: 'l' | 'r' }> = {
  brain: { x: 178, y: 28, ly: 22, side: 'l' }, ear: { x: 151, y: 50, ly: 64, side: 'l' }, lungs: { x: 158, y: 146, ly: 134, side: 'l' },
  liver: { x: 152, y: 198, ly: 196, side: 'l' }, skin: { x: 104, y: 246, ly: 254, side: 'l' }, nerve: { x: 96, y: 300, ly: 314, side: 'l' },
  muscle: { x: 157, y: 352, ly: 374, side: 'l' }, eye: { x: 192, y: 44, ly: 38, side: 'r' }, teeth: { x: 182, y: 68, ly: 84, side: 'r' },
  heart: { x: 196, y: 166, ly: 152, side: 'r' }, kidney: { x: 212, y: 224, ly: 214, side: 'r' }, gut: { x: 182, y: 252, ly: 268, side: 'r' },
  marrow: { x: 204, y: 344, ly: 336, side: 'r' }, tendon: { x: 205, y: 430, ly: 420, side: 'r' },
};

function Person({ hits, guesses, revealed, onTap }: { hits: Hit[]; guesses: Set<string>; revealed: boolean; onTap?: (o: string) => void }) {
  const hitBy = new Map<string, Hit>();
  for (const h of hits) if (!hitBy.has(h.organ)) hitBy.set(h.organ, h);
  return (
    <svg viewBox="0 0 360 460" className="block w-full" role="group" aria-label={onTap ? 'Your body: tap where this drug can harm' : 'Where this drug can harm'}>
      <Silhouette />
      {tb.organs.map((o) => {
        const p = OPOS[o.id];
        const h = revealed ? hitBy.get(o.id) : undefined;
        const g = guesses.has(o.id);
        const lit = !!h || (!revealed && g);
        const col = h ? KIND_COLOR[h.kind] : 'var(--teal)';
        const lx = p.side === 'l' ? 8 : 352;
        const wrong = revealed && g && !h;
        const missed = revealed && h && !g && onTap;
        const label = organName[o.id].split(' and ')[0];
        return (
          <g key={o.id} role={onTap ? 'button' : undefined} tabIndex={onTap ? 0 : undefined} aria-label={onTap ? organName[o.id] : undefined}
            aria-pressed={onTap ? g : undefined} className={onTap ? 'cursor-pointer outline-none' : undefined}
            onClick={onTap ? () => onTap(o.id) : undefined}
            onKeyDown={onTap ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(o.id); } } : undefined}>
            <polyline points={`${p.x},${p.y} ${p.side === 'l' ? 96 : 264},${p.ly} ${p.side === 'l' ? 74 : 286},${p.ly}`} fill="none"
              stroke={lit ? col : 'color-mix(in srgb, var(--ink) 16%, transparent)'} strokeWidth={lit ? 1.4 : 0.7} />
            <text x={lx} y={p.ly - 4} textAnchor={p.side === 'l' ? 'start' : 'end'} fontSize={11}
              fill={lit ? 'var(--ink)' : 'var(--ink-soft)'} style={{ fontWeight: lit ? 600 : 400, textDecoration: wrong ? 'line-through' : undefined }}>
              {label}
            </text>
            {h && <motion.circle cx={p.x} cy={p.y} initial={{ r: 4 }} animate={{ r: 15 }} transition={spring.playful} fill={col} opacity={0.22} />}
            <circle cx={p.x} cy={p.y} r={lit ? 7 : 5} fill={lit ? col : 'white'} stroke={wrong ? 'var(--ink-soft)' : col} strokeWidth={1.6}
              strokeDasharray={missed ? '2 2' : undefined} style={{ transition: 'r .2s, fill .2s' }} />
            <rect x={p.side === 'l' ? 4 : 278} y={p.ly - 18} width={78} height={22} fill="transparent" />
            <circle cx={p.x} cy={p.y} r={18} fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- pieces ---------- */
function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <motion.section className="glass-strong rounded-[26px] p-4" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: n * 0.05 }}>
      <p className="label text-[10px] text-teal-ink">{n} · {title}</p>
      {children}
    </motion.section>
  );
}

function KindChip({ k }: { k: Kind }) {
  const meta = kinds.find((x) => x.id === k)!;
  return (
    <span className="label inline-flex shrink-0 items-center gap-1 rounded-full bg-line px-2 py-0.5 text-[9.5px] text-ink-soft">
      <i className="h-1.5 w-1.5 rounded-full" style={{ background: KIND_COLOR[k] }} />{meta.name}
    </span>
  );
}

function DrugTray({ value, onPick }: { value: string; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>('[aria-checked="true"]');
    const b = box.current;
    if (el && b) b.scrollTo({ left: el.offsetLeft - b.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [value]);
  return (
    <div ref={box} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label="Choose an antibiotic">
      {drugs.filter((d) => tbById[d.id]).map((d) => {
        const on = d.id === value;
        return (
          <Pressable key={d.id} role="radio" aria-checked={on} aria-label={d.name} onClick={() => onPick(d.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[13px] ${on ? 'lit font-medium' : 'glass text-ink'}`}>
            <i className="h-2 w-2 rounded-full" style={{ background: aware[d.aware], boxShadow: on ? '0 0 0 2px white' : undefined }} />
            {d.abbr}
          </Pressable>
        );
      })}
    </div>
  );
}

/* ---------- explore one drug ---------- */
function Explore() {
  const [id, setId] = useState('van');
  const [guesses, setGuesses] = useState<Set<string>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const [kindOpen, setKindOpen] = useState<Kind | null>(null);
  const grade = useSrs((s) => s.grade);
  const openTheatre = useNav((s) => s.openTheatre);
  const d = tbById[id];
  const meta = drugById[id];
  const t = targets[d.target];
  const sameTarget = tbDrugs.filter((x) => x.target === d.target && x.id !== id);
  const hitOrgans = new Set(d.hits.map((h) => h.organ));
  const found = [...guesses].filter((g) => hitOrgans.has(g)).length;
  const extra = [...guesses].filter((g) => !hitOrgans.has(g));

  const pick = (nid: string) => { haptic(8); setId(nid); setGuesses(new Set()); setRevealed(false); };
  const onTarget = (tid: string) => { const first = tbDrugs.find((x) => x.target === tid); if (first && first.target !== d.target) pick(first.id); };
  const tap = (o: string) => { haptic(6); setGuesses((s) => { const n = new Set(s); if (n.has(o)) n.delete(o); else n.add(o); return n; }); };
  const reveal = () => {
    setRevealed(true);
    sfx.chime();
    d.hits.forEach((h, i) => grade(`tb:${id}-${i}`, guesses.has(h.organ) ? 4 : 2));
  };

  return (
    <div className="flex flex-col gap-3">
      <DrugTray value={id} onPick={pick} />
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-[24px] leading-tight text-ink">{meta.name}</h2>
        <span className="label text-[10px]" style={{ color: aware[meta.aware] }}>{meta.aware}</span>
      </div>

      <Step n={1} title="In the bug">
        <BugCell drug={d} onTarget={onTarget} />
        <p className="mt-1 text-[17px] leading-snug text-ink">{t.name}</p>
        <p className="text-[13.5px] leading-snug text-ink-soft">{t.line}</p>
        <p className="mt-2 text-[13.5px] leading-snug text-ink">{d.kill}</p>
        {sameTarget.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="label text-[9.5px] text-ink-soft">Same target</span>
            {sameTarget.map((x) => (
              <Pressable key={x.id} onClick={() => pick(x.id)} className="glass rounded-full px-2.5 py-1 text-[12px] text-ink">{drugById[x.id].abbr}</Pressable>
            ))}
          </div>
        )}
        {meta.theatre?.[0] && (
          <Pressable onClick={() => openTheatre(meta.theatre[0])} className="mt-2 text-[13px] text-teal-ink underline underline-offset-4">Watch it happen</Pressable>
        )}
      </Step>

      <Step n={2} title="Who it can reach">
        <p className="mt-1 text-[17px] leading-snug text-ink">{d.reach.line}</p>
        <p className="text-[13.5px] leading-snug text-ink-soft">{d.reach.why}</p>
      </Step>

      <Step n={3} title="In you">
        <p className="mt-1 text-[15px] leading-snug text-ink">
          {revealed ? `You found ${found} of ${hitOrgans.size}.${extra.length ? ` Not here: ${extra.map((e) => organName[e].split(' and ')[0]).join(', ')}.` : ''}` : 'Where will it harm? Guess from the target, then reveal.'}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {kinds.map((k) => (
            <Pressable key={k.id} onClick={() => setKindOpen(kindOpen === k.id ? null : k.id)} aria-expanded={kindOpen === k.id}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] ${kindOpen === k.id ? 'glass-strong text-ink' : 'glass text-ink-soft'}`}>
              <i className="h-2 w-2 rounded-full" style={{ background: KIND_COLOR[k.id] }} />{k.name}
            </Pressable>
          ))}
        </div>
        <AnimatePresence initial={false}>
          {kindOpen && (
            <motion.p key={kindOpen} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-1.5 text-[13px] leading-snug text-ink-soft">
              {kinds.find((k) => k.id === kindOpen)!.line}
            </motion.p>
          )}
        </AnimatePresence>
        <Person hits={d.hits} guesses={guesses} revealed={revealed} onTap={revealed ? undefined : tap} />
        {!revealed ? (
          <Pressable onClick={reveal} className="lit w-full rounded-full py-3 text-[15px] font-medium">
            {guesses.size ? `Reveal (${guesses.size} guessed)` : 'Reveal'}
          </Pressable>
        ) : (
          <div className="flex flex-col gap-2">
            {d.hits.map((h, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="glass rounded-2xl px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14.5px] text-ink">{organName[h.organ]}</p>
                  <KindChip k={h.kind} />
                </div>
                <p className="text-[14px] leading-snug text-ink">{h.what}</p>
                <p className="text-[13px] leading-snug text-ink-soft">{h.why}</p>
              </motion.div>
            ))}
          </div>
        )}
      </Step>

      <Step n={4} title="So we use it for">
        <div className="mt-1 flex flex-col gap-2">
          {d.uses.map((x, i) => (
            <div key={i} className="flex gap-2.5">
              <i className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: aware.access }} />
              <div><p className="text-[14.5px] leading-snug text-ink">{x.what}</p><p className="text-[13px] leading-snug text-ink-soft">{x.why}</p></div>
            </div>
          ))}
          {d.avoid.map((x, i) => (
            <div key={`a${i}`} className="flex gap-2.5">
              <i className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2" style={{ borderColor: 'var(--rose)' }} />
              <div><p className="text-[14.5px] leading-snug text-ink">Not for: {x.what}</p><p className="text-[13px] leading-snug text-ink-soft">{x.why}</p></div>
            </div>
          ))}
        </div>
      </Step>

      <p className="px-1 font-mono text-[10.5px] leading-snug text-ink-soft">
        {d.source}. Not yet reviewed. Educational use only, not a prescribing tool. Follow local antibiogram and institutional policy.
      </p>
    </div>
  );
}

/* ---------- mystery drug: read the two bodies, name the drug ---------- */
function shuffle<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function newRound(prev?: string) {
  const pool = tbDrugs.filter((d) => d.id !== prev);
  const ans = pool[Math.floor(Math.random() * pool.length)];
  const near = shuffle(tbDrugs.filter((d) => d.id !== ans.id && d.target === ans.target));
  const far = shuffle(tbDrugs.filter((d) => d.id !== ans.id && d.target !== ans.target));
  return { ans, options: shuffle([ans, ...near.slice(0, 2), ...far].slice(0, 4)) };
}

function Mystery() {
  const [r, setR] = useState(() => newRound());
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, n: 0 });
  const grade = useSrs((s) => s.grade);
  const done = chosen !== null;
  const d = r.ans;
  const choose = (id: string) => {
    if (done) return;
    const ok = id === d.id;
    setChosen(id);
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), n: s.n + 1 }));
    if (ok) sfx.chime(); else haptic([12, 40, 12]);
    d.hits.forEach((_, i) => grade(`tb:${d.id}-${i}`, ok ? 4 : 2));
  };
  const next = () => { setR(newRound(d.id)); setChosen(null); };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-[22px] leading-tight text-ink">Which drug is this?</h2>
        <span className="font-mono text-[12px] text-ink-soft tnum">{score.right}/{score.n}</span>
      </div>
      <section className="glass-strong rounded-[26px] p-4">
        <p className="label text-[10px] text-teal-ink">Its target</p>
        <p className="mt-1 text-[17px] leading-snug text-ink">{targets[d.target].name}</p>
        <p className="text-[13.5px] leading-snug text-ink-soft">{d.reach.line}</p>
        <p className="label mt-3 text-[10px] text-teal-ink">What it does to you</p>
        <Person hits={d.hits} guesses={new Set()} revealed />
        <div className="flex flex-col gap-1.5">
          {d.hits.map((h, i) => (
            <p key={i} className="text-[13.5px] leading-snug text-ink"><span className="text-ink-soft">{organName[h.organ]}:</span> {h.what}</p>
          ))}
        </div>
      </section>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Answers">
        {r.options.map((o) => {
          const right = done && o.id === d.id;
          const wrong = done && o.id === chosen && o.id !== d.id;
          return (
            <Pressable key={o.id} role="radio" aria-checked={chosen === o.id} onClick={() => choose(o.id)}
              className={`min-h-14 rounded-2xl px-3 py-2.5 text-left text-[14px] leading-snug ${right ? 'lit font-medium' : wrong ? 'glass text-ink-soft line-through' : 'glass text-ink'}`}>
              {drugById[o.id].name}
            </Pressable>
          );
        })}
      </div>
      {done && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2">
          <p className="px-1 text-[14px] leading-snug text-ink">
            {chosen === d.id ? 'Right. ' : `It was ${drugById[d.id].name}. `}{d.uses[0].what}: {d.uses[0].why.charAt(0).toLowerCase() + d.uses[0].why.slice(1)}
          </p>
          <Pressable onClick={next} className="lit w-full rounded-full py-3 text-[15px] font-medium">Next drug</Pressable>
        </motion.div>
      )}
      <p className="px-1 font-mono text-[10.5px] leading-snug text-ink-soft">Not yet reviewed. Educational use only, not a prescribing tool.</p>
    </div>
  );
}

export function TwoBodiesScreen() {
  const [mode, setMode] = useState<'explore' | 'mystery'>('explore');
  const intro = useMemo(() => 'The bug’s, and yours. Learn the why, and the lists write themselves.', []);
  return (
    <div className="no-scrollbar h-full overflow-y-auto px-4 pb-28">
      <p className="label text-[10px] text-teal-ink">Two bodies</p>
      <h1 className="text-[28px] leading-[1.1] text-ink">Every antibiotic hits two bodies.</h1>
      <p className="mt-1 text-[14px] leading-snug text-ink-soft">{intro}</p>
      <div className="mt-3 mb-3">
        <Segmented id="tb-mode" value={mode} onChange={setMode} options={[['explore', 'Explore a drug'], ['mystery', 'Mystery drug']]} />
      </div>
      {mode === 'explore' ? <Explore /> : <Mystery />}
    </div>
  );
}
