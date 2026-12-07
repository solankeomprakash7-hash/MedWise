/** Typed access to the JSON content in this folder. Components read facts only through here. */
import organismsJson from './organisms.json';
import drugsJson from './drugs.json';
import powersJson from './powers.json';
import adverseJson from './adverse.json';
import districtsJson from './districts.json';
import type { AwareGroup } from '../design/tokens';

export interface Organism {
  id: string; name: string; short: string; tag: string; district: string; gram: string; morphology: string;
  capsule: boolean; flagella: string; armor: boolean; habitat: string; infections: string[]; powers: string[];
  starter: boolean; source: string; reviewed: boolean;
}
export interface Drug {
  id: string; name: string; abbr: string; cls: string; aware: AwareGroup; mechanism: string; theatre: string[];
  routes: string[]; dose: { text: string; population: string; renalAdjust: boolean; source: string; reviewed: boolean };
  adverse: string[]; stewardship: string; coverage: Record<string, string>; notes: Record<string, string>;
  source: string; reviewed: boolean; siteOnly?: string;
  clinical?: { text: string; source: string; reviewed: boolean };
}
export interface Power { id: string; name: string; line: string; theatre: string | null }
export interface Adverse { id: string; label: string; line: string }
export interface District { id: string; name: string; short: string; col: number; row: number; hue: string }

export const organisms = organismsJson.organisms as unknown as Organism[];
export const drugs = drugsJson.drugs as unknown as Drug[];
export const powers = powersJson.powers as Power[];
export const adverse = adverseJson.adverse as Adverse[];
export const districts = districtsJson.districts as District[];

export const orgById = Object.fromEntries(organisms.map((o) => [o.id, o])) as Record<string, Organism>;
export const drugById = Object.fromEntries(drugs.map((d) => [d.id, d])) as Record<string, Drug>;
export const powerById = Object.fromEntries(powers.map((p) => [p.id, p])) as Record<string, Power>;
export const adverseById = Object.fromEntries(adverse.map((a) => [a.id, a])) as Record<string, Adverse>;
export const districtById = Object.fromEntries(districts.map((d) => [d.id, d])) as Record<string, District>;

export type CoverKind = 'covered' | 'variable' | 'resistant' | 'none';
export interface Cover { kind: CoverKind; mechanism?: string; note?: string }

/** The user's own antibiogram (percent susceptible), set by store/antibiogram. Local beats generic. */
let localLookup: ((drugId: string, orgId: string) => number | undefined) | null = null;
export function setLocalLookup(fn: typeof localLookup) { localLookup = fn; }

export function cover(drugId: string, orgId: string): Cover {
  const base = baseCover(drugId, orgId);
  const pct = localLookup?.(drugId, orgId);
  if (pct == null || (base.kind !== 'covered' && base.kind !== 'variable')) return base;
  const note = `Your antibiogram: ${pct}% susceptible.`;
  if (pct >= 80) return { kind: 'covered', note };
  if (pct >= 60) return { kind: 'variable', note };
  return { kind: 'resistant', mechanism: `Local ${pct}% S`, note };
}

/** Coverage from the shared data, before any local antibiogram. */
export function baseCover(drugId: string, orgId: string): Cover {
  const d = drugById[drugId];
  const v = d?.coverage[orgId] ?? 'not_covered';
  const note = d?.notes[orgId]?.replace(' TODO_VERIFY', '');
  if (v === 'covered') return { kind: 'covered', note };
  if (v === 'variable') return { kind: 'variable', note };
  if (v.startsWith('resistant_mechanism:')) return { kind: 'resistant', mechanism: v.slice(20), note };
  return { kind: 'none', note };
}

/** Breadth of spectrum, 0–1: covered counts 1, variable 0.5. A union for regimens. */
export function spectrum(drugIds: string[]): number {
  if (!drugIds.length) return 0;
  let s = 0;
  for (const o of organisms) {
    const kinds = drugIds.map((d) => baseCover(d, o.id).kind);
    s += kinds.includes('covered') ? 1 : kinds.includes('variable') ? 0.5 : 0;
  }
  return s / organisms.length;
}

export const awareLabel: Record<AwareGroup, string> = { access: 'Access', watch: 'Watch', reserve: 'Reserve' };
