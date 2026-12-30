import Link from 'next/link';
import { cx } from '../ui';

const TABS = [['/ward', 'Medicine'], ['/surgery', 'Surgery'], ['/paediatrics', 'Paediatrics']] as const;

/** The three parts of Ward mode, the same strip at the top of each. */
export function WardTabs({ active }: { active: (typeof TABS)[number][0] }) {
  return (
    <nav aria-label="Ward mode sections" className="border-b border-bench-rule bg-bench px-3 py-2.5 text-bench-ink">
      <ul className="mx-auto grid max-w-xl grid-cols-3 gap-1 rounded-full border border-bench-rule bg-bench-raised p-1">
        {TABS.map(([href, label]) => (
          <li key={href}>
            <Link href={href} aria-current={active === href ? 'page' : undefined}
              className={cx('flex min-h-11 items-center justify-center rounded-full text-[0.9375rem] font-semibold', active === href ? 'bg-agar text-bench' : 'text-bench-ink hover:text-agar')}>{label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
