'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { withBase } from '@/lib/base';

const KEY = 'bd-welcome-seen';

/** First visit only: a short hello from the author with a way into the guide. Dismissed once, gone for good. */
export function WelcomeNote() {
  const path = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    let seen = true;
    try { seen = localStorage.getItem(KEY) === '1'; } catch { /* private mode: never show */ }
    if (seen || path === '/guide' || path === '/about' || path.startsWith('/admin')) return;
    const t = setTimeout(() => setShow(true), 2500); // let the first screen land before saying hello
    return () => clearTimeout(t);
  }, [path]);

  const close = () => { setShow(false); try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ } };
  if (!show) return null;

  return (
    <aside
      aria-label="Welcome"
      className="welcome-in fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-50 rounded-[10px] border border-bench-rule bg-bench p-4 text-bench-ink shadow-[0_20px_50px_-20px_rgb(0_0_0/0.7)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[23rem]"
    >
      <button type="button" onClick={close} aria-label="Close" className="absolute right-1 top-1 inline-flex size-11 items-center justify-center text-bench-muted hover:text-bench-ink"><X className="size-5" /></button>
      <div className="flex items-center gap-3 pr-8">
        <img src={withBase('/brand/founder.webp')} alt="" width={48} height={48} className="size-10 shrink-0 rounded-full sm:size-12 object-cover ring-2 ring-agar" />
        <p className="text-[0.92rem] leading-snug sm:text-[0.98rem]">
          <span className="font-semibold">Hi, I’m Dr Omprakash.</span> New here? My two-minute guide shows how to read the matrix and where to start.
        </p>
      </div>
      <div className="mt-3 flex gap-2">
        <Link href="/guide" onClick={close} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[6px] bg-agar px-4 font-semibold text-ink">Show me how</Link>
        <button type="button" onClick={close} className="inline-flex min-h-11 items-center justify-center rounded-[6px] px-4 font-medium text-bench-muted hover:text-bench-ink">I’ll explore</button>
      </div>
    </aside>
  );
}
