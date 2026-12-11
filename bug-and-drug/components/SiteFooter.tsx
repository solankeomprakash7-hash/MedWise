import Link from 'next/link';
import { Ruler } from './ui';

export function SiteFooter({ disclaimer }: { disclaimer: string }) {
  return (
    <footer className="mt-24 border-t border-rule bg-paper/60 pb-24 md:pb-10">
      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        <Ruler className="max-w-xs" />
        <p className="mt-6 max-w-2xl font-display text-lg italic text-ink">{disclaimer}</p>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/learn" className="label text-muted hover:text-ink">Learn</Link>
          <Link href="/practice" className="label text-muted hover:text-ink">Practice</Link>
          <Link href="/reference" className="label text-muted hover:text-ink">Reference</Link>
          <Link href="/pricing" className="label text-muted hover:text-ink">Pricing</Link>
          <Link href="/contact" className="label text-muted hover:text-ink">Contact</Link>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/terms" className="label !text-[0.6rem] text-muted hover:text-ink">Terms</Link>
          <Link href="/privacy" className="label !text-[0.6rem] text-muted hover:text-ink">Privacy</Link>
          <Link href="/refunds" className="label !text-[0.6rem] text-muted hover:text-ink">Refunds</Link>
          <Link href="/shipping" className="label !text-[0.6rem] text-muted hover:text-ink">Delivery</Link>
        </div>
        <p className="label mt-8 !text-[0.62rem] text-muted">© {new Date().getFullYear()} <a href="/" className="underline underline-offset-4 hover:text-ink">MedWise</a> · Written by a practising physician</p>
      </div>
    </footer>
  );
}
