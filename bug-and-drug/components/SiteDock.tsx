'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import Dock, { type DockItemData, type DockMenuItem } from './reactbits/Dock';
import { InstallButton } from './help/InstallButton';
import { NAV, isActive } from './SiteHeader';

/* The site's tabs, in a dock at the bottom of every page. Tap a tab to open it; press and hold
   (or right-click) Learn, Practice or Reference to jump straight to one of its pages. */

const SHORT: Record<string, string> = { '/reference': 'Matrix' };

/** Sub-pages offered on a long press. */
const SUB: Record<string, [string, string][]> = {
  '/learn': [['All modules', '/learn'], ['Learning paths', '/learn/paths'], ['How to use', '/guide']],
  '/practice': [['Case Simulator', '/practice/case-simulator'], ['Quiz Bank', '/practice/quiz-bank'], ['Daily Bug Challenge', '/practice/daily-challenge'], ['Flashcards', '/practice/flashcards'], ['All practice tools', '/practice']],
  '/reference': [['Spectrum Matrix', '/reference'], ['Drug guide', '/reference/drugs'], ['Organisms', '/reference/organisms']],
};

function Face({ Icon, label, narrow, active }: { Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; label: string; narrow: boolean; active?: boolean }) {
  // Phones show the name under every icon, like a tab bar; laptops show it on hover.
  if (!narrow) return <Icon className="size-[52%]" strokeWidth={1.7} aria-hidden />;
  return (
    <span className={`flex flex-col items-center gap-[3px] ${active ? 'text-agar' : ''}`}>
      <Icon className="size-[18px]" strokeWidth={active ? 2.1 : 1.7} aria-hidden />
      <span className="text-[9.5px] font-semibold leading-none tracking-[0.01em]">{label}</span>
    </span>
  );
}

export function SiteDock() {
  const path = usePathname();
  const router = useRouter();
  const [vw, setVw] = useState(1024);
  useEffect(() => {
    const set = () => setVw(window.innerWidth);
    set(); window.addEventListener('resize', set);
    return () => window.removeEventListener('resize', set);
  }, []);
  const narrow = vw < 640;
  // Seven tiles across the phone, with room to spare at the edges.
  const size = narrow ? Math.max(40, Math.min(50, Math.floor((vw - 36 - 6 * 4) / 7))) : 46;

  const findBug = () => {
    if (path === '/') { history.replaceState(null, '', '#find'); window.dispatchEvent(new Event('bd:find')); }
    else router.push('/#find');
  };

  const items: DockItemData[] = [
    ...NAV.map((n) => {
      const label = narrow ? (SHORT[n.href] ?? n.label) : n.label === 'Reference' ? 'Spectrum Matrix & drug guide' : n.label;
      const active = isActive(path, n.href);
      const menu: DockMenuItem[] | undefined = SUB[n.href]?.map(([l, href]) => ({ label: l, onClick: () => router.push(href), checked: path === href }));
      return { label, active, menu, icon: <Face Icon={n.icon} label={SHORT[n.href] ?? n.label} narrow={narrow} active={active} />, onClick: () => router.push(n.href) };
    }),
    ...(narrow ? [] : [{ separator: true } as DockItemData]),
    { label: 'Search any drug or bug', icon: <Face Icon={Search} label="Search" narrow={narrow} />, onClick: findBug },
  ];
  return (
    <>
      <InstallButton variant="silent" />
      <div data-tour="help" className="site-dock pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[calc(var(--dock-h)+env(safe-area-inset-bottom))] [&_.dock]:pointer-events-auto">
        <Dock
          items={items}
          position="bottom"
          theme="dark"
          baseItemSize={size}
          magnification={narrow ? size : 64}
          panelHeight={narrow ? size + 12 : 62}
          gap={narrow ? 4 : 8}
          roundness={0.55}
          accentColor="#a796ff"
          tiles
          showLabels={!narrow}
          showIndicators={!narrow}
          style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        />
      </div>
    </>
  );
}
