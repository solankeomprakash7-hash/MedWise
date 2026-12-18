/* Checks every content file and the links between them. Returns a list of plain-English problems. */
import fs from 'node:fs';
import path from 'node:path';
import * as C from './content';
import { MECHANISMS } from './schema';
import { parseSorter } from './sorter';

export function validateContent(): { problems: string[]; summary: Record<string, number> } {
  const problems: string[] = [];
  const attempt = <T,>(label: string, fn: () => T): T | undefined => {
    try { return fn(); } catch (e) { problems.push(`${label}: ${e instanceof Error ? e.message : String(e)}`); return undefined; }
  };

  const sources = attempt('data/sources.json', C.loadSources) ?? [];
  const classes = attempt('data/drug-classes.json', C.loadDrugClasses) ?? [];
  const groups = attempt('data/organism-groups.json', C.loadOrganismGroups) ?? [];
  const drugs = attempt('data/drugs.json', C.loadDrugs) ?? [];
  const orgs = attempt('data/organisms.json', C.loadOrganisms) ?? [];
  const coverage = attempt('data/coverage.json', C.loadCoverage) ?? [];
  const pearls = attempt('data/redundancy-pearls.json', C.loadPearls) ?? [];
  const modules = attempt('content/modules', C.loadAllModules) ?? [];
  const paths = attempt('content/paths.json', C.loadPaths) ?? [];
  const tools = attempt('content/tools.json', C.loadTools) ?? [];
  const comps = attempt('content/competencies.json', C.loadCompetencies) ?? [];
  const quizzes = attempt('data/quizzes', C.loadQuizzes) ?? [];
  const cases = attempt('data/cases', C.loadCases) ?? [];
  const challenges = attempt('data/challenges.json', C.loadChallenges) ?? [];
  const acts = attempt('data/mechanism-theatre.json', C.loadMechanismActs) ?? [];
  const syndromes = attempt('data/syndromes.json', C.loadSyndromes) ?? [];
  const cards = attempt('data/flashcards.json', C.loadFlashcards) ?? [];
  const wardDoses = attempt('data/ward/doses.json', C.loadWardDoses) ?? [];
  const wardPaths = attempt('data/ward/pathways.json', C.loadWardPathways) ?? [];
  const orders = attempt('data/orders', C.loadOrders) ?? [];
  attempt('content/settings.json', C.loadSettings);

  const sourceIds = new Set(sources.map((s) => s.id));
  const drugIds = new Set(drugs.map((d) => d.id));
  const orgIds = new Set(orgs.map((o) => o.id));
  const moduleIds = new Set(modules.map((m) => m.id));
  const quizIds = new Set(quizzes.map((q) => q.id));
  const compCodes = new Set(comps.map((c) => c.code));

  const dupes = (label: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const i of ids) { if (seen.has(i)) problems.push(`${label}: "${i}" appears twice`); seen.add(i); }
  };
  dupes('sources', sources.map((s) => s.id));
  dupes('drugs', drugs.map((d) => d.id));
  dupes('organisms', orgs.map((o) => o.id));
  dupes('modules', modules.map((m) => m.id));
  dupes('coverage', coverage.map((c) => `${c.drug} × ${c.organism}`));

  // TB drugs (NTEP): unique ids, links to real drug pages, and parts that exist.
  const tb = attempt('data/tb.json', C.loadTb) ?? [];
  dupes('tb', tb.map((t) => t.id));
  const tbIds = new Set(tb.map((t) => t.id));
  for (const t of tb) {
    if (t.drug && !drugIds.has(t.drug)) problems.push(`tb ${t.id}: unknown drug "${t.drug}"`);
    for (const x of t.parts ?? []) if (!tbIds.has(x)) problems.push(`tb ${t.id}: unknown part "${x}"`);
  }

  // Indian-guideline doses and surgical prophylaxis: every drug id must have a page.
  for (const r of attempt('data/india-doses.json', C.loadIndiaDoses) ?? []) if (!drugIds.has(r.drug)) problems.push(`india-doses: unknown drug "${r.drug}"`);
  const proph = attempt('data/surgical-prophylaxis.json', C.loadSurgicalProphylaxis);
  if (proph && !sourceIds.has(proph.source)) problems.push(`surgical-prophylaxis: unknown source "${proph.source}"`);

  const amr = attempt('data/amrsn-2025.json', C.loadAmrsn);
  if (amr) {
    if (!sourceIds.has(amr.source)) problems.push(`amrsn: unknown source "${amr.source}"`);
    const width = { setting: 4, region: 6, total: 1 };
    for (const e of amr.entries) {
      for (const o of e.orgs) if (!orgIds.has(o)) problems.push(`amrsn ${e.table}: unknown organism "${o}"`);
      for (const r of e.rows) {
        if (!drugIds.has(r.drug)) problems.push(`amrsn ${e.table}: unknown drug "${r.drug}"`);
        if (r.s.length !== width[e.axis]) problems.push(`amrsn ${e.table} ${r.name}: needs ${width[e.axis]} values`);
      }
    }
  }

  const src = (where: string, id: string) => { if (!sourceIds.has(id)) problems.push(`${where}: unknown source "${id}" (add it to data/sources.json)`); };
  const drug = (where: string, id: string) => { if (!drugIds.has(id)) problems.push(`${where}: unknown drug "${id}"`); };
  const org = (where: string, id: string) => { if (!orgIds.has(id)) problems.push(`${where}: unknown organism "${id}"`); };

  for (const d of drugs) {
    if (!classes.some((c) => c.id === d.class)) problems.push(`drug ${d.id}: unknown class "${d.class}"`);
    d.sources.forEach((s) => src(`drug ${d.id}`, s));
  }
  for (const o of orgs) {
    if (!groups.some((g) => g.id === o.group)) problems.push(`organism ${o.id}: unknown group "${o.group}"`);
    o.sources.forEach((s) => src(`organism ${o.id}`, s));
  }
  for (const c of coverage) {
    const where = `coverage ${c.drug} × ${c.organism}`;
    drug(where, c.drug); org(where, c.organism); src(where, c.source);
  }
  dupes('redundancy pearls', pearls.map((p) => p.id));
  for (const p of pearls) { p.drugs.forEach((d) => drug(`pearl ${p.id}`, d)); src(`pearl ${p.id}`, p.source); }
  for (const d of drugs) if (d.dose_source) src(`drug ${d.id} doses`, d.dose_source);
  // The matrix must be complete: exactly one cell for every drug × organism.
  const have = new Set(coverage.map((c) => `${c.drug}|${c.organism}`));
  let missing = 0;
  for (const d of drugs) for (const o of orgs) if (!have.has(`${d.id}|${o.id}`)) { if (missing++ < 10) problems.push(`coverage: no cell for ${d.id} × ${o.id}`); }
  if (missing > 10) problems.push(`coverage: ${missing - 10} more missing cells (run npm run seed:matrix)`);
  // Interactive pieces inside lesson MDX: unknown ids would otherwise be dropped silently on the page.
  const KNOWN_EMBEDS = new Set(['RevealCard', 'RevealGrid', 'WardNote', 'IndiaNote', 'SourceLine', 'Sorter', 'BedsideChecklist', 'GramSteps', 'MiniSpectrum', 'Mechanism', 'Guided', 'Step', 'Depth', 'OneRule', 'Commit', 'WriteOrder']);
  const drugIdSet = new Set(drugs.map((d) => d.id));
  const orgIdSet = new Set(orgs.map((o) => o.id));
  const sourceIdSet = new Set(sources.map((s) => s.id));
  const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
  const list = (v?: string) => (v ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  function checkLessonEmbeds(where: string, mdx: string) {
    const body = mdx.replace(/^---[\s\S]*?---/, '');
    for (const m of body.matchAll(/<([A-Z][A-Za-z]*)\b([^>]*)>/g)) {
      const [, name, tag] = m;
      if (!KNOWN_EMBEDS.has(name)) { problems.push(`${where}: unknown lesson component <${name}>`); continue; }
      if (name === 'MiniSpectrum') {
        const ds = list(attr(tag, 'drugs')); const os = list(attr(tag, 'orgs'));
        if (!ds.length || !os.length) problems.push(`${where}: <MiniSpectrum> needs both drugs and orgs`);
        ds.forEach((d) => { if (!drugIdSet.has(d)) problems.push(`${where}: <MiniSpectrum> unknown drug "${d}"`); });
        os.forEach((o) => { if (!orgIdSet.has(o)) problems.push(`${where}: <MiniSpectrum> unknown organism "${o}"`); });
      }
      if (name === 'Mechanism') {
        const t = attr(tag, 'target');
        if (!t || !(MECHANISMS as readonly string[]).includes(t)) problems.push(`${where}: <Mechanism> unknown target "${t}"`);
      }
      if (name === 'Sorter') {
        const b = attr(tag, 'bins'); const it = attr(tag, 'items');
        if (!b || !it) { problems.push(`${where}: <Sorter> needs bins and items`); continue; }
        const parsed = parseSorter(b, it);
        if (parsed.bins.length < 2) problems.push(`${where}: <Sorter> needs at least 2 bins`);
        parsed.items.forEach((x) => { if (!x.label || !Number.isInteger(x.bin) || x.bin < 0 || x.bin >= parsed.bins.length) problems.push(`${where}: <Sorter> item "${x.label}" has a bad bin number`); });
      }
      if (name === 'BedsideChecklist') {
        const c = attr(tag, 'current');
        if (c && !(Number(c) >= 1 && Number(c) <= 8)) problems.push(`${where}: <BedsideChecklist> current must be 1–8`);
      }
      if (name === 'WriteOrder') {
        const oid = attr(tag, 'id');
        if (!oid || !orders.some((o) => o.id === oid)) problems.push(`${where}: <WriteOrder> unknown order "${oid}" (data/orders)`);
      }
      if (name === 'Commit') {
        const opts = (attr(tag, 'options') ?? '').split('|').map((x) => x.trim()).filter(Boolean);
        const a = Number(attr(tag, 'answer'));
        if (opts.length < 2 || !Number.isInteger(a) || a < 1 || a > opts.length) problems.push(`${where}: <Commit> needs 2+ options and an answer number within them`);
      }
      if (name === 'SourceLine') {
        const ids = list(attr(tag, 'ids'));
        if (!ids.length) problems.push(`${where}: <SourceLine> needs ids`);
        ids.forEach((id) => { if (!sourceIdSet.has(id)) problems.push(`${where}: <SourceLine> unknown source "${id}"`); });
      }
    }
  }
  for (const m of modules) {
    dupes(`module ${m.id} lessons`, m.lessons.map((l) => l.slug));
    for (const l of m.lessons) {
      const where = `module ${m.id}, lesson ${l.slug}`;
      if (l.quiz && !quizIds.has(l.quiz)) problems.push(`${where}: unknown quiz "${l.quiz}"`);
      l.competencies.forEach((code) => { if (!compCodes.has(code)) problems.push(`${where}: competency "${code}" is not in content/competencies.json`); });
      const file = C.lessonFilePath(m.id, l.slug);
      if (l.status === 'written' && !fs.existsSync(file)) problems.push(`${where}: marked written but ${path.relative(C.ROOT, file)} is missing`);
      if (fs.existsSync(file)) {
        const mdx = fs.readFileSync(file, 'utf8');
        checkLessonEmbeds(where, mdx);
        if (l.status === 'written') {
          if (!/<(WriteOrder|Commit|Sorter|MiniSpectrum|Mechanism|GramSteps|RevealGrid|RevealCard|BedsideChecklist)\b/.test(mdx)) problems.push(`${where}: needs at least one interactive element`);
          if (!/<WardNote\b/.test(mdx)) problems.push(`${where}: needs an Author's note from the ward`);
          if (!l.quiz) problems.push(`${where}: written lessons need a quiz`);
        }
      }
    }
  }
  for (const p of paths) p.modules.forEach((id) => { if (!moduleIds.has(id)) problems.push(`path ${p.id}: unknown module "${id}"`); });
  const checkQ = (where: string, q: { options: { id: string }[]; answer: string; why_not: Record<string, string>; drugs: string[]; organisms: string[]; source: string }) => {
    const optIds = q.options.map((o) => o.id);
    if (!optIds.includes(q.answer)) problems.push(`${where}: the answer "${q.answer}" is not one of the options`);
    for (const o of optIds) if (o !== q.answer && !q.why_not[o]) problems.push(`${where}: no "why not" explanation for option ${o}`);
    q.drugs.forEach((d) => drug(where, d)); q.organisms.forEach((o) => org(where, o)); src(where, q.source);
  };
  for (const qz of quizzes) {
    if (!moduleIds.has(qz.module)) problems.push(`quiz ${qz.id}: unknown module "${qz.module}"`);
    qz.questions.forEach((q) => checkQ(`quiz ${qz.id}, question ${q.id}`, q));
  }
  challenges.forEach((c) => checkQ(`challenge ${c.id}`, c.question));
  for (const f of cards) { f.drugs.forEach((d) => drug(`flashcard ${f.id}`, d)); f.organisms.forEach((o) => org(`flashcard ${f.id}`, o)); src(`flashcard ${f.id}`, f.source); }
  for (const cs of cases) {
    cs.sources.forEach((s) => src(`case ${cs.id}`, s));
    for (const st of cs.steps) {
      if (st.choices.filter((c) => c.ideal).length !== 1) problems.push(`case ${cs.id}, day ${st.day}: exactly one choice must be marked ideal`);
      st.choices.forEach((c) => c.drugs.forEach((d) => drug(`case ${cs.id}, day ${st.day}`, d)));
    }
  }
  dupes('case', cases.map((c) => c.id));
  dupes('syndrome', syndromes.map((s) => s.id));
  for (const sy of syndromes) {
    sy.organisms.forEach((o) => org(`syndrome ${sy.id}`, o.id));
    sy.example.forEach((d) => drug(`syndrome ${sy.id}, example`, d));
    src(`syndrome ${sy.id}`, sy.source);
    dupes(`syndrome ${sy.id} organism`, sy.organisms.map((o) => o.id));
  }
  for (const a of acts) { a.examples.forEach((d) => drug(`mechanism theatre ${a.id}`, d)); src(`mechanism theatre ${a.id}`, a.source); }
  // Ward mode: every dose and level must resolve, so the bedside page never breaks.
  const doseIds = new Set(wardDoses.map((d) => d.id));
  dupes('ward dose', wardDoses.map((d) => d.id));
  for (const d of wardDoses) { if (d.drug) drug(`ward dose ${d.id}`, d.drug); src(`ward dose ${d.id}`, d.source); }
  for (const pw of wardPaths) {
    const where = `ward pathway ${pw.id}`;
    pw.sources.forEach((s) => src(where, s));
    const [mod, slug] = pw.lesson.split('/');
    if (!modules.find((m) => m.id === mod)?.lessons.some((l) => l.slug === slug)) problems.push(`${where}: unknown lesson "${pw.lesson}"`);
    for (const lv of pw.levels) if (!pw.plans[lv.id]) problems.push(`${where}: no plan for level "${lv.id}"`);
    for (const [lv, plan] of Object.entries(pw.plans)) {
      const items = [...plan.variants.flatMap((v) => v.regimen), ...plan.addons.flatMap((a) => a.regimen)];
      items.forEach((it) => [it.dose, it.or].filter(Boolean).forEach((k) => { if (!doseIds.has(k!)) problems.push(`${where}/${lv}: unknown ward dose "${k}"`); }));
      plan.variants.forEach((v, i) => { if (!v.regimen.length && !v.stop && !v.discuss) problems.push(`${where}/${lv}: option ${i + 1} has no drug, stop or discuss`); });
      const last = plan.variants[plan.variants.length - 1];
      if (Object.keys(last.when).length) problems.push(`${where}/${lv}: the last option must be the default (empty "when")`);
    }
  }
  for (const o of orders) {
    o.sources.forEach((s) => src(`order ${o.id}`, s));
    o.fields.forEach((f) => { if (f.options.filter((x) => x.ok).length !== 1) problems.push(`order ${o.id}, ${f.key}: exactly one option must be ok`); });
  }
  if (tools.length === 0) problems.push('content/tools.json: no tools listed');

  return {
    problems,
    summary: {
      drugs: drugs.length, organisms: orgs.length, coverageCells: coverage.length,
      unreviewedCells: coverage.filter((c) => !c.reviewed).length,
      modules: modules.filter((m) => m.visibility === 'live').length,
      lessonsWritten: modules.flatMap((m) => m.lessons).filter((l) => l.status === 'written').length,
      quizzes: quizzes.length, tbEntries: tb.length, cases: cases.length, syndromes: syndromes.length, challenges: challenges.length, flashcards: cards.length,
    },
  };
}
