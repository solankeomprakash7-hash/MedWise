'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

/* One back button and a "you are here" path on every screen except the five main tabs and the tabs inside Look up and Ward.
   Back goes to the previous screen if you came from inside the app, otherwise up one level. */
const ROOTS = new Set(['/', '/learn', '/reference', '/reference/drugs', '/reference/organisms', '/reference/compare', '/reference/interactions', '/reference/tb', '/ward', '/surgery', '/paediatrics', '/me']);
const LABEL: Record<string, string> = {
  '/learn': 'Learn', '/practice': 'Practice', '/reference': 'Look up', '/ward': 'Ward', '/me': 'Me',
  '/reference/drugs': 'Drugs', '/reference/compare': 'Compare', '/reference/organisms': 'Bugs', '/reference/tb': 'TB', '/reference/interactions': 'Interactions',
  '/ward/reaches': 'Does it reach?', '/paediatrics': 'Paediatrics', '/surgery': 'Surgery', '/learn/paths': 'Paths',
  '/practice/build-a-regimen': 'Build-a-Regimen', '/practice/case-simulator': 'Case Simulator', '/practice/daily-challenge': 'Daily Challenge',
  '/practice/flashcards': 'Flashcards', '/practice/gram-stain-lab': 'Gram Stain Lab', '/practice/mechanism-theatre': 'Mechanism Theatre',
  '/practice/quiz-bank': 'Quiz Bank', '/about': 'About me', '/guide': 'How to use', '/pricing': 'Free and Pro', '/contact': 'Contact',
  '/account': 'Account', '/login': 'Sign in', '/editorial': 'Sources and corrections', '/privacy': 'Privacy', '/terms': 'Terms', '/refunds': 'Refunds', '/shipping': 'Shipping',
  '/waitlist': 'Waitlist', '/links': 'Links', '/admin': 'Admin', '/design': 'Design',
};
// Screens that live under a tab without sharing its address.
const PARENT: Record<string, string> = { practice: '/learn', paediatrics: '/ward', surgery: '/ward' };
const NO_PAGE = new Set(['/ward/drugs', '/account/finish']);
const NAV_KEY = 'bd_nav_depth';
const nice = (slug: string) => decodeURIComponent(slug).replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

export function BackBar() {
  const path = usePathname();
  const router = useRouter();
  const [last, setLast] = useState('');
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    // Count screens opened inside the app this visit, so Back knows whether there is somewhere to go back to.
    try { sessionStorage.setItem(NAV_KEY, String(Number(sessionStorage.getItem(NAV_KEY) ?? '0') + 1)); } catch {}
    const t = setTimeout(() => {
      const h1 = document.querySelector('main h1')?.textContent?.trim() ?? '';
      setLast(h1.length > 48 ? h1.slice(0, 46) + '…' : h1);
      const m: Record<string, string> = {};
      document.querySelectorAll<HTMLElement>('[data-crumb]').forEach((e) => { m[e.dataset.crumb!] = e.textContent ?? ''; });
      setNames(m);
    }, 0);
    return () => clearTimeout(t);
  }, [path]);

  if (!path || ROOTS.has(path)) return null;
  const segs = path.split('/').filter(Boolean);
  const top = PARENT[segs[0]] ?? (['learn', 'reference', 'ward'].includes(segs[0]) ? null : '/me');
  const crumbs: { href: string; label: string }[] = [];
  if (top) crumbs.push({ href: top, label: LABEL[top] });
  segs.forEach((_, i) => {
    const href = '/' + segs.slice(0, i + 1).join('/');
    if (NO_PAGE.has(href)) return;
    const isLast = i === segs.length - 1;
    crumbs.push({ href, label: names[href] ?? LABEL[href] ?? (isLast && last ? last : nice(segs[i])) });
  });
  const up = crumbs[crumbs.length - 2] ?? crumbs[0];

  const back = () => {
    let depth = 0;
    try { depth = Number(sessionStorage.getItem(NAV_KEY) ?? '0'); } catch {}
    if (depth > 1 && window.history.length > 1) router.back();
    else router.push(up.href);
  };

  return (
    <div className="sticky top-[var(--header-h)] z-30 border-b border-bench-rule bg-bench text-bench-ink">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 sm:px-6">
        <button type="button" onClick={back} className="-ml-1 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2 font-semibold text-agar hover:bg-bench-raised" aria-label={`Back to ${up.label}`}>
          <ArrowLeft className="size-5" aria-hidden />Back
        </button>
        <nav aria-label="You are here" className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
          <ol className="flex items-center gap-1 whitespace-nowrap text-[0.875rem] text-bench-muted">
            {crumbs.map((c, i) => (
              <li key={c.href} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3.5 shrink-0" aria-hidden />}
                {i === crumbs.length - 1
                  ? <span aria-current="page" className="font-semibold text-bench-ink">{c.label}</span>
                  : <Link href={c.href} className="inline-flex min-h-11 items-center hover:text-bench-ink hover:underline">{c.label}</Link>}
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
