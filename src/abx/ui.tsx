import * as React from 'react';
import type { Rating } from './data';
import { SOURCES, type SourceId } from './sources';

/* Shared pieces of MedWise Antibiotics. */

export const LABEL: Record<Rating, string> = { 2: 'Usually active', 1: 'Variable', 0: 'Not active' };

export function Dot({ r, org }: { r: Rating; org?: string }) {
  const label = org ? `${org}: ${LABEL[r]}` : LABEL[r];
  return <span className={`abx-dot abx-dot--${r}`} role="img" aria-label={label} title={label} />;
}

export function Src({ id }: { id: SourceId }) {
  return <a href="#/sources" className="abx-src" title={SOURCES[id].full}>{SOURCES[id].short}</a>;
}

/* Progress, on this device only: scenarios opened, practice answers, and Basics lessons
   (best quiz score per lesson as a fraction 0–1; `regimens` counts regimens built that covered their setting). */
export interface Progress { seen: string[]; cases: Record<string, boolean>; lessons: Record<string, number>; regimens: number }
const KEY = 'medwise-abx-progress';
export const loadProgress = (): Progress => { try { return { seen: [], cases: {}, lessons: {}, regimens: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { seen: [], cases: {}, lessons: {}, regimens: 0 }; } };
export const saveProgress = (p: Progress) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage blocked */ } };

type Ctx = { p: Progress; update: (fn: (p: Progress) => Progress) => void };
export const AbxCtx = React.createContext<Ctx>(null as unknown as Ctx);
export const useAbx = () => React.useContext(AbxCtx);

/* Short names for filters and tabs. */
export const SHORT: Record<string, string> = {
  cap: 'Pneumonia', 'hap-vap': 'HAP/VAP', iai: 'Abdomen', uti: 'UTI', sepsis: 'Sepsis', fever: 'Fever',
  meningitis: 'Meningitis', ssti: 'Skin', fn: 'Neutropenia', ie: 'Endocarditis',
};

/* WHO AWaRe group, colour-coded: Access green, Watch amber, Reserve red. */
export function AwareChip({ a }: { a: 'Access' | 'Watch' | 'Reserve' }) {
  return <span className={`abx-aware abx-aware--${a.toLowerCase()}`} title={`WHO AWaRe: ${a}`}>{a}</span>;
}
