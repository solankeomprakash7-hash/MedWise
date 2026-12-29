/* The shape of every content and data file. scripts/validate-content.ts checks all files against these
   before each build, so a typo in a JSON file stops the build instead of reaching the live site. */
import { z } from 'zod';

export const RATINGS = ['preferred', 'active', 'urinary_only', 'combination_only', 'variable', 'not_active'] as const;
export type Rating = (typeof RATINGS)[number];

export const LEVELS = ['Foundation', 'Core', 'Advanced'] as const;
export type Level = (typeof LEVELS)[number];

export const AWARE = ['Access', 'Watch', 'Reserve', 'Not classified'] as const;

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'ids are lower-case words joined by hyphens');

/* ---------- Sources ---------- */
export const SourceSchema = z.object({
  id,
  short: z.string(),
  full: z.string(),
  url: z.string().url().optional(),
  note: z.string().optional(),
});

/* ---------- Drugs and organisms ---------- */
export const DrugClassSchema = z.object({
  id,
  name: z.string(),
  order: z.number(),
  /** Antifungals and antituberculous drugs come in phase 2 of the content. */
  domain: z.enum(['antibacterial', 'antifungal', 'antituberculous', 'antiviral']),
});

export const MECHANISMS = ['cell_wall', 'cell_membrane', 'ribosome_30s', 'ribosome_50s', 'dna', 'rna', 'folate', 'other'] as const;

export const DrugSchema = z.object({
  last_reviewed: z.string().nullable().optional(),
  id,
  name: z.string(),
  aka: z.string().optional(),
  class: id,
  aware: z.enum(AWARE),
  /** Set when the AWaRe group still needs confirming */
  aware_note: z.string().optional(),
  routes: z.array(z.enum(['IV', 'IM', 'Oral', 'Inhaled', 'Topical'])).min(1),
  mechanism: z.enum(MECHANISMS),
  /** Mechanism in words, for drugs whose target is not drawn on the bacterial cell diagram (antivirals, antifungals) */
  mechanism_note: z.string().optional(),
  summary: z.string(),
  /** Usual adult doses with normal kidney function */
  doses: z.array(z.object({ setting: z.string(), dose: z.string() })).default([]),
  dose_source: id.optional(),
  /** Month the kidney ranges were compared with the US FDA label (labels read through openFDA). */
  label_checked: z.string().optional(),
  renal_adjustment: z.string().optional(),
  hepatic_adjustment: z.string().optional(),
  /** Pregnancy and breastfeeding, in words (no letter categories) */
  pregnancy: z.string().optional(),
  /** How to give it: infusion time, food, oral bioavailability, IV-to-oral switch */
  administration: z.array(z.string()).default([]),
  /** Side effects, commonest and most serious first */
  toxicities: z.array(z.string()).default([]),
  /** What to check or watch for while the patient is on it */
  monitoring: z.array(z.string()).default([]),
  /** Major interactions only */
  interactions: z.array(z.string()).default([]),
  quirks: z.array(z.string()).default([]),
  india_notes: z.array(z.string()).default([]),
  /** Examples of brands sold in India, alphabetical. Examples only, never a recommendation. */
  brands: z.array(z.string()).default([]),
  /** e.g. "Not marketed in India at the time of writing" */
  brands_note: z.string().optional(),
  /** Pairings: synergy (kills better together), partner (covers each other's gaps), avoid (antagonism or added harm) */
  combos: z.array(z.object({
    kind: z.enum(['synergy', 'partner', 'avoid']),
    with: z.string(),
    drug: id.optional(),
    note: z.string(),
  })).default([]),
  sources: z.array(id).min(1),
  reviewed: z.boolean(),
});

/** Teaching pearls for the Redundancy Detector: classic pairs and what the second drug adds. */
export const PearlSchema = z.object({
  id,
  drugs: z.array(id).min(2).max(3),
  verdict: z.enum(['redundant', 'complementary', 'synergy', 'depends']),
  title: z.string(),
  note: z.string(),
  source: id,
  reviewed: z.boolean(),
});
export type Pearl = z.infer<typeof PearlSchema>;

