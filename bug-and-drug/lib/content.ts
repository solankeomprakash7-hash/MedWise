/* Reads the content and data files. Server-side only (it uses the file system). */
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  CaseSchema, ChallengeSchema, CompetencySchema, CoverageSchema, DrugClassSchema, DrugSchema, FlashcardSchema,
  ModuleSchema, OrganismGroupSchema, OrganismSchema, PathSchema, PearlSchema, QuizSchema, SettingsSchema, MechanismActSchema, SourceSchema, SyndromeSchema, ToolSchema,
  type Module, type Settings,
} from './schema';
import type { AmrtgEntry } from './amrtg';
import { OrderSpecSchema } from './order';
import { TbEntrySchema } from './tb';
import { BpRxSchema } from './bpRx';
import { RulesSchema } from './bpCheck';
import { HtnSchema } from './htn';

export const ROOT = process.cwd();
const read = (rel: string) => JSON.parse(fs.readFileSync(path.join(/*turbopackIgnore: true*/ ROOT, rel), 'utf8'));
const readDir = (rel: string) =>
  fs.readdirSync(path.join(/*turbopackIgnore: true*/ ROOT, rel)).filter((f) => f.endsWith('.json')).sort().map((f) => ({ file: `${rel}/${f}`, data: read(`${rel}/${f}`) }));

export const loadSettings = (): Settings => SettingsSchema.parse(read('content/settings.json'));
export const loadSources = () => z.array(SourceSchema).parse(read('data/sources.json'));
export const loadDrugClasses = () => z.array(DrugClassSchema).parse(read('data/drug-classes.json')).sort((a, b) => a.order - b.order);
export const loadOrganismGroups = () => z.array(OrganismGroupSchema).parse(read('data/organism-groups.json')).sort((a, b) => a.order - b.order);
export const loadDrugs = () => z.array(DrugSchema).parse(read('data/drugs.json'));
/** Antivirals, antifungals and eye drops named in ICMR AMRTG: drug pages only, not on the Spectrum Matrix. */
export const loadOtherDrugs = () => z.array(DrugSchema).parse(read('data/other-drugs.json'));
export const loadAllDrugs = () => [...loadDrugs(), ...loadOtherDrugs()];
export const loadOrganisms = () => z.array(OrganismSchema).parse(read('data/organisms.json'));
export const loadPearls = () => z.array(PearlSchema).parse(read('data/redundancy-pearls.json'));
export const loadCoverage = () => z.array(CoverageSchema).parse(read('data/coverage.json'));
export const loadPaths = () => z.array(PathSchema).parse(read('content/paths.json'));
export const loadTools = () => z.array(ToolSchema).parse(read('content/tools.json'));
export const loadCompetencies = () => z.array(CompetencySchema).parse(read('content/competencies.json'));
export const loadChallenges = () => z.array(ChallengeSchema).parse(read('data/challenges.json'));
export const loadFlashcards = () => z.array(FlashcardSchema).parse(read('data/flashcards.json'));
export const loadQuizzes = () => readDir('data/quizzes').map((f) => QuizSchema.parse(f.data));
export const loadSyndromes = () => z.array(SyndromeSchema).parse(read('data/syndromes.json'));
export const loadMechanismActs = () => z.array(MechanismActSchema).parse(read('data/mechanism-theatre.json'));
const AmrtgOpt = z.object({ text: z.string(), drugs: z.array(z.string()) });
export const loadAmrtg = () => z.array(z.object({
  id: z.string(), chapter_no: z.number(), chapter: z.string(), entry_no: z.number(), syndrome: z.string(), type_of_infection: z.string(),
  first_line_raw: z.string(), alternative_raw: z.string(), comments_raw: z.string(), first_line: z.array(AmrtgOpt), alternatives: z.array(AmrtgOpt),
  drugs_mentioned: z.array(z.string()), annexure_url: z.string().nullable(), source_url: z.string().url(), guideline: z.literal('ICMR AMRTG 2025'),
  accessed_on: z.string(), population: z.enum(['adult', 'paediatric']), parse_confidence: z.enum(['high', 'low']),
})).parse(read('data/amrtg-2025/entries.json')) as AmrtgEntry[];
export const loadAmrtgMeta = () => z.object({ accessed_on: z.string(), checked_on: z.string() }).parse(read('data/amrtg-2025/meta.json'));
export const loadOrders = () => readDir('data/orders').map((f) => OrderSpecSchema.parse(f.data));
export const loadTb = () => z.array(TbEntrySchema).parse(read('data/tb.json'));
/** Adult doses copied from the NCDC–ICMR 2025 national guideline, one row per condition (scripts/seed/india-doses.py). */
export const loadIndiaDoses = () => z.array(z.object({ drug: z.string(), dose: z.string(), use: z.string() })).parse(read('data/india-doses.json'));
const ProphRow = z.object({ op: z.string(), bugs: z.string().optional(), drug: z.string(), dose: z.string().optional(), note: z.string().optional() });
const PaedSrc = { source: z.string(), url: z.string().url() };
export const loadPaediatric = () => z.object({
  drugs: z.array(z.object({ drug: z.string(), child: z.string(), neonate: z.string(), max: z.string(), ...PaedSrc,
    calc: z.object({ mgkg: z.tuple([z.number(), z.number()]), every: z.string(), maxDose: z.number().optional() }).optional() })),
  conditions: z.array(z.object({ condition: z.string(), neonate: z.boolean(), regimen: z.string(), duration: z.string(), source: z.string(), url: z.string().url().optional() })),
  /** IAP STG 2022 recommendations, one row per drug, from the owner's review workbook. */
  regimens: z.array(z.object({ chapter: z.string(), condition: z.string(), neonate: z.boolean(), ...PaedSrc,
    rows: z.array(z.object({ setting: z.string(), drug: z.string(), drugIds: z.array(z.string()).default([]), role: z.string(), dose: z.string(), duration: z.string().optional(), notes: z.string().optional() })) })).default([]),
}).parse(read('data/paediatric.json'));

