/* Search-engine helpers: one place for the site address, short descriptions and JSON-LD.
   Only facts already shown on the page go in here: no ratings, reviews or review claims. */
import { withBase } from './base';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100';
export const absUrl = (path: string) => `${SITE_URL}${withBase(path === '/' ? '' : path)}`;

/** Cuts at a word, so Google shows a whole description (it trims at about 160 characters). */
export function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.(–-]+$/, '')}…`;
}

const ORG_ID = `${SITE_URL}/#organization`;
export const ORGANIZATION = { '@type': 'Organization', '@id': ORG_ID, name: 'MedWise', url: SITE_URL, logo: absUrl('/brand/app-512.png') };
/** As stated on the About page. */
export const AUTHOR = { '@type': 'Person', '@id': `${absUrl('/about')}#person`, name: 'Dr Omprakash Solanke', url: absUrl('/about'), jobTitle: 'DNB Medicine resident', honorificSuffix: 'MBBS' };
export const WEBSITE_ID = `${absUrl('/')}#website`;

type Crumb = [name: string, path: string];
export const breadcrumbs = (crumbs: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(path) })),
});

/** A reference page (drug, organism, TB drug) with who wrote it and what it is about. */
export const medicalPage = (path: string, name: string, description: string, about: Record<string, unknown>) => ({
  '@type': 'MedicalWebPage', '@id': absUrl(path), url: absUrl(path), name, description, about, inLanguage: 'en-IN',
  audience: { '@type': 'MedicalAudience', audienceType: 'Clinicians and medical students' },
  isPartOf: { '@id': WEBSITE_ID }, author: AUTHOR, publisher: ORGANIZATION,
});

export function JsonLd({ graph }: { graph: Record<string, unknown>[] }) {
  // "<" is escaped so no text in the data can close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }} />;
}
