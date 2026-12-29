/* The data behind the smart search, packed small. Names, coverage verdicts with their reasons, drugs of choice and infection names only. */
import { loadAllDrugs, loadAmrtg, loadOrganisms, loadSettings } from './content';
import { shownAt, RATING_CODE } from './compact';
import { getCompactMatrix } from './matrixData';
import type { AnswerData } from './smartAnswer';

export function answerData(): AnswerData {
  const m = getCompactMatrix();
  const { showDraftRatings } = loadSettings();
  const col = new Map(m.drugs.map((d, i) => [d.id, i]));
  const all = loadAllDrugs();
  const byName = new Map(all.map((d) => [d.name, d.id]));
  const org = new Map(loadOrganisms().map((o) => [o.id, o]));
  return {
    drugs: all.map((d) => ({ id: d.id, name: d.name, col: col.get(d.id) ?? -1, words: [d.name, ...(d.aka ?? '').split(/[,;/]/), ...d.brands].map((w) => w.trim()).filter((w) => w.length > 2) })),
    orgs: m.orgs.map((o) => ({ id: o.id, short: o.short, choice: (org.get(o.id)?.drugs_of_choice ?? []).map((name) => ({ name, id: byName.get(name) })) })),
    ratings: [...m.ratings].map((_, i) => { const r = shownAt(m, i, showDraftRatings); return r === 'unreviewed' ? 'X' : RATING_CODE[r]; }).join(''),
    reason: m.reason, reasons: m.reasons,
    syndromes: [...loadAmrtg().reduce((map, e) => {
      const key = `${e.chapter_no}.${e.entry_no}`; const s = map.get(key) ?? { key, name: e.syndrome, text: `${e.syndrome}` };
      s.text += ` ${e.type_of_infection}`; return map.set(key, s);
    }, new Map<string, { key: string; name: string; text: string }>()).values()],
  };
}
