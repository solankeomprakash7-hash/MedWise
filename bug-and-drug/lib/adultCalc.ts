/* Adult dose arithmetic for the drug pages: creatinine clearance, the cited kidney range it falls in,
   and mg/kg doses for a weight. It only repeats or multiplies the drug page's own cited text. */
import { doseNotes } from './paedCalc';

export type Band = { min: number; max: number; text: string; share?: number; for?: string };

/** Cockcroft–Gault, mL/min, rounded. Creatinine in mg/dL. In obesity (BMI 30 or more, height known) it uses adjusted body weight. */
export function crcl(p: { age: number; kg: number; creatinine: number; female: boolean; cm?: number }) {
  let kg = p.kg, adjusted = false;
  if (p.cm && p.kg / (p.cm / 100) ** 2 >= 30) {
    const ideal = (p.female ? 45.5 : 50) + 0.91 * (p.cm - 152.4);
    if (ideal > 0 && ideal < p.kg) { kg = ideal + 0.4 * (p.kg - ideal); adjusted = true; }
  }
  return { value: Math.round(((140 - p.age) * kg * (p.female ? 0.85 : 1)) / (72 * p.creatinine)), adjusted };
}

export type BandHit = { for?: string; band?: Band; state: 'band' | 'above' | 'unlisted' };
/** For each route or use that has its own ranges: the range this clearance is in, above them all, or not listed. */
export function pickBands(bands: Band[], cl: number): BandHit[] {
  return [...new Set(bands.map((b) => b.for))].map((f) => {
    const own = bands.filter((b) => b.for === f);
    const band = own.find((b) => cl >= b.min && cl <= b.max);
    return { for: f, band, state: band ? 'band' : cl > Math.max(...own.map((b) => b.max)) ? 'above' : 'unlisted' };
  });
}

/** What each mg/kg in an adult dose comes to. Skipped: weight-band doses, and a mg/kg given in brackets after a fixed dose. */
export function weightLines(dose: string, kg: number): { phrase: string; label: string }[] {
  if (/\bif (under )?\d+ kg/.test(dose)) return [];
  // "no more than 4 g a day" on a dose given every 6 h: hold each dose to its share of that.
  const most = dose.match(/no more than (\d+) g a day/), every = dose.match(/every (\d+) h/);
  return doseNotes(dose, kg).filter((n) => {
    const before = dose.slice(0, n.start);
    // "…with gentamicin 5 mg/kg" is the partner drug's dose, not this one's.
    return before.lastIndexOf('(') <= before.lastIndexOf(')') && !/\bwith [a-z-]+ $/.test(before);
  }).map((n) => {
    const mgkg = Number(dose.slice(n.start, n.end).match(/^[\d.]+(?= mg\/kg$)/)?.[0]);
    const cap = most && every && mgkg ? (Number(most[1]) * 1000 * Number(every[1])) / 24 : Infinity;
    return { phrase: dose.slice(n.start, n.end), label: mgkg * kg > cap ? `= ${cap.toLocaleString('en-IN')} mg per dose (max)` : n.label };
  });
}

const amount = (mg: number) => (mg >= 1000 ? `${+(mg / 1000).toFixed(2)} g` : `${Math.round(mg)} mg`);
/** "half the dose" in figures: the usual fixed amounts and their share. Doses with a loading step are left to the wording. */
export function shareOf(doses: string[], share: number): string[] {
  const out = new Set<string>();
  for (const t of doses) {
    if (/loading|first dose|day 1|single dose|then/i.test(t)) continue;
    const m = t.match(/^(\d+(?:\.\d+)?)(?:–(\d+(?:\.\d+)?))? (g|mg)\b(?!\/)/);
    if (!m) continue;
    const k = m[3] === 'g' ? 1000 : 1;
    for (const x of [m[1], m[2]]) if (x) out.add(`${amount(+x * k)} → ${amount(+x * k * share)}`);
  }
  return [...out];
}
