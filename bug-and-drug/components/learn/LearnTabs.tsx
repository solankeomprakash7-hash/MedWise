import Link from 'next/link';
import { cx } from '../ui';

/** Learn holds two things: lessons and practice. This switch sits at the top of both. */
export function LearnTabs({ on }: { on: 'lessons' | 'practice' }) {
  const tab = (id: 'lessons' | 'practice', href: string, label: string) => (
    <Link href={href} aria-current={on === id ? 'page' : undefined}
      className={cx('inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-5 font-semibold transition-colors sm:flex-none', on === id ? 'bg-ink text-cream' : 'text-ink-soft hover:text-ink')}>
      {label}
    </Link>
  );
  return (
    <nav aria-label="Learn" className="flex w-full max-w-sm gap-1 rounded-full border border-rule-strong bg-cream-raised p-1">
      {tab('lessons', '/learn', 'Lessons')}
      {tab('practice', '/practice', 'Practice')}
    </nav>
  );
}
