import type { MetadataRoute } from 'next';
import { loadAllDrugs, loadCases, loadModules, loadOrganisms, loadPaths, loadSettings, loadTb } from '@/lib/content';
import { absUrl } from '@/lib/seo';
import { lessonPublic } from '@/lib/publicPages';

/* Only pages worth finding on Google: locked lessons and cases, sign-in, the link page and the waitlist are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '', '/learn', '/learn/paths', '/practice', '/reference', '/reference/drugs', '/reference/organisms', '/reference/tb', '/reference/compare', '/reference/interactions', '/paediatrics', '/surgery', ...(loadSettings().showPricing ? ['/pricing'] : []),
    '/ward', '/practice/case-simulator', '/practice/quiz-bank', '/practice/flashcards', '/practice/daily-challenge',
    '/practice/gram-stain-lab', '/practice/mechanism-theatre', '/practice/build-a-regimen',
    '/guide', '/about', '/editorial', '/contact', '/terms', '/privacy', '/refunds', '/shipping',
    ...loadModules().flatMap((m) => [`/learn/${m.id}`, ...m.lessons.filter((_, i) => lessonPublic(m, i)).map((l) => `/learn/${m.id}/${l.slug}`)]),
    ...loadPaths().map((p) => `/learn/paths/${p.id}`),
    ...loadCases().filter((c) => c.free).map((c) => `/practice/case-simulator/${c.id}`),
    ...loadAllDrugs().map((d) => `/reference/drugs/${d.id}`),
    ...loadTb().map((e) => `/reference/tb/${e.id}`),
    ...loadOrganisms().map((o) => `/reference/organisms/${o.id}`),
  ];
  return pages.map((p) => ({ url: absUrl(p) }));
}