export const OrganismGroupSchema = z.object({
  id,
  name: z.string(),
  order: z.number(),
  domain: z.enum(['bacteria', 'fungi']),
});

export const OrganismSchema = z.object({
  last_reviewed: z.string().nullable().optional(),
  id,
  name: z.string(),
  short: z.string(),
  /** Set when the row is a resistance phenotype of another organism, such as MRSA or ESBL E. coli. */
  phenotype_of: id.optional(),
  group: id,
  gram: z.enum(['positive', 'negative', 'not applicable']),
  shape: z.string(),
  oxygen: z.string(),
  habitat: z.array(z.string()).default([]),
  infections: z.array(z.string()).default([]),
  intrinsic_resistance: z.array(z.string()).default([]),
  india_resistance: z.string().optional(),
  drugs_of_choice: z.array(z.string()).default([]),
  sources: z.array(id).min(1),
  reviewed: z.boolean(),
});

/* ---------- Coverage: one entry per drug × organism ---------- */
export const CoverageSchema = z.object({
  drug: id,
  organism: id,
  rating: z.enum(RATINGS),
  reason: z.string().min(5),
  india_note: z.string().optional(),
  source: id,
  reviewed: z.boolean(),
  review_note: z.string().optional(),
  /** Who approved or corrected the cell (from the review sheet) */
  reviewed_by: z.string().optional(),
});
export type Coverage = z.infer<typeof CoverageSchema>;

/* ---------- Learn ---------- */
export const CompetencySchema = z.object({
  code: z.string(),
  subject: z.enum(['Pharmacology', 'Microbiology', 'General Medicine', 'Paediatrics', 'Surgery']),
  text: z.string(),
  /** false until the code and its wording are checked against the current NMC CBME document */
  verified: z.boolean(),
});

export const LessonRefSchema = z.object({
  slug: id,
  title: z.string(),
  subtitle: z.string(),
  minutes: z.number().int().positive(),
  /** Has the lesson file been written yet? */
  status: z.enum(['written', 'planned']),
  quiz: id.optional(),
  competencies: z.array(z.string()).default([]),
});

export const ModuleSchema = z.object({
  id,
  number: z.number().int(),
  title: z.string(),
  summary: z.string(),
  promise: z.string(),
  intro: z.string(),
  level: z.enum(LEVELS),
  icon: z.string(),
  /** 'later' modules (antifungals, TB) exist in the data model but are hidden from the catalogue. */
  visibility: z.enum(['live', 'later']),
  objectives: z.array(z.string()).min(1),
  lessons: z.array(LessonRefSchema).min(1),
});
export type Module = z.infer<typeof ModuleSchema>;
export type LessonRef = z.infer<typeof LessonRefSchema>;

export const PathSchema = z.object({
  id,
  title: z.string(),
  audience: z.string(),
  summary: z.string(),
  modules: z.array(id).min(1),
  /** NEET PG / NExT rapid revision uses quizzes and flashcards only */
  mode: z.enum(['full', 'revision']),
});

export const LessonFrontmatterSchema = z.object({
  title: z.string(),
  hook: z.string(),
  minutes: z.number(),
  competencies: z.array(z.string()).default([]),
  takeaways: z.array(z.string()).min(3).max(5),
});

/* ---------- Practice ---------- */
export const QuestionSchema = z.object({
  id,
  stem: z.string(),
  options: z.array(z.object({ id: z.string(), text: z.string() })).min(3).max(6),
  answer: z.string(),
  explanation: z.string(),
  /** Why each wrong option is wrong, keyed by option id */
  why_not: z.record(z.string(), z.string()),
  level: z.enum(LEVELS),
  drugs: z.array(id).default([]),
  organisms: z.array(id).default([]),
  source: id,
  reviewed: z.boolean(),
});

export const QuizSchema = z.object({
  id,
  module: id,
  lesson: id.optional(),
  questions: z.array(QuestionSchema).min(1),
});

export const ChallengeSchema = z.object({
  id,
  question: QuestionSchema.omit({ id: true }),
});

