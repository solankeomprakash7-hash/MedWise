'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV, activeTab } from './SiteHeader';
import { cx } from './ui';

/** Phones and tablets: the five main sections always in view at the bottom, like an app. 3.5rem tall (the matrix compare tray sits on top of it). */
export function BottomTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-40 border-t border-bench-rule bg-bench/[0.97] pb-[env(safe-area-inset-bottom)] text-bench-ink backdrop-blur lg:hidden">
      <ul className="mx-auto grid h-14 max-w-xl grid-cols-5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = activeTab(path) === href;
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? 'page' : undefined} className={cx('flex h-full flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold', on ? 'text-agar' : 'text-bench-muted')}>
                <Icon className="size-[1.35rem]" strokeWidth={on ? 2.2 : 1.7} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
