/* Ward mode must show only ICMR AMRTG 2025 text from data/amrtg-2025/entries.json: no drug name or dose may be written in its code. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadAllDrugs, loadAmrtg } from '@/lib/content';

const FILES = ['components/ward/WardMode.tsx', 'app/ward/page.tsx'];
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

describe('Ward mode', () => {
  it('has no hardcoded drug name or dose', () => {
    const names = loadAllDrugs().flatMap((d) => [d.name, ...(d.aka ? d.aka.split(/[,;/]/) : [])]).map((n) => n.trim().toLowerCase()).filter((n) => n.length > 4);
    for (const f of FILES) {
      const code = strip(fs.readFileSync(path.join(process.cwd(), f), 'utf8')).toLowerCase();
      for (const n of names) expect(code.includes(n), `${f} mentions "${n}"`).toBe(false);
      expect(code.match(/\b\d+(\.\d+)?\s?(mg|g|mcg|iu|units?|mu)\b(\/kg)?/g) ?? [], `${f} holds a dose`).toEqual([]);
    }
  });
  it('reads every row from the ICMR extract, each with a source link', () => {
    const rows = loadAmrtg();
    expect(rows.length).toBeGreaterThan(100);
    for (const r of rows) expect(r.source_url).toMatch(/^https:\/\/amrtg\.icmr\.org\.in\/section-info\/\d+\/\d+$/);
  });
});
