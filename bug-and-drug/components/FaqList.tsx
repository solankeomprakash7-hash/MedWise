import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { Faq } from '@/content/faq';

/** Questions that open in place. Plain <details>, so they work without JavaScript and the phone's "find in page" sees them. */
export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="divide-y divide-rule overflow-hidden rounded-[18px] border border-rule-strong bg-cream-raised">
      {items.map(({ q, a, link }) => (
        <details key={q} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 text-[1.0625rem] font-semibold leading-snug transition-colors hover:bg-paper/60 sm:px-5 [&::-webkit-details-marker]:hidden">
            <span className="flex-1">{q}</span><Plus className="size-5 shrink-0 text-agar-deep transition-transform duration-200 group-open:rotate-45" aria-hidden />
          </summary>
          <div className="px-4 pb-4 text-[1.0625rem] leading-relaxed text-ink-soft sm:px-5">
            <p>{a}</p>
            {link && <Link href={link[1]} className="mt-1 inline-flex min-h-11 items-center font-semibold text-marker underline underline-offset-4">{link[0]}</Link>}
          </div>
        </details>
      ))}
    </div>
  );
}