export const loadInteractions = () => z.array(z.object({
  abx: z.array(z.string()).min(1), drug: z.string(), examples: z.array(z.string()), effect: z.string(), action: z.string(),
  severity: z.enum(['major', 'moderate']), source: z.string(), url: z.string().url(),
})).parse(read('data/interactions.json'));

export const loadObstetrics = () => z.object({
  gbs: z.array(z.object({ topic: z.string(), text: z.string(), ...PaedSrc })),
  drugs: z.array(z.object({ drug: z.string(), id: z.string().optional(), pregnancy: z.string(), lactation: z.string(), ...PaedSrc })),
  infections: z.array(z.object({ condition: z.string(), regimen: z.string(), duration: z.string().optional(), note: z.string().optional(), ...PaedSrc })),
}).parse(read('data/obstetrics.json'));

export const loadSurgicalProphylaxis = () => z.object({
  last_reviewed: z.string().nullable().optional(),
  source: z.string(), chapter: z.string(), principles: z.array(z.string()), ortho: z.string(),
  wounds: z.array(z.object({ class: z.string(), criteria: z.string(), risk: z.string() })),
  groups: z.array(z.object({ id: z.string(), name: z.string(), rows: z.array(ProphRow) })),
  specialties: z.array(z.object({ id: z.string(), name: z.string(), rows: z.array(z.object({
    op: z.string(), give: z.boolean(), regimen: z.string(), allergy: z.string(), timing: z.string(), redose: z.string(), duration: z.string(), source: z.string(), url: z.string().url(), note: z.string().optional(),
  })) })),
  specialtyRules: z.array(z.object({ text: z.string(), source: z.string(), url: z.string().url() })),
}).parse(read('data/surgical-prophylaxis.json'));

