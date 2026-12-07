import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { setLocalLookup, drugs, organisms } from '../data';

/** The user's hospital antibiogram: percent susceptible per "drug:bug". Stays on this device only. */
interface AbgState {
  name: string;
  pct: Record<string, number>;
  set: (drug: string, org: string, v: number | null) => void;
  setName: (n: string) => void;
  importText: (t: string) => { added: number; skipped: string[] };
  clear: () => void;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const drugKey = new Map<string, string>();
for (const d of drugs) { drugKey.set(norm(d.id), d.id); drugKey.set(norm(d.abbr), d.id); drugKey.set(norm(d.name), d.id); drugKey.set(norm(d.name.split(/[- ]/)[0]), d.id); }
const orgKey = new Map<string, string>();
for (const o of organisms) { orgKey.set(norm(o.id), o.id); orgKey.set(norm(o.short), o.id); orgKey.set(norm(o.name), o.id); }
// common lab names
for (const [k, v] of Object.entries({ ecoli: 'ecoli', escherichiacoli: 'ecoli', klebsiella: 'kpn', klebsiellapneumoniae: 'kpn', pseudomonas: 'pae', pseudomonasaeruginosa: 'pae', acinetobacter: 'acin', acinetobacterbaumannii: 'acin', saureus: 'mssa', staphylococcusaureus: 'mssa', staphaureus: 'mssa', enterococcus: 'efae', enterococcusfaecalis: 'efae', enterobacter: 'entb', proteus: 'prot', salmonellatyphi: 'typh', styphi: 'typh' })) orgKey.set(k, v);
export const findDrug = (s: string) => drugKey.get(norm(s));
export const findOrg = (s: string) => orgKey.get(norm(s));

export const useAntibiogram = create<AbgState>()(
  persist(
    (set, get) => ({
      name: '',
      pct: {},
      set: (drug, org, v) => set((s) => {
        const pct = { ...s.pct };
        if (v == null || Number.isNaN(v)) delete pct[`${drug}:${org}`];
        else pct[`${drug}:${org}`] = Math.max(0, Math.min(100, Math.round(v)));
        return { pct };
      }),
      setName: (name) => set({ name }),
      /** Accepts lines like "E. coli, ceftriaxone, 38" or "Klebsiella; MEM; 61%". */
      importText: (t) => {
        let added = 0;
        const skipped: string[] = [];
        const pct = { ...get().pct };
        for (const line of t.split(/\r?\n/)) {
          const parts = line.split(/[,;\t]/).map((x) => x.trim()).filter(Boolean);
          if (parts.length < 3) { if (line.trim()) skipped.push(line.trim()); continue; }
          const o = findOrg(parts[0]), d = findDrug(parts[1]), n = parseFloat(parts[2]);
          if (!o || !d || Number.isNaN(n)) { skipped.push(line.trim()); continue; }
          pct[`${d}:${o}`] = Math.max(0, Math.min(100, Math.round(n)));
          added++;
        }
        set({ pct });
        return { added, skipped };
      },
      clear: () => set({ pct: {}, name: '' }),
    }),
    { name: 'medwise-bd:antibiogram', version: 1 },
  ),
);

// keep the data layer's lookup in step with the store
const apply = () => { const p = useAntibiogram.getState().pct; setLocalLookup(Object.keys(p).length ? (d, o) => p[`${d}:${o}`] : null); };
apply();
useAntibiogram.subscribe(apply);
