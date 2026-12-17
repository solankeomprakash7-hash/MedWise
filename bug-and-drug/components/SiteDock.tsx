'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CircleHelp, Download, Grid3x3, Home, Search, Stethoscope, UserRound } from 'lucide-react';
import Dock, { type DockItemData } from './reactbits/Dock';
import { InstallButton } from './help/InstallButton';

const on = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));
const icon = (I: typeof Home) => <I className="size-[55%]" strokeWidth={1.7} aria-hidden />;

/** Quick actions, always one tap away: a floating dock at the bottom of every page. */
export function SiteDock() {
  const path = usePathname();
  const router = useRouter();
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const set = () => setNarrow(mq.matches);
    set(); mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  const go = (href: string) => () => router.push(href);
  const items: DockItemData[] = [
    { label: 'Home', icon: icon(Home), onClick: go('/'), active: on(path, '/') },
    {
      label: 'Search',
      icon: icon(Search),
      onClick: () => {
        if (path === '/') { history.replaceState(null, '', '#find'); window.dispatchEvent(new Event('bd:find')); }
        else router.push('/#find');
      },
    },
    { label: 'Spectrum Matrix', icon: icon(Grid3x3), onClick: go('/reference'), active: path === '/reference' },
    { label: 'Ward mode', icon: icon(Stethoscope), onClick: go('/ward'), active: on(path, '/ward') },
    { separator: true },
    { label: 'How to use', icon: icon(CircleHelp), onClick: go('/guide'), active: on(path, '/guide') },
    { label: 'Install app', icon: icon(Download), onClick: () => window.dispatchEvent(new Event('bd:install')) },
    { label: 'Your account', icon: icon(UserRound), onClick: go('/account'), active: on(path, '/account') },
  ];

  return (
    <>
      <InstallButton variant="silent" />
      <div data-tour="help" className="site-dock pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[calc(var(--dock-h)+env(safe-area-inset-bottom))] [&_.dock]:pointer-events-auto">
        <Dock
          items={items}
          position="bottom"
          theme="dark"
          baseItemSize={narrow ? 40 : 44}
          magnification={narrow ? 40 : 62}
          panelHeight={narrow ? 56 : 60}
          gap={narrow ? 6 : 8}
          roundness={0.55}
          accentColor="#e2a23a"
          tiles
          showLabels={!narrow}
          style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        />
      </div>
    </>
  );
}
