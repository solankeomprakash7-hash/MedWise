import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import hospital from '../data/hospital.json';
import { drugById } from '../data';

export type Dept = 'casualty' | 'ward' | 'icu';
export type Prev = Record<Dept, Record<string, number>>;
const H = hospital as unknown as {
  baseline: Prev;
  pressure: Record<string, Record<string, number>>;
  settings: { scale: number; spill: number; recovery: number; floor: number; goodScore: number; accessRelief: number; missionsPerWeek: number };
};
export const depts: Dept[] = ['casualty', 'ward', 'icu'];
const clone = (p: Prev): Prev => JSON.parse(JSON.stringify(p));

export interface MissionLog { caseId: string; dept: Dept; score: number; drugs: string[]; at: number }
interface HospitalState {
  prev: Prev;
  snapshot: Prev; // last antibiogram
  missionsSinceReport: number;
  reportDue: boolean;
  week: number;
  log: MissionLog[];
  /** Apply one finished mission: drug-days push resistance up, good stewardship lets it settle. */
  applyMission: (m: { caseId: string; dept: Dept; score: number; drugDays: Record<string, number> }) => void;
  takeReport: () => { before: Prev; after: Prev };
  reset: () => void;
}

export const hospitalMeta = hospital as unknown as { departments: { id: Dept; name: string; line: string }[]; phenotypes: { id: string; name: string; drug: string; org: string }[]; source: string };
/** Hospital-wide mean resistance index. */
export const hospitalIndex = (p: Prev) => depts.reduce((a, d) => a + deptIndex(p, d), 0) / depts.length;

/** Resistance index of a department, 0–1 (mean prevalence relative to the ICU-like ceiling). */
export function deptIndex(p: Prev, d: Dept) {
  const v = Object.values(p[d]);
  return v.reduce((a, b) => a + b, 0) / v.length;
}

export const useHospital = create<HospitalState>()(
  persist(
    (set, get) => ({
      prev: clone(H.baseline),
      snapshot: clone(H.baseline),
      missionsSinceReport: 0,
      reportDue: false,
      week: 1,
      log: [],
      applyMission: ({ caseId, dept, score, drugDays }) => {
        const s = H.settings;
        const prev = clone(get().prev);
        for (const [drug, days] of Object.entries(drugDays)) {
          const pr = H.pressure[drug] ?? {};
          for (const [ph, w] of Object.entries(pr)) {
            for (const d of depts) {
              const share = d === dept ? 1 : s.spill;
              prev[d][ph] = prev[d][ph] + w * days * s.scale * share;
            }
          }
          if (drugById[drug]?.aware === 'access') {
            for (const ph of Object.keys(prev[dept])) prev[dept][ph] -= s.accessRelief * days;
          }
        }
        if (score >= s.goodScore) {
          for (const d of depts) for (const ph of Object.keys(prev[d])) {
            const floor = H.baseline[d][ph] * s.floor;
            if (prev[d][ph] > floor) prev[d][ph] -= (prev[d][ph] - floor) * s.recovery * (d === dept ? 1 : 0.5);
          }
        }
        for (const d of depts) for (const ph of Object.keys(prev[d])) prev[d][ph] = Math.min(0.95, Math.max(0.01, prev[d][ph]));
        const n = get().missionsSinceReport + 1;
        set({
          prev,
          missionsSinceReport: n,
          reportDue: n >= s.missionsPerWeek,
          log: [...get().log, { caseId, dept, score, drugs: Object.keys(drugDays), at: Date.now() }].slice(-60),
        });
      },
      takeReport: () => {
        const before = get().snapshot;
        const after = get().prev;
        set({ snapshot: clone(after), missionsSinceReport: 0, reportDue: false, week: get().week + 1 });
        return { before, after };
      },
      reset: () => set({ prev: clone(H.baseline), snapshot: clone(H.baseline), missionsSinceReport: 0, reportDue: false, week: 1, log: [] }),
    }),
    { name: 'medwise-bd:hospital', version: 1 },
  ),
);
