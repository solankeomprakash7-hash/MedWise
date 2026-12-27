import Link from 'next/link';

const MAIN = [['/learn', 'Learn'], ['/reference', 'Look up'], ['/ward', 'Ward'], ['/me', 'Me'], ['/guide', 'How to use'], ['/pricing', 'Get full access'], ['/about', 'About me'], ['/contact', 'Contact']];
const LEGAL = [['/editorial', 'Sources and corrections'], ['/terms', 'Terms'], ['/privacy', 'Privacy'], ['/refunds', 'Refunds'], ['/shipping', 'Delivery']];

export function SiteFooter({ disclaimer }: { disclaimer: string }) {
  return (
    <footer className="mt-24 bg-bench pb-10 text-bench-ink">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-12 sm:px-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <p className="max-w-xl text-xl font-semibold leading-snug [font-stretch:90%]">{disclaimer}</p>
          <p className="mt-4 text-[1rem] text-bench-muted">Written by <Link href="/about" className="underline underline-offset-4 hover:text-bench-ink">a practising physician</Link>.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 text-[1rem]">
          <ul className="grid content-start gap-1">{MAIN.map(([h, l]) => <li key={h}><Link href={h} className="inline-block py-1.5 text-bench-ink hover:text-agar">{l}</Link></li>)}</ul>
          <ul className="grid content-start gap-1">{LEGAL.map(([h, l]) => <li key={h}><Link href={h} className="inline-block py-1.5 text-bench-muted hover:text-bench-ink">{l}</Link></li>)}</ul>
        </nav>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-bench-rule px-5 pt-5 sm:px-8">
        <p className="font-mono text-[0.75rem] text-bench-muted">© {new Date().getFullYear()} <a href="/" className="underline underline-offset-4 hover:text-bench-ink">MedWise</a></p>
      </div>
    </footer>
  );
}
