import { motion } from 'framer-motion';
import { tabIcons } from './Icons';
import { Pressable } from './Pressable';
import { spring } from '../design/motion';
import type { TabId } from '../store/nav';

export interface TabMeta { id: TabId; label: string }

/** Map · Cards · Missions · Hospital · Theatre, in a frosted dock. The lit pill glides on a spring. */
export function BottomNav({ tabs, active, onChange, badges = {} }: { tabs: TabMeta[]; active: TabId; onChange: (id: TabId) => void; badges?: Partial<Record<TabId, number>> }) {
  return (
    <nav className="pb-safe relative z-20 px-3 pb-2" aria-label="Main">
      <ul className="glass mx-auto flex max-w-md items-stretch justify-between rounded-[26px] p-1.5">
        {tabs.map((t) => {
          const Icon = tabIcons[t.id];
          const on = t.id === active;
          const badge = badges[t.id];
          return (
            <li key={t.id} className="flex-1">
              <Pressable
                onClick={() => onChange(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`relative flex w-full flex-col items-center gap-0.5 rounded-[20px] py-1.5 transition-colors duration-200 ${on ? 'text-white' : 'text-ink-soft'}`}
              >
                {on && <motion.span layoutId="tab-pill" className="lit absolute inset-0 rounded-[20px]" transition={spring.default} />}
                <Icon className="relative" width={21} height={21} />
                <span className="relative text-[10.5px] font-medium">{t.label}</span>
                {!!badge && (
                  <motion.span
                    key={badge}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={spring.playful}
                    className="absolute top-0.5 right-[18%] grid h-4 min-w-4 place-items-center rounded-full bg-rose px-1 font-mono text-[9px] text-white"
                  >
                    <span aria-hidden>{badge}</span><span className="sr-only">, {badge} new</span>
                  </motion.span>
                )}
              </Pressable>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
