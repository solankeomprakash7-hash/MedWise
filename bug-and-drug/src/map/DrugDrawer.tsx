import { motion } from 'framer-motion';
import { drugs } from '../data';
import { aware } from '../design/tokens';
import { spring } from '../design/motion';
import { DrugToken } from '../components/AwareChip';
import { tapFeedback } from '../systems/feedback';
import { COMPARE } from './BugNode';

const groups = [
  { id: 'access', label: 'Access' },
  { id: 'watch', label: 'Watch' },
  { id: 'reserve', label: 'Reserve' },
] as const;

/** The antibiotic drawer: one scrolling row, Access then Watch then Reserve. The chosen drug lifts and glows. */
export function DrugDrawer({ selected, compare, onPick }: { selected: string[]; compare: boolean; onPick: (id: string, el: HTMLElement | null) => void }) {
  return (
    <div className="no-scrollbar -mx-3 mt-1 flex snap-x gap-1 overflow-x-auto px-3 pt-3 pb-2" role="listbox" aria-label="Antibiotics">
      {groups.map((g) => (
        <div key={g.id} className="flex shrink-0 items-end gap-1">
          <span className="label mb-6 shrink-0 pr-1 pl-1 text-[9px] [writing-mode:vertical-rl] rotate-180" style={{ color: aware[g.id] }}>
            {g.label}
          </span>
          {drugs.filter((d) => d.aware === g.id).map((d) => {
            const idx = selected.indexOf(d.id);
            const on = idx >= 0;
            const ring = compare && on ? (idx === 0 ? COMPARE.a : COMPARE.b) : null;
            return (
              <motion.button
                key={d.id}
                type="button"
                role="option"
                aria-selected={on}
                aria-label={d.name}
                data-drug={d.id}
                className="relative flex w-[58px] shrink-0 snap-start flex-col items-center gap-1"
                onPointerDown={tapFeedback}
                onClick={(e) => onPick(d.id, e.currentTarget.firstElementChild as HTMLElement)}
                whileTap={{ scale: 0.96 }}
                animate={{ y: on ? -8 : 0 }}
                transition={spring.default}
              >
                <span className="relative">
                  <motion.span
                    className="pointer-events-none absolute -inset-2 rounded-full"
                    style={{ background: `radial-gradient(circle, ${ring ?? aware[d.aware]}88, transparent 70%)` }}
                    initial={false}
                    animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.6 }}
                    transition={spring.default}
                  />
                  <DrugToken abbr={d.abbr} group={d.aware} size={44} active={on} />
                  {ring && <span className="absolute -inset-1 rounded-full" style={{ boxShadow: `0 0 0 2px ${ring}` }} />}
                </span>
                <span className={`w-full truncate text-center text-[10px] leading-tight ${on ? 'text-ink' : 'text-ink-soft'}`}>{d.name.split(/[- ]/)[0]}</span>
              </motion.button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
