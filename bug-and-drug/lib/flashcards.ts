/* Flashcards: the hand-written cards in data/flashcards.json, plus cards built from the drug,
   organism and coverage files, so editing a drug or a cell updates its card too. Server only. */
import { loadCoverage, loadDrugClasses, loadDrugs, loadFlashcards, loadOrganisms } from './content';
import type { Flashcard } from './schema';

export type Card = Pick<Flashcard, 'id' | 'deck' | 'front' | 'back' | 'source' | 'reviewed'> & { hint?: string };

const MECH: Record<string, string> = {
  cell_wall: 'Blocks cell-wall synthesis',
  cell_membrane: 'Disrupts the cell membrane',
  ribosome_30s: 'Binds the 30S ribosomal subunit (protein synthesis)',
  ribosome_50s: 'Binds the 50S ribosomal subunit (protein synthesis)',
  dna: 'Blocks DNA replication or damages DNA',
  rna: 'Blocks RNA polymerase',
  folate: 'Blocks folate synthesis',
  other: 'A mechanism of its own',
};

export const DECKS: { id: Card['deck']; name: string; blurb: string }[] = [
  { id: 'spectrum', name: 'Spectrum', blurb: 'What each drug is first choice for' },
  { id: 'toxicity', name: 'Toxicity', blurb: 'Side effects and interactions to remember' },
  { id: 'dose', name: 'Doses', blurb: 'Usual adult doses' },
  { id: 'mechanism', name: 'Mechanism', blurb: 'How each drug kills' },
  { id: 'resistance', name: 'Resistance', blurb: 'What each organism resists by nature' },
];

export function buildFlashcards(): Card[] {
  const drugs = loadDrugs();
  const orgs = loadOrganisms();
  const classes = new Map(loadDrugClasses().map((c) => [c.id, c.name]));
  const orgShort = new Map(orgs.map((o) => [o.id, o.short]));
  const preferred = new Map<string, string[]>();
  for (const c of loadCoverage()) {
    if (c.rating !== 'preferred' || !c.reviewed) continue;
    const list = preferred.get(c.drug) ?? [];
    list.push(orgShort.get(c.organism) ?? c.organism);
    preferred.set(c.drug, list);
  }

  const cards: Card[] = loadFlashcards().map(({ id, deck, front, back, source, reviewed }) => ({ id, deck, front, back, source, reviewed }));
  for (const d of drugs) {
    const cls = classes.get(d.class) ?? d.class;
    const pref = preferred.get(d.id);
    if (pref?.length) {
      cards.push({ id: `auto-spectrum-${d.id}`, deck: 'spectrum', front: `${d.name}: a first-line choice for which organisms?`, back: pref.join(' · '), hint: cls, source: 'harrison-22', reviewed: true });
    }
    if (d.toxicities.length) {
      cards.push({ id: `auto-toxicity-${d.id}`, deck: 'toxicity', front: `${d.name}: key toxicities?`, back: d.toxicities.join(' · ') + (d.interactions.length ? `. Interactions: ${d.interactions.join(' · ')}` : ''), hint: cls, source: d.sources[0], reviewed: d.reviewed });
    }
    if (d.doses.length) {
      const first = d.doses[0];
      cards.push({ id: `auto-dose-${d.id}`, deck: 'dose', front: `${d.name}: usual adult dose (${first.setting.toLowerCase()})?`, back: `${first.dose}. Kidneys: ${d.renal_adjustment}`, hint: 'Normal kidney function; check your formulary', source: d.dose_source ?? d.sources[0], reviewed: d.reviewed });
    }
    cards.push({ id: `auto-mechanism-${d.id}`, deck: 'mechanism', front: `${d.name}: how does it kill?`, back: `${cls}. ${MECH[d.mechanism] ?? ''}.`, source: d.sources[0], reviewed: d.reviewed });
  }
  for (const o of orgs) {
    if (!o.intrinsic_resistance.length) continue;
    cards.push({ id: `auto-resistance-${o.id}`, deck: 'resistance', front: `${o.short}: resistant by nature to…?`, back: o.intrinsic_resistance.join(' · '), hint: o.gram === 'not applicable' ? undefined : `Gram-${o.gram}`, source: o.sources[0], reviewed: o.reviewed });
  }
  return cards;
}
