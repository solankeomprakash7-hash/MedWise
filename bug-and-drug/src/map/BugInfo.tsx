import { cover, districtById, drugById, orgById, powerById } from '../data';
import { BugCharacter } from '../components/BugCharacter';
import { Sheet } from '../components/Sheet';
import { Pressable } from '../components/Pressable';
import { useNav } from '../store/nav';
import { GlossText } from '../components/Gloss';
import { hookById } from '../exam/content';
import { useGame } from '../store/game';

const verdictText = {
  covered: 'Covered',
  variable: 'Variable: check your antibiogram',
  resistant: 'Resistant',
  none: 'Not covered',
} as const;
const verdictColour = { covered: '#2E9E6A', variable: '#E0A526', resistant: '#d9576f', none: 'var(--ink-soft)' } as const;

/** Tap a bug on the map: who it is, and what the current drug does to it. */
export function BugInfo({ id, drugId, onClose }: { id: string | null; drugId: string | null; onClose: () => void }) {
  const openDetail = useNav((s) => s.openDetail);
  const go = useNav((s) => s.go);
  const openTheatre = useNav((s) => s.openTheatre);
  const owned = useGame((s) => (id ? !!s.bugs[id] : false));
  const o = id ? orgById[id] : null;
  const c = o && drugId ? cover(drugId, o.id) : null;
  const theatre = o?.powers.map((p) => powerById[p]?.theatre).find(Boolean) ?? null;
  return (
    <Sheet open={!!o} onClose={onClose} label={o?.name ?? 'Organism'} title={o && <p className="label text-[10px]" style={{ color: districtById[o.district].hue }}>{districtById[o.district].name}</p>}>
      {o && (
        <div className="px-5 pb-6">
          <div className="flex items-center gap-4">
            <BugCharacter look={o} size={72} mood={c?.kind === 'covered' ? 'hit' : c?.kind === 'resistant' ? 'shield' : 'idle'} />
            <div className="min-w-0">
              <h2 className="text-[24px] leading-tight text-ink">{o.short}</h2>
              <p className="text-[13.5px] italic text-ink-soft">{o.name}</p>
            </div>
          </div>
          {c && drugId && (
            <div className="glass mt-4 rounded-2xl px-4 py-3">
              <p className="label text-[10px] text-ink-soft">{drugById[drugId].name}</p>
              <p className="mt-0.5 text-[17px] font-medium" style={{ color: verdictColour[c.kind] }}>
                {verdictText[c.kind]}{c.mechanism ? ` · ${c.mechanism}` : ''}
              </p>
              {c.note && <p className="mt-0.5 text-[13.5px] text-ink-soft"><GlossText text={c.note} /></p>}
            </div>
          )}
          <p className="mt-3 text-[14px] text-ink-soft"><GlossText text={o.habitat} /></p>
          {hookById[o.id] && <p className="mt-1 text-[13.5px] text-teal-ink">Memory hook: {hookById[o.id]}</p>}
          <div className="mt-4 flex gap-2">
            <Pressable
              onClick={() => { onClose(); go('cards'); openDetail({ kind: 'bug', id: o.id }); }}
              className="lit flex-1 rounded-full py-2.5 text-[14px] font-medium"
            >
              {owned ? 'Open card' : 'Card locked: cover it to collect'}
            </Pressable>
            {theatre && (
              <Pressable onClick={() => { onClose(); openTheatre(theatre); }} className="glass-strong rounded-full px-4 py-2.5 text-[14px]">
                Watch how
              </Pressable>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}
