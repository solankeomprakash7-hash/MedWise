/* Works out the dose for a child's weight from guideline text such as "50 mg/kg/dose 8-hourly" or
   "100 mg/kg/day in 2 divided doses (max 4 g/day)". Only per-kg doses are calculated; mg/m², weight bands
   and anything it cannot read are left alone. Educational arithmetic, never a prescription. */

export type DoseNote = { start: number; end: number; label: string };

const NUM = String.raw`(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)`;
const DOSE = new RegExp(String.raw`${NUM}(?:\s*[–-]\s*${NUM})?\s*(mg|µg|mcg|units?|U|IU)\s*\/\s*kg(?:\s*\/\s*(dose|day|d)\b|\s+(?:per|a)\s+(dose|day)\b)?`, 'gi');
const num = (s?: string) => (s ? Number(s.replace(/,/g, '')) : NaN);

/** Doses per day written after a dose: "every 8 h", "q6h", "BD", "in 3 divided doses", "÷ 5 times/day". */
export function perDay(ctx: string): [number, number] | null {
  const t = ctx.toLowerCase().replace(/\b(one|two|three|four|five|six)\b/g, (w) => String(['one', 'two', 'three', 'four', 'five', 'six'].indexOf(w) + 1))
    .replace(/(\d)\s+to\s+(\d)/g, '$1–$2');
  const n: number[] = [];
  for (const h of t.matchAll(/(?:every|q)\s*(\d+)(?:\s*[–-]\s*(\d+))?\s*(?:h\b|hours?|hrs?|hourly)|(\d+)(?:\s*[–-]\s*(\d+))?\s*[- ]?hourly|(\d+)(?:st|nd|rd|th)\s*h(?:ou)?r?ly/g)) {
    const a = num(h[1] ?? h[3] ?? h[5]), b = num(h[2] ?? h[4]) || a; n.push(24 / a, 24 / b);
  }
  for (const d of t.matchAll(/(?:in|÷|divided into)\s*(\d)(?:\s*[–-]\s*(\d))?\s*(?:divided\s*)?(?:doses|times)|(\d)(?:\s*[–-]\s*(\d))?\s*(?:divided\s*)?doses/g)) {
    const a = num(d[1] ?? d[3]), b = num(d[2] ?? d[4]) || a; n.push(a, b);
  }
  for (const [re, k] of [[/\b(once (?:daily|a day)|od|q24h)\b/g, 1], [/\b(bd|bid|twice (?:daily|a day))\b/g, 2], [/\b(tds|tid|thrice|3 times)\b/g, 3], [/\b(qid|4 times)\b/g, 4]] as const)
    if (re.test(t)) n.push(k);
  return n.length ? [Math.min(...n), Math.max(...n)] : null;
}

const fmt = (x: number, unit: string) => {
  const r = x < 10 ? Math.round(x * 10) / 10 : unit === 'U' && x >= 1000 ? Math.round(x / 1000) * 1000 : Math.round(x);
  return `${r.toLocaleString('en-IN')} ${unit}`;
};
const range = (a: number, b: number, unit: string) => (Math.abs(a - b) < 1e-9 ? fmt(a, unit) : `${fmt(a, unit).replace(/ \S+$/, '')}–${fmt(b, unit)}`);

/** Every per-kg dose in `text`, with what it comes to for `kg`, placed right after the dose it belongs to. */
export function doseNotes(text: string, kg: number): DoseNote[] {
  if (!(kg > 0)) return [];
  const out: DoseNote[] = [];
  for (const m of text.matchAll(DOSE)) {
    const lo = num(m[1]), hi = num(m[2]) || lo;
    const unit = /^(units?|U|IU)$/i.test(m[3]) ? 'U' : m[3] === 'mg' ? 'mg' : 'µg';
    const w = m[4] ?? m[5];
    const per = w && !/dose/i.test(w) ? 'day' : 'dose'; // plain "mg/kg" (e.g. "25 mg/kg BD") is per dose
    const end = (m.index ?? 0) + m[0].length;
    const ctx = text.slice(end, end + 70).split(/[;\n]|\. (?=[A-Z])|\bOr\b|\bor\b(?= [A-Z][a-z])/)[0];
    const capM = ctx.match(/max(?:imum)?(?:\s*dose)?[\s:—-]*(\d[\d,.]*)\s*(g|mg|units?|U)\b(?:\s*\/?\s*(?:(?:per|a)\s*)?(day|dose|d)\b)?/i);
    let cap = capM ? num(capM[1]) * (/^g$/i.test(capM[2]) ? 1000 : 1) : NaN;
    const capPerDay = capM ? /^d(ay)?$/i.test(capM[3] ?? '') || (!capM[3] && per === 'day') : false;
    if (capM && /^g$|^mg$/i.test(capM[2]) !== (unit === 'mg')) cap = NaN;
    const clip = (x: number, isDay: boolean) => (!Number.isNaN(cap) && capPerDay === isDay ? Math.min(x, cap) : x);
    const capped = (x: number, isDay: boolean) => !Number.isNaN(cap) && capPerDay === isDay && x > cap;
    if (/^\s*(?:\(|,)?\s*total\b/i.test(ctx)) { out.push({ start: m.index ?? 0, end, label: `= ${range(lo * kg, hi * kg, unit)} in total` }); continue; }
    if (per === 'dose') {
      const a = clip(lo * kg, false), b = clip(hi * kg, false);
      out.push({ start: m.index ?? 0, end, label: `= ${range(a, b, unit)} per dose${capped(hi * kg, false) ? ' (max)' : ''}` });
    } else {
      const a = clip(lo * kg, true), b = clip(hi * kg, true);
      const n = perDay(ctx);
      const each = n ? ` (${range(a / n[1], b / n[0], unit)} per dose)` : '';
      out.push({ start: m.index ?? 0, end, label: `= ${range(a, b, unit)} a day${capped(hi * kg, true) ? ' (max)' : ''}${each}` });
    }
  }
  return out;
}
