'use client';
/* Recently viewed, saved items and "continue your lesson": the returning user's shortcuts. */
import Link from 'next/link';
import { useEffect } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Clock } from 'lucide-react';
import { addRecent, toggleSaved, useShelf, type ShelfItem } from '@/lib/shelf';
import { useProgress } from '@/lib/progress';
import { cx } from './ui';

/** Drop on a page to record it in "Recently viewed". */
export function TrackVisit(props: ShelfItem) {
  const { href, name, kind } = props;
  useEffect(() => { addRecent({ href, name, kind }); }, [href, name, kind]);
  return null;
}

/** A save (bookmark) toggle. */
export function SaveButton({ item, className, dark }: { item: ShelfItem; className?: string; dark?: boolean }) {
  const saved = useShelf('saved').some((i) => i.href === item.href);
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <button type="button" onClick={() => toggleSaved(item)} aria-pressed={saved}
      className={cx('inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-[0.9375rem] font-semibold transition-colors',
        dark ? (saved ? 'border-agar bg-agar text-bench' : 'border-bench-rule text-bench-ink hover:border-agar')
             : (saved ? 'border-ink bg-ink text-cream' : 'border-rule-strong text-ink hover:border-ink'), className)}>
      <Icon className="size-4" aria-hidden />{saved ? 'Saved' : 'Save'}
    </button>
  );
}

function Row({ title, icon, items }: { title: string; icon: React.ReactNode; items: ShelfItem[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="label flex items-center gap-1.5 !text-[0.75rem] text-bench-muted">{icon}{title}</p>
      <ul className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
        {items.map((i) => (
          <li key={i.href} className="shrink-0">
            <Link href={i.href} className="inline-flex min-h-11 items-center rounded-full border border-bench-rule bg-bench-raised px-3.5 text-[0.9375rem] font-semibold text-bench-ink hover:border-agar hover:text-agar">{i.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Home page, returning users: continue the last lesson, recently viewed, saved. Renders nothing on a first visit. */
export function HomeShelf({ titles }: { titles: Record<string, string> }) {
  const p = useProgress();
  const recent = useShelf('recent');
  const saved = useShelf('saved');
  if (!p.last && !recent.length && !saved.length) return null;
  return (
    <div className="mt-5 grid gap-4 rounded-[14px] border border-bench-rule bg-bench-raised/60 p-4">
      {p.last && (
        <Link href={`/learn/${p.last.module}/${p.last.lesson}`} className="group flex min-h-11 items-center justify-between gap-3">
          <span>
            <span className="label block !text-[0.75rem] text-agar">Continue your lesson</span>
            <span className="mt-0.5 block font-semibold leading-snug text-bench-ink">{p.last.title}</span>
            <span className="block text-[0.875rem] text-bench-muted">{titles[p.last.module] ?? ''}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-agar transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      )}
      <Row title="Recently viewed" icon={<Clock className="size-3.5" aria-hidden />} items={recent.slice(0, 5)} />
      <Row title="Saved" icon={<BookmarkCheck className="size-3.5" aria-hidden />} items={saved} />
    </div>
  );
}

/** The Me page: the full saved list (light background). */
export function SavedList() {
  const saved = useShelf('saved');
  if (!saved.length) return <p className="text-ink-soft">Nothing saved yet. Tap <b>Save</b> on any drug or bug page to keep it here.</p>;
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {saved.map((i) => (
        <li key={i.href} className="flex items-center justify-between gap-2 rounded-[10px] border border-rule-strong bg-cream-raised pl-4">
          <Link href={i.href} className="flex min-h-12 flex-1 items-center font-semibold">{i.name}</Link>
          <button type="button" onClick={() => toggleSaved(i)} aria-label={`Remove ${i.name} from saved`} className="inline-flex size-12 items-center justify-center text-muted hover:text-red"><BookmarkCheck className="size-5" /></button>
        </li>
      ))}
    </ul>
  );
}
