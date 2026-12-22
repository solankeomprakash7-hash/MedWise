import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { Container } from '@/components/ui';
import { ProGate } from '@/components/ProGate';
import { LEVEL } from '@/components/ward/Reaches';
import { loadAllDrugs, loadPenetration } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Does it reach the site? Antibiotic penetration into CSF, lung, bone and more · MedWise Bug & Drug',
  description: 'Which antibiotics reach the CSF, lung, bone, abdomen, skin, joints, bile and heart valves, from published penetration reviews.',
};

const ORDER = ['good', 'limited', 'poor'] as const;

export default function ReachesPage() {
  const pen = loadPenetration();
  const name = Object.fromEntries(loadAllDrugs().map((d) => [d.id, d.name]));
  const sites = Object.entries(pen.sites);
  const section = ([site, label]: [string, string], open: boolean) => {
    const rows = Object.entries(pen.drugs).filter(([, c]) => c[site]).map(([id, c]) => ({ id, ...c[site] }));
    return (
      <details key={site} open={open} className="group border-b border-rule">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3">
          <span className="font-display text-[1.25rem] font-bold">{label} <span className="font-sans text-[0.875rem] font-normal text-muted">{rows.length} drugs</span></span>
          <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        {ORDER.map((lv) => {
          const list = rows.filter((r) => r.level === lv).sort((a, b) => name[a.id].localeCompare(name[b.id]));
          if (!list.length) return null;
          const L = LEVEL[lv];
          return (
            <div key={lv} className="mb-4">
              <h3 className={`mb-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-sans text-[0.875rem] font-semibold ${L.cls}`}><span aria-hidden>{L.mark}</span>{L.word}</h3>
              <ul className="space-y-2">
                {list.map((r) => (
                  <li key={r.id} className="leading-snug">
                    <Link href={`/ward/drugs/${r.id}`} className="font-semibold underline underline-offset-4">{name[r.id]}</Link>
                    <span className="text-ink-soft">: {r.note}</span>{' '}
                    <a href={pen.sources[r.src].url} target="_blank" rel="noopener noreferrer" className="font-sans text-[0.75rem] text-muted underline underline-offset-2">source</a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </details>
    );
  };
  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <Link href="/ward" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-marker"><ArrowLeft className="size-4" aria-hidden />Ward</Link>
      <h1 className="mt-2 font-display text-[2rem] font-bold leading-tight">Does it reach the site?</h1>
      <p className="mt-2 text-ink-soft">A drug that kills the bug in the lab still fails if it can't get to the infection. Levels are shown as a share of the blood level, from published human studies. A drug not listed for a site means no data here yet, not that it fails.</p>
      <div className="mt-6">
        {section(sites[0], true)}
        <ProGate title="Every site" body="CSF is free. Lung, bone, abdomen, skin, joint, bile and valve come with full access.">
          {sites.slice(1).map((s) => section(s, false))}
        </ProGate>
      </div>
      <h2 className="mt-8 font-display text-[1.125rem] font-bold">Sources</h2>
      <ul className="mt-2 space-y-1 font-sans text-[0.875rem] text-ink-soft">
        {Object.values(pen.sources).map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{s.title}</a></li>)}
      </ul>
      <p className="mt-6 font-sans text-[0.8125rem] text-muted">For education only. Follow your local antibiogram, hospital policy and treating consultant.</p>
    </Container>
  );
}
