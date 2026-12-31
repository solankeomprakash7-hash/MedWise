/* Cuts a guideline's dose text into pieces for display: name, dose, route, how often, how long. Nothing is
   reworded, reordered or dropped: joined back together, the pieces are the original text (tests/dose-parts.test.ts). */

export type PartKind = 'dose' | 'route' | 'freq' | 'dur';
export type DosePart = { kind: PartKind; s: string };
/** One line of a regimen: an optional joining word ("+", "or", "followed by"), the words, then the dose pieces. */
export type DoseLine = { join: string; words: string; parts: DosePart[] };

const N = String.raw`\d[\d,]*(?:\.\d+)?`;
const R = String.raw`${N}(?:\s*(?:[-–]|to)\s*${N})?`;
const UNIT = String.raw`(?:mg|gm|gms|grams?|g|mcg|µg|μg|ug|million\s*(?:units?|IU|U)|MU|MIU|lakhs?\s*(?:units?|IU|U)?|IU|units?|U|ml|mL)`;
const SRC: [PartKind, string][] = [
  ['dur', String.raw`(?:(?:total\s+)?duration\s*(?:of\s+therapy|of\s+treatment)?\s*[:\-–]?\s*|for\s+|[x×]\s*)?(?:≥\s*|at\s+least\s+|up\s*to\s+)?${R}\s*[- ]?(?:days?|weeks?|wks?|months?)\b`],
  ['dur', String.raw`(?:for|[x×])\s*\d+\s+doses?\b|\bsingle\s+dose\b|\bstat\b`],
  ['dose', String.raw`(?:${R}\s*${UNIT}?\s*\/\s*)?${R}\s*${UNIT}(?![A-Za-z])(?:\s*\/\s*(?:kg|m2|m²))?(?:\s*\/\s*(?:day|dose|d|hr|hour|h|min)\b)?`],
  ['freq', String.raw`\bq\s*\d+(?:\s*[-–]\s*\d+)?\s*(?:hrly|hourly|hours?|hrs?|h|d)\b|\b(?:every|each)\s+${R}\s*(?:hours?|hrs?|h|days?)\b|\b${R}\s*[- ]?\s*(?:hourly|hrly)\b|\b(?:once|twice|thrice|(?:three|four|3|4)\s+times)\s*(?:daily|a\s+day|weekly|a\s+week)?(?![a-z])|\b(?:OD|BD|BID|TDS|TID|QID|QDS|HS|SOS)\b(?:\s+daily\b)?|\bdaily\b`],
  ['route', String.raw`\b(?:IV\s*\/\s*IM|IM\s*\/\s*IV|IV\s*\/\s*PO|PO\s*\/\s*IV|IV|I\.V\.|IM|I\.M\.|PO|P\.O\.|SC|per\s+oral|orally|oral|intravenous(?:ly)?|intramuscular(?:ly)?|intravitreal|intrathecal|intraventricular|nebuli[sz]ed|topical)\b`],
];
const TOKEN = new RegExp(SRC.map(([, s]) => `(${s})`).join('|'), 'gi');
const JOIN = /^[\s,;.]*(\+|\/|&|\bplus\b|\band\/or\b|\band\b|\bor\b|\bfollowed by\b|\bthen\b|\bwith\b)(?=[\s\d(A-Z]|$)/i;

export function doseLines(text: string): DoseLine[] {
  const lines: DoseLine[] = [];
  let at = 0;
  const words = (raw: string) => {
    if (!raw.trim()) return;
    const last = lines.at(-1);
    // closing punctuation stays with the line it ends
    const lead = raw.match(/^[\s,;.:)\]]+/)?.[0] ?? '';
    if (last && lead.trim()) { const p = last.parts.at(-1); if (p) p.s += lead.trimEnd(); else last.words += lead; raw = raw.slice(lead.length); if (!raw.trim()) return; }
    const j = lines.length ? raw.match(JOIN) : null;
    lines.push({ join: j ? j[0].trim() : '', words: (j ? raw.slice(j[0].length) : raw).trim(), parts: [] });
  };
  for (const m of text.matchAll(TOKEN)) {
    // case matters for the short route and frequency codes: "od", "im" inside ordinary words are not codes
    const i = m.slice(1).findIndex((x) => x !== undefined);
    words(text.slice(at, m.index));
    if (!lines.length) lines.push({ join: '', words: '', parts: [] });
    lines.at(-1)!.parts.push({ kind: SRC[i][0], s: m[0].trim() });
    at = m.index + m[0].length;
  }
  words(text.slice(at));
  return lines;
}

