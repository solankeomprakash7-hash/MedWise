import type { Metadata } from 'next';
import { Container } from '@/components/ui';
import { WardMode } from '@/components/ward/WardMode';
import { WardTabs } from '@/components/ward/WardTabs';
import { WardGate } from '@/components/ward/WardGate';
import { business } from '@/lib/business';
import { loadAllDrugs, loadAmrtg, loadAmrtgMeta, loadDrugClasses, loadSources } from '@/lib/content';
import { BETA_LACTAM_CLASSES, type WardDrug } from '@/lib/amrtg';

export const metadata: Metadata = {
  title: 'ICMR 2025 antibiotic guidelines by infection: Ward mode',
  description: 'Every ICMR AMRTG 2025 syndrome at the bedside: first line, alternatives and comments exactly as ICMR gives them, linked to the source.',
};

export default function WardPage() {
  const entries = loadAmrtg();
  const used = new Set(entries.flatMap((e) => e.drugs_mentioned));
  const src = Object.fromEntries(loadSources().map((s) => [s.id, s.short]));
  // Only what Ward mode shows from each drug page: name, AWaRe, β-lactam class and the sourced renal note.
  const drugs: Record<string, WardDrug> = Object.fromEntries(loadAllDrugs().filter((d) => used.has(d.id)).map((d) => [d.id, {
    name: d.name, aware: d.aware, calc: d.routes.some((r) => r !== 'Topical'), betaLactam: BETA_LACTAM_CLASSES.includes(d.class),
    renal: d.renal_adjustment || undefined, renalSource: d.label_checked ? 'US FDA label' : src[d.dose_source ?? d.sources[0]] ?? undefined,
  }]));
  const cls = Object.fromEntries(loadDrugClasses().map((c) => [c.id, c.name]));
  const finder = loadAllDrugs().map((d) => ({ id: d.id, name: d.name, aka: d.aka, brands: d.brands, cls: cls[d.class] ?? d.class }));
  return (
    <>
    <WardTabs active="/ward" />
    <Container className="py-6 sm:py-10">
      <WardGate>
        <WardMode finder={finder} email={business().email} entries={entries} drugs={drugs} checkedOn={loadAmrtgMeta().checked_on} />
      </WardGate>
    </Container>
    </>
  );
}
