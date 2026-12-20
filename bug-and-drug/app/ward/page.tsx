import type { Metadata } from 'next';
import { Container } from '@/components/ui';
import { WardMode } from '@/components/ward/WardMode';
import { WardGate } from '@/components/ward/WardGate';
import { loadAllDrugs, loadAmrtg, loadAmrtgMeta, loadSources } from '@/lib/content';
import { BETA_LACTAM_CLASSES, type WardDrug } from '@/lib/amrtg';

export const metadata: Metadata = {
  title: 'Ward mode: what the guidelines recommend (ICMR AMRTG 2025)',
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
  return (
    <Container className="py-8 sm:py-12">
      <WardGate>
        <WardMode entries={entries} drugs={drugs} checkedOn={loadAmrtgMeta().checked_on} />
      </WardGate>
    </Container>
  );
}
