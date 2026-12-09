import { motion } from 'framer-motion';
import { spring } from '../design/motion';
import { Pressable } from './Pressable';

/** Glass segmented control; the lit pill glides to the chosen option. */
export function Segmented<T extends string>({ id, value, onChange, options, small = false }: {
  id: string; value: T; onChange: (v: T) => void; options: [T, string][]; small?: boolean;
}) {
  return (
    <div className="glass relative inline-flex rounded-full p-1" role="radiogroup" aria-label={id}>
      {options.map(([v, label]) => {
        const on = v === value;
        return (
          <Pressable
            key={v}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={`relative rounded-full inline-flex min-h-11 items-center ${small ? 'px-3 text-[12.5px]' : 'px-3.5 text-[13px]'} font-medium transition-colors duration-200 ${on ? 'text-white' : 'text-ink-soft'}`}
          >
            {on && <motion.span layoutId={`seg-${id}`} className="lit absolute inset-0 rounded-full" transition={spring.default} />}
            <span className="relative whitespace-nowrap">{label}</span>
          </Pressable>
        );
      })}
    </div>
  );
}
