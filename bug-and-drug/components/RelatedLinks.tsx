import Link from 'next/link';

/** Plain, descriptive links to connected pages. Always visible, so readers (and Google) can move between bugs, drugs, lessons and Ward mode. */
export function RelatedLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  if (!links.length) return null;
  return (
    <nav aria-label={title} className="mt-8">
      <h2 className="font-title text-[1.375rem] font-extrabold">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}><Link href={l.href} className="inline-flex min-h-11 items-center rounded-full border border-rule-strong bg-cream-raised px-4 text-[1rem] font-semibold hover:border-ink">{l.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
