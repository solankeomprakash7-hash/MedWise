import logoMark from '../assets/logo-mark.png';
import { GearIcon } from './Icons';
import { Pressable } from './Pressable';

/** The homepage's floating glass bar, phone-sized: logo, product name, settings. */
export function TopBar({ onSettings, right }: { onSettings: () => void; right?: React.ReactNode }) {
  return (
    <header className="pt-safe relative z-20 px-3 pt-2">
      <div className="glass flex h-12 items-center gap-2 rounded-full pr-1.5 pl-3">
        <img src={logoMark} alt="" width={22} height={24} className="h-6 w-auto" />
        <span className="text-[17px] font-medium tracking-tight text-ink">MedWise</span>
        <span className="label mt-0.5 text-[10px] text-ink-soft">Bug &amp; Drug</span>
        <div className="ml-auto flex items-center gap-1">
          {right}
          <Pressable onClick={onSettings} aria-label="Settings and about" className="grid h-11 w-11 place-items-center rounded-full text-ink-soft">
            <GearIcon width={20} height={20} />
          </Pressable>
        </div>
      </div>
    </header>
  );
}
