import { motion } from 'framer-motion';
import { tabIcons } from './Icons';
import { Pressable } from './Pressable';
import { spring } from '../design/motion';
import type { TabMeta } from '../screens/ComingScreen';

interface Props {
  tabs: TabMeta[];
  active: string;
  light: boolean;
  onChange: (id: string) => void;
}

/** Map · Cards · Missions · Hospital · Theatre. The active pill glides between tabs on a spring. */
export function BottomNav({ tabs, active, light, onChange }: Props) {
  return (
    <nav
      className={`pb-safe relative z-20 border-t transition-colors duration-300 ${
        light ? 'border-ink/10 bg-cream/90' : 'border-white/[0.07] bg-lab/90'
      } backdrop-blur-md`}
      aria-label="Main"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-2 pt-1.5 pb-1">
        {tabs.map((t) => {
          const Icon = tabIcons[t.id as keyof typeof tabIcons];
          const on = t.id === active;
          return (
            <li key={t.id} className="flex-1">
              <Pressable
                onClick={() => onChange(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`relative flex w-full flex-col items-center gap-0.5 rounded-xl py-1.5 transition-colors duration-200 ${
                  on ? (light ? 'text-ink' : 'text-cream') : light ? 'text-ink/45' : 'text-cream/45'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="tab-pill"
                    className={`absolute inset-x-2 inset-y-0 rounded-xl ${light ? 'bg-ink/[0.06]' : 'bg-white/[0.07]'}`}
                    transition={spring.default}
                  />
                )}
                <Icon className="relative" width={22} height={22} />
                <span className="relative font-mono text-[10px] tracking-[0.06em] uppercase">{t.label}</span>
                {on && (
                  <motion.span layoutId="tab-dot" className="absolute -top-1.5 h-[2px] w-5 rounded-full bg-brand" transition={spring.default} />
                )}
              </Pressable>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
