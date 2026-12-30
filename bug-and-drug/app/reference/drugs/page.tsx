import type { Metadata } from 'next';
import { HomeSearch } from '@/components/HomeSearch';
import { searchItems } from '@/lib/searchItems';
import { DrugAnimatedList } from '@/components/DrugAnimatedList';
import { FoldList, LookupScreen } from '@/components/reference';
import { getReferenceIndex } from '@/lib/reference';
import { loadDrugs, loadOtherDrugs } from '@/lib/content';

export const metadata: Metadata = { title: 'Antibiotic guide: every drug by class, with dose', description: 'Every antibiotic by class, from penicillins to cefiderocol: spectrum, mechanism, dose, renal adjustment and Indian brands.' };

export default function DrugsIndex() {
  const { classes } = getReferenceIndex();
  const full = new Map(loadDrugs().map((d) => [d.id, d]));
  const total = classes.reduce((n, c) => n + c.drugs.length, 0);
  const others = loadOtherDrugs().sort((a, b) => a.name.localeCompare(b.name));
  return (
    <LookupScreen active="/reference/drugs" title="Drugs by class" intro={`${total} antibiotics in ${classes.length} classes: spectrum, dose, side effects and traps.`}>
      <HomeSearch items={searchItems()} placeholder="Drug, brand or class" />
      <h2 className="mb-2.5 mt-7 text-[1.125rem] font-bold">Antibiotics</h2>
      <FoldList openFirst groups={classes.map((c) => ({ id: c.id, name: c.name, names: c.drugs.map((d) => d.name),
        rows: <DrugAnimatedList items={c.drugs.map((d) => ({ id: d.id, name: d.name, aware: d.aware, routes: full.get(d.id)?.routes ?? [], sub: full.get(d.id)?.summary }))} label={`${c.name}: drugs`} /> }))} />
      <h2 className="mt-8 text-[1.125rem] font-bold">Other medicines ICMR names</h2>
      <p className="mb-2.5 mt-1 text-[0.9375rem] text-ink-soft">Named in ICMR AMRTG 2025. Dose pages from the US FDA label; not on the coverage chart.</p>
      <FoldList groups={[{ id: 'other', name: 'Antivirals, antifungals and eye drops', names: others.map((d) => d.name),
        rows: <DrugAnimatedList items={others.map((d) => ({ id: d.id, name: d.name, aware: d.aware, routes: d.routes, sub: d.summary }))} label="Antivirals, antifungals and eye drops: drugs" /> }]} />
    </LookupScreen>
  );
}