/** Plain words for a code, shown under it: "q6h" → "every 6 hours". Empty when the text is already plain. */
export function plain(p: DosePart): string {
  const s = p.s.toLowerCase().replace(/[.,;:)\]]+$/, '').trim();
  if (p.kind === 'route') return /^(iv|i\.v)$/.test(s) ? 'into a vein' : /^(im|i\.m)$/.test(s) ? 'into muscle' : /^(po|p\.o|per oral|oral|orally)$/.test(s) ? 'by mouth' : s === 'sc' ? 'under the skin' : 'route';
  if (p.kind === 'freq') {
    const q = s.match(/^q\s*(\d+(?:\s*[-–]\s*\d+)?)\s*(d)?/);
    if (q) return `every ${q[1].replace(/\s/g, '')} ${q[2] ? 'days' : 'hours'}`;
    return ({ od: 'once a day', bd: 'twice a day', bid: 'twice a day', tds: '3 times a day', tid: '3 times a day', qid: '4 times a day', qds: '4 times a day', hs: 'at bedtime', sos: 'if needed' } as Record<string, string>)[s.replace(/\s+daily$/, '')] ?? 'how often';
  }
  if (p.kind === 'dur') return s === 'stat' ? 'at once' : 'how long';
  return 'dose';
}

/** Guideline comments as short points. Lines broken mid-sentence by the source table are joined again. */
export function notePoints(raw: string): string[] {
  const joined = raw.replace(/\n(?=\s*[•▪*-]\s|(?:If|Add|Duration|Consider|Avoid)\b)/g, '\u0001').replace(/([.:;])[ \t]*\n/g, '$1\u0001').replace(/\s*\n\s*/g, ' ');
  return joined.split('\u0001').flatMap((l) => l.split(/(?<=[a-z0-9)\]]{4}\.)\s+(?=[A-Z])/)).map((x) => x.replace(/^\s*[•▪*-]\s*/, '').trim()).filter(Boolean);
}

const tidy = (s: string) => s.replace(/\s+/g, ' ').trim();

/** The lines, only when every one reads safely as "drug, dose, route, how often, how long". Anything with brackets,
    a second dose, a number without a unit or a stray phrase returns null and is shown as the sentence it is. */
export function doseTiles(full: string, named = true): { lines: DoseLine[]; whole?: string; note?: string } | null {
  // one closing bracket, "(3 g if 120 kg or more)", becomes a note under a single drug
  const b = full.match(/^([^()]*?)\s*(\([^()]*\)\.?)\s*$/);
  const text = b ? b[1] : full, note = b?.[2];
  const lines = doseLines(text);
  if (!lines.length || (note && lines.length > 1) || /[()[\]{}*±]/.test(text)) return null;
  // "A or B + C" can be read two ways, so it stays a sentence
  if (lines.some((l) => /^(or|\/)$/i.test(l.join)) && lines.some((l) => /^(\+|and|plus|&)$/i.test(l.join))) return null;
  for (const [i, l] of lines.entries()) {
    const kinds = l.parts.map((p) => p.kind);
    const nameless = !l.words && (i === 0 ? !named : /^(followed by|then|and)$/i.test(l.join));
    if (!l.words && !nameless) return null;
    if (/\d|[.:;,]|\b(?:or|if|then|per|day)\b/i.test(l.words) || l.words.length > 48 || /\n\s*\S+\s*\n/.test(l.words)) return null;
    if (!kinds.includes('dose') || new Set(kinds).size !== kinds.length) return null;
    if (i > 0 && !l.join) return null;
  }
  // "A + B for 7 days": the guideline writes the length once for the whole regimen, so it is not pinned to drug B
  const isLength = (p: DosePart) => p.kind === 'dur' && /day|week|wk|month/i.test(p.s);
  const last = lines.at(-1)!;
  if (lines.length > 1 && last.parts.at(-1) && isLength(last.parts.at(-1)!) && lines.flatMap((l) => l.parts).filter(isLength).length === 1)
    return { lines: [...lines.slice(0, -1), { ...last, parts: last.parts.slice(0, -1) }], whole: tidy(last.parts.at(-1)!.s) };
  return { lines, note };
}

/** The text cut at its dose pieces, in order and complete, for highlighting inside a sentence. */
export function doseMarks(text: string): { s: string; mark: boolean }[] {
  const out: { s: string; mark: boolean }[] = [];
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    const k = SRC[m.slice(1).findIndex((x) => x !== undefined)][0];
    if (k === 'route') continue;
    if (m.index > at) out.push({ s: text.slice(at, m.index), mark: false });
    out.push({ s: m[0], mark: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ s: text.slice(at), mark: false });
  return out;
}
