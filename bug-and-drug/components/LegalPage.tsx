/* Shared layout for the contact and policy pages. */
import { Container, Kicker } from './ui';
import { business } from '@/lib/business';

export function LegalPage({ kicker = 'Policies', title, children }: { kicker?: string; title: string; children: React.ReactNode }) {
  const b = business();
  return (
    <Container narrow className="py-10 sm:py-14">
      <Kicker>{kicker}</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">{title}</h1>
      <p className="label mt-3 !text-[0.6rem] text-muted">Last updated {b.updated}</p>
      <div className="prose-mw mt-8 [&_h2]:mt-10 [&_h2]:text-2xl [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">{children}</div>
    </Container>
  );
}

/** Who runs the site, with whichever contact details are set. */
export function ContactBlock() {
  const b = business();
  return (
    <ul>
      <li>Run by: {b.legalName || 'MedWise'}</li>
      {b.email && <li>Email: <a href={`mailto:${b.email}`}>{b.email}</a></li>}
      {b.phone && <li>Phone: <a href={`tel:${b.phone.replace(/\s/g, '')}`}>{b.phone}</a></li>}
      {b.address && <li>Address: {b.address}</li>}
    </ul>
  );
}