const GSrc = z.enum(['icmr25', 'icmr19', 'ncdc16', 'ashp', 'cdc', 'who', 'idsa', 'stopit', 'audit', 'eau', 'asge', 'east', 'aao', 'burn']);
export const loadSurgeryGuide = () => z.object({
  sources: z.record(z.string(), z.object({ short: z.string(), url: z.string().url() })),
  woundSteps: z.array(z.object({ class: z.string(), risk: z.string(), example: z.string(), action: z.string(), detail: z.string(), src: GSrc })),
  noAntibiotic: z.array(z.object({ op: z.string(), src: GSrc })),
  doses: z.array(z.object({ drug: z.string(), adult: z.string(), child: z.string(), t12: z.string(), redose: z.string() })),
  doseNotes: z.array(z.string()),
  duration: z.array(z.object({ q: z.string(), a: z.string(), src: GSrc })),
  escalate: z.array(z.object({ when: z.string(), do: z.string(), src: GSrc })),
  deescalate: z.array(z.object({ when: z.string(), do: z.string(), src: GSrc })),
  ssi: z.object({ intro: z.string(), steps: z.array(z.object({ t: z.string(), d: z.string(), src: GSrc.optional() })) }),
  nonAntibiotic: z.array(z.string()),
  indiaCompare: z.object({ intro: z.string(), rows: z.array(z.object({ op: z.string(), y25: z.string(), y19: z.string(), y16: z.string() })) }),
}).parse(read('data/surgery-guide.json'));
export const loadSurgeryWhy = () => z.object({
  groups: z.record(z.string(), z.object({ organisms: z.string(), why: z.string(), src: GSrc })),
  flow: z.array(z.object({ step: z.string(), do: z.string() })),
  stewardship: z.string(),
  traps: z.array(z.object({ trap: z.string(), why: z.string(), src: GSrc })),
  timeout: z.array(z.string()),
}).parse(read('data/surgery-why.json'));
export const loadSurgeryInfections = () => z.object({
  intro: z.string(), gaps: z.string(), rules: z.array(z.string()),
  items: z.array(z.object({ id: z.string(), title: z.string(), ward: z.string(), icmr: z.string(), src: z.string().optional(), days: z.string(), escalate: z.string(), stop: z.string() })),
}).parse(read('data/surgery-infections.json'));
export const AmrsnEntrySchema = z.object({
  orgs: z.array(z.string()), table: z.string(), sample: z.string(), axis: z.enum(['setting', 'region', 'total']),
  n: z.array(z.number()).nullable(), notes: z.array(z.string()),
  rows: z.array(z.object({ drug: z.string(), name: z.string(), s: z.array(z.number().nullable()) })),
});
export type AmrsnEntry = z.infer<typeof AmrsnEntrySchema>;
/** ICMR AMRSN 2025 susceptibility %, by OPD/ward/ICU (or region for S. Typhi). */
export const loadAmrsn = () => z.object({ source: z.string(), entries: z.array(AmrsnEntrySchema) }).parse(read('data/amrsn-2025.json'));
export const loadHtn = () => HtnSchema.parse({ lessons: read('data/hypertension/lessons.json'), drugs: read('data/hypertension/drugs.json'), patients: read('data/hypertension/patients.json'), think: read('data/hypertension/think.json'), ...(read('data/hypertension/cases.json') as object) });
export const loadBpRules = () => RulesSchema.parse(read('data/bp-rx/rules.json'));
export const loadBpRx = () => BpRxSchema.parse(read('data/bp-rx/bp-rx.json'));
export const loadCases = () => readDir('data/cases').map((f) => CaseSchema.parse(f.data));

/** Every module, including the hidden 'later' ones, in catalogue order. */
export const loadAllModules = (): Module[] =>
  readDir('content/modules').map((f) => ModuleSchema.parse(f.data)).sort((a, b) => a.number - b.number);
/** The modules shown in the catalogue. */
export const loadModules = (): Module[] => loadAllModules().filter((m) => m.visibility === 'live');
export const loadModule = (id: string) => loadModules().find((m) => m.id === id);

export const lessonFilePath = (moduleId: string, lessonSlug: string) =>
  path.join(/*turbopackIgnore: true*/ ROOT, 'content/lessons', moduleId, `${lessonSlug}.mdx`);

// Where each drug reaches (Ward mode "Reaches" row and /ward/reaches). Every cell cites one source.
const PenCell = z.object({ level: z.enum(['good', 'limited', 'poor']), note: z.string(), src: z.string() });
export const PenetrationSchema = z.object({
  sites: z.record(z.string(), z.string()),
  sources: z.record(z.string(), z.object({ title: z.string(), url: z.string().url() })),
  drugs: z.record(z.string(), z.record(z.string(), PenCell)),
});
export type Penetration = z.infer<typeof PenetrationSchema>;
export const loadPenetration = () => PenetrationSchema.parse(read('data/penetration.json'));

/** Kidney ranges for the drug-page calculator: each `text` is the drug's own renal_adjustment wording (tests/adult-calc.test.ts). */
export const loadRenalBands = () => z.record(z.string(), z.array(z.object({ min: z.number(), max: z.number(), text: z.string(), share: z.number().optional(), for: z.string().optional() }))).parse(read('data/renal-bands.json'));
