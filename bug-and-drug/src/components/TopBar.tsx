import { GearIcon } from './Icons';
import { Pressable } from './Pressable';
import { RulerMark } from './RulerBar';

export function TopBar({ light, onSettings }: { light: boolean; onSettings: () => void }) {
  return (
    <header className="pt-safe relative z-20">
      <div className="flex h-12 items-center justify-between px-5">
        <div className="flex items-center gap-2.5">
          <span className={`font-display text-[19px] font-semibold tracking-tight transition-colors duration-300 ${light ? 'text-ink' : 'text-cream'}`}>
            MedWise
          </span>
          <RulerMark />
        </div>
        <Pressable
          onClick={onSettings}
          aria-label="Settings and about"
          className={`-mr-2 grid h-10 w-10 place-items-center rounded-full transition-colors duration-300 ${light ? 'text-ink/70' : 'text-cream/70'}`}
        >
          <GearIcon width={22} height={22} />
        </Pressable>
      </div>
    </header>
  );
}
