import Link from 'next/link';

const Chips = ({ links }: { links: { href: string; label: string }[] }) => (
  <ul className="mt-3 flex flex-wrap gap-2">
    {links.map((l) => (
      <li key={l.href}><Link href={l.href} className="inline-flex min-h-11 items-center rounded-[22px] border border-rule-strong bg-cream-raised px-4 py-1.5 text-[1rem] font-semibold leading-snug hover:border-ink">{l.label}</Link></li>
    ))}
  </ul>
);

/** Plain, descriptive links to connected pages. Always visible, so readers (and Google) can move between bugs, drugs, lessons and Ward mode. */
export function RelatedLinks({ title, links, max = 99 }: { title: string; links: { href: string; label: string }[]; /** Show this many; the rest fold away. */ max?: number }) {
  if (!links.length) return null;
  return (
    <nav aria-label={title} className="mt-8">
      <h2 className="font-title text-[1.375rem] font-extrabold">{title}</h2>
      <Chips links={links.slice(0, max)} />
      {links.length > max && <details className="mt-2"><summary className="min-h-11 cursor-pointer py-2 font-semibold text-marker">{links.length - max} more</summary><Chips links={links.slice(max)} /></details>}
    </nav>
  );
}