export const FlashcardSchema = z.object({
  id,
  deck: z.enum(['spectrum', 'toxicity', 'dose', 'mechanism', 'resistance']),
  front: z.string(),
  back: z.string(),
  drugs: z.array(id).default([]),
  organisms: z.array(id).default([]),
  source: id,
  reviewed: z.boolean(),
});

const CaseChoiceSchema = z.object({
  id: z.string(),
  label: z.string(),
  drugs: z.array(id).default([]),
  feedback: z.string(),
  /** Scores 0–100 for the five meters: higher Outcome is better; for the rest lower is better. */
  scores: z.object({
    outcome: z.number().min(0).max(100),
    spectrum: z.number().min(0).max(100),
    collateral: z.number().min(0).max(100),
    cost: z.number().min(0).max(100),
    toxicity: z.number().min(0).max(100),
  }),
  ideal: z.boolean(),
});

export const CaseSchema = z.object({
  id,
  title: z.string(),
  syndrome: z.string(),
  free: z.boolean(),
  patient: z.string(),
  steps: z.array(z.object({
    day: z.number().int().min(0).max(14),
    title: z.string(),
    situation: z.string(),
    question: z.string(),
    choices: z.array(CaseChoiceSchema).min(2),
  })).min(1),
  debrief: z.string(),
  sources: z.array(id).min(1),
  reviewed: z.boolean(),
});

export type Case = z.infer<typeof CaseSchema>;

export const MechanismActSchema = z.object({
  id,
  name: z.string(),
  target: z.enum(['cell_wall', 'cell_membrane', 'ribosome_30s', 'ribosome_50s', 'dna', 'rna', 'folate', 'other']),
  examples: z.array(id),
  attack: z.string(),
  counters: z.array(z.object({ kind: z.enum(['enzyme', 'target', 'porin', 'efflux', 'bypass', 'wall']), name: z.string(), how: z.string(), seen_in: z.string() })).min(1),
  source: id,
  lesson: z.string(),
});
export type MechanismAct = z.infer<typeof MechanismActSchema>;

export const SyndromeSchema = z.object({
  id,
  name: z.string(),
  setting: z.string(),
  /** true when drugs that work only in urine count as cover */
  urinary: z.boolean(),
  organisms: z.array(z.object({ id, need: z.enum(['must', 'consider']) })).min(1),
  example: z.array(id).min(1),
  note: z.string(),
  source: id,
  reviewed: z.boolean(),
});
export type Syndrome = z.infer<typeof SyndromeSchema>;

export const ToolSchema = z.object({
  id,
  name: z.string(),
  section: z.enum(['Learn', 'Practice', 'Reference']),
  summary: z.string(),
  phase: z.number().int(),
});

/* ---------- Site settings (prices live here) ---------- */
export const SettingsSchema = z.object({
  brand: z.object({ product: z.string(), tagline: z.string() }),
  freeLessonsPerModule: z.number().int().min(0),
  offer: z.object({
    name: z.string(),
    currency: z.literal('INR'),
    introPrice: z.number().int().positive(),
    introLimit: z.number().int().positive(),
    introBilling: z.string(),
    regularPrice: z.number().int().positive(),
    regularBilling: z.string(),
    bannerText: z.string(),
    /** Shorter version shown on phones */
    bannerTextShort: z.string(),
  }),
  footerDisclaimer: z.string(),
  /** While building, unreviewed cells show their draft rating (marked as draft). Must be false at launch. */
  showDraftRatings: z.boolean(),
  showPricing: z.boolean().default(true),
  _showPricing_note: z.string().optional(),
  _showDraftRatings_note: z.string().optional(),
  /** While building, premium lessons open for checking. Must be false at launch. */
  /** A Google Form (or similar) people are sent to when the site cannot save sign-ups itself, e.g. on the static preview. */
  waitlistFormUrl: z.union([z.string().url(), z.literal('')]).default(''),
  _waitlistFormUrl_note: z.string().optional(),
  previewAllLessons: z.boolean().default(false),
  _previewAllLessons_note: z.string().optional(),
});
export type Settings = z.infer<typeof SettingsSchema>;

export type Drug = z.infer<typeof DrugSchema>;
export type Organism = z.infer<typeof OrganismSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type Flashcard = z.infer<typeof FlashcardSchema>;

