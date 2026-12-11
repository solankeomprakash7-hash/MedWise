/** Builds the preview-card text for each kind of page from the content files. */
import { loadCoverage, loadDrugClasses, loadDrugs, loadModule, loadModules, loadOrganismGroups, loadOrganisms, loadSettings } from './content';
import { moduleMinutes } from './stats';
import { getOrganismPage } from './reference';
import type { OgCard } from './og';
import type { Rating } from './schema';

const LEVEL = (l: string) => l.charAt(0).toUpperCase() + l.slice(1);

export function moduleCard(id: string): OgCard | null {
  const m = loadModule(id);
  if (!m) return null;
  return {
    kicker: `Module ${m.number} · ${LEVEL(m.level)}`,
    title: m.title,
    subtitle: m.promise,
    meta: [`${m.lessons.length} lessons`, `${Math.round(moduleMinutes(m))} min`, `${loadSettings().freeLessonsPerModule} free`],
  };
}

export function lessonCard(moduleId: string, slug: string): OgCard | null {
  const m = loadModule(moduleId);
  const i = m?.lessons.findIndex((l) => l.slug === slug) ?? -1;
  if (!m || i < 0) return null;
  const l = m.lessons[i];
  return {
    kicker: m.title,
    title: l.title,
    subtitle: l.subtitle,
    meta: [`Lesson ${i + 1} of ${m.lessons.length}`, `${l.minutes} min`, i < loadSettings().freeLessonsPerModule ? 'Free lesson' : 'With quiz'],
  };
}

export function drugCard(id: string): OgCard | null {
  const d = loadDrugs().find((x) => x.id === id);
  if (!d) return null;
  const groupOrder = new Map(loadOrganismGroups().map((g) => [g.id, g.order]));
  const orgs = loadOrganisms()
    .filter((o) => !o.phenotype_of)
    .sort((a, b) => (groupOrder.get(a.group) ?? 0) - (groupOrder.get(b.group) ?? 0));
  const cells = new Map(loadCoverage().filter((c) => c.drug === id).map((c) => [c.organism, c.rating]));
  const strip = orgs.map((o) => cells.get(o.id)).filter((r): r is Rating => !!r);
  const cls = loadDrugClasses().find((c) => c.id === d.class)?.name ?? '';
  const covers = strip.filter((r) => r === 'preferred' || r === 'active').length;
  return {
    kicker: `${cls} · AWaRe ${d.aware}`,
    title: d.aka ? `${d.name} (${d.aka})` : d.name,
    subtitle: d.summary,
    strip,
    meta: [`Covers ${covers} of ${strip.length} organisms`],
  };
}

export function organismCard(id: string): OgCard | null {
  const p = getOrganismPage(id);
  if (!p) return null;
  const o = p.org;
  // Same order as the organism page: Access first, then narrowest.
  const first = p.ranked.filter((x) => x.shown === 'preferred').map((x) => x.name);
  const active = p.ranked.filter((x) => x.shown === 'active').length;
  return {
    kicker: `${o.gram === 'positive' ? 'Gram-positive' : o.gram === 'negative' ? 'Gram-negative' : 'Not Gram-stained'} · ${o.shape}`,
    title: o.name,
    // Only named first-line drugs are shown; otherwise a count, so no drug looks like a recommendation.
    subtitle: first.length ? 'Drugs of choice' : `Which antibiotics cover it? ${active} reliably active, chosen by susceptibility`,
    list: first.slice(0, 3),
    meta: [o.oxygen],
  };
}

export const homeCard = (): OgCard => ({
  kicker: 'For medical students, interns, residents and doctors',
  title: 'Learn antibiotics the way you will use them',
  subtitle: `The Spectrum Matrix, ${loadModules().reduce((n, m) => n + m.lessons.length, 0)} lessons, cases and quizzes. India first, written by a practising physician.`,
  meta: [`${loadDrugs().length} drugs`, `${loadOrganisms().length} organisms`, `${loadModules().length} modules`],
});
