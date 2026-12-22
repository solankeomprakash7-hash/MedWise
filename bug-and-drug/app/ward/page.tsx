import type { Metadata } from 'next';
import Link from 'next/link';
import { Baby, Target } from 'lucide-react';
import { Container } from '@/components/ui';
import { WardMode } from '@/components/ward/WardMode';
import { WardGate } from '@/components/ward/WardGate';
import { DrugFinder } from '@/components/ward/DrugFinder';
import { loadAllDrugs, loadAmrtg, loadAmrtgMeta, loadDrugClasses, loadSources } from '@/lib/content';
import { BETA_LACTAM_CLASSES, type WardDrug } from '@/lib/amrtg';

export const metadata: Metadata = {
  title: 'Ward mode: bedside antibiotic reference and ICMR AMRTG 2025 recommendations',
  description: 'Every ICMR AMRTG 2025 syndrome at the bedside: first line, alternatives and comments exactly as ICMR gives them, linked to the source.',
};

export default function WardPage() {
  const entries = loadAmrtg();
  const used = new Set(entries.flatMap((e) => e.drugs_mentioned));
  const src = Object.fromEntries(loadSources().map((s) => [s.id, s.short]));
  // Only what Ward mode shows from each drug page: name, AWaRe, β-lactam class and the sourced renal note.
  const drugs: Record<string, WardDrug> = Object.fromEntries(loadAllDrugs().filter((d) => used.has(d.id)).map((d) => [d.id, {
    name: d.name, aware: d.aware, betaLactam: BETA_LACTAM_CLASSES.includes(d.class),
    renal: d.renal_adjustment || undefined, renalSource: src[d.dose_source ?? d.sources[0]] ?? undefined,
  }]));
  const cls = Object.fromEntries(loadDrugClasses().map((c) => [c.id, c.name]));
  const finder = loadAllDrugs().map((d) => ({ id: d.id, name: d.name, aka: d.aka, brands: d.brands, cls: cls[d.class] ?? d.class }));
  return (
    <Container className="py-8 sm:py-12">
      <WardGate>
        <WardMode finder={<>
          <DrugFinder drugs={finder} />
          <Link href="/specialties" className="group mt-4 flex min-h-16 items-center gap-4 rounded-[12px] border border-rule-strong bg-cream-raised px-4 py-3 hover:border-ink">
            <Baby className="size-6 shrink-0 text-marker" aria-hidden />
            <span className="flex-1"><span className="block font-semibold">Children: dose by condition or drug</span><span className="block text-[0.9375rem] text-ink-soft">IAP, ICMR and WHO, with a weight calculator. Surgery and obs &amp; gynae coming soon.</span></span>
            <span aria-hidden className="text-marker transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link href="/ward/reaches" className="group mt-3 flex min-h-16 items-center gap-4 rounded-[12px] border border-rule-strong bg-cream-raised px-4 py-3 hover:border-ink">
            <Target className="size-6 shrink-0 text-marker" aria-hidden />
            <span className="flex-1"><span className="block font-semibold">Does it reach the site?</span><span className="block text-[0.9375rem] text-ink-soft">CSF, lung, bone, abdomen, skin, joint, bile, valve: which drugs get there.</span></span>
            <span aria-hidden className="text-marker transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </>} entries={entries} drugs={drugs} checkedOn={loadAmrtgMeta().checked_on} />
      </WardGate>
    </Container>
  );
}
