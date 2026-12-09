/** Typed access to the bedside guide (syndromes.json) and the no-antibiotic cards (noabx.json). */
import syn from '../data/syndromes.json';
import noabx from '../data/noabx.json';

export interface Rx { drug: string | null; name: string; dose: string; days: number; renal?: boolean }
/** Another guideline's view, shown where it differs from ICMR. */
export interface Compare { src: string; line: string; rx?: Rx[] }
export interface Alt { label: string; rx: Rx[] }
export interface Outcome {
  kind: 'none' | 'treat' | 'refer';
  title: string; line: string;
  rx?: Rx[]; alt?: Alt; alt2?: Alt; note?: string; safety?: string; script?: string; link?: string;
  /** The concept behind the choice, in one line. */
  why?: string;
  /** Where in the national guideline this comes from, e.g. "ICMR 2019, Table 4.2, p. 40". */
  cite?: string;
  compare?: Compare;
}
export interface Node { q: string; yes: string; no: string }
export interface Syndrome {
  id: string; name: string; short: string; group: 'community' | 'fever' | 'hospital'; intro: string;
  start: string; nodes: Record<string, Node>; outcomes: Record<string, Outcome>;
  source: string; reviewed: boolean; todo?: string;
}
export interface Card { id: string; title: string; why: string; en: string; hi: string; back: string; source: string; reviewed: boolean }

export const syndromes = (syn as unknown as { syndromes: Syndrome[] }).syndromes;
export const synById = Object.fromEntries(syndromes.map((s) => [s.id, s])) as Record<string, Syndrome>;
export const cards = (noabx as unknown as { cards: Card[] }).cards;
export const cardById = Object.fromEntries(cards.map((c) => [c.id, c])) as Record<string, Card>;

/** "Stop on Mon 15 Dec" for a course that starts today. */
export function stopDate(days: number, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + days - 1);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Cockcroft-Gault creatinine clearance, mL/min. Creatinine in mg/dL. */
export function crcl(age: number, kg: number, creat: number, female: boolean) {
  if (!age || !kg || !creat) return null;
  return ((140 - age) * kg) / (72 * creat) * (female ? 0.85 : 1);
}
