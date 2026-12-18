import type { MetadataRoute } from 'next';
import { loadCases, loadDrugs, loadModules, loadOrganisms, loadPaths, loadSettings } from '@/lib/content';
import { withBase } from '@/lib/base';

const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '', '/learn', '/learn/paths', '/practice', '/reference', '/reference/drugs', '/reference/organisms', '/reference/surgical-prophylaxis', ...(loadSettings().showPricing ? ['/pricing'] : []), '/links', '/waitlist',
    '/ward', '/practice/case-simulator', '/practice/quiz-bank', '/practice/flashcards', '/practice/daily-challenge',
    '/practice/gram-stain-lab', '/practice/mechanism-theatre', '/practice/build-a-regimen',
    '/guide', '/about', '/contact', '/terms', '/privacy', '/refunds', '/shipping',
    ...loadModules().flatMap((m) => [`/learn/${m.id}`, ...m.lessons.map((l) => `/learn/${m.id}/${l.slug}`)]),
    ...loadPaths().map((p) => `/learn/paths/${p.id}`),
    ...loadCases().map((c) => `/practice/case-simulator/${c.id}`),
    ...loadDrugs().map((d) => `/reference/drugs/${d.id}`),
    ...loadOrganisms().map((o) => `/reference/organisms/${o.id}`),
  ];
  return pages.map((p) => ({ url: `${site}${withBase(p)}` }));
}
