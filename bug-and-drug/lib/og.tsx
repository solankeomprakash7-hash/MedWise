/**
 * Link-preview images (Open Graph, 1200×630) in the MedWise style.
 * They are drawn once at build time from the content files, so a WhatsApp or
 * Instagram link to any module, lesson, drug or organism shows a proper card.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { Rating } from './schema';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = 'image/png';

const C = {
  cream: '#f5f0e6',
  paper: '#ede5d5',
  ink: '#1c1a17',
  soft: '#4b463e',
  muted: '#6a6357',
  rule: '#d8cdb8',
  red: '#a8221b',
  gold: '#b98a2e',
};

export const RATING_COLOUR: Record<Rating, string> = {
  preferred: '#0072b2',
  active: '#56b4e9',
  urinary_only: '#cc79a7',
  combination_only: '#009e73',
  variable: '#e69f00',
  not_active: '#e2d8c4',
};

const font = (f: string) => readFileSync(path.join(process.cwd(), 'assets/og-fonts', f));
let fonts: { name: string; data: Buffer; weight: 400 | 500 | 700; style: 'normal' | 'italic' }[] | undefined;
const loadFonts = () =>
  (fonts ??= [
    { name: 'Playfair', data: font('playfair-display-latin-700-normal.woff'), weight: 700, style: 'normal' },
    { name: 'Playfair', data: font('playfair-display-latin-400-italic.woff'), weight: 400, style: 'italic' },
    { name: 'Garamond', data: font('eb-garamond-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Mono', data: font('dm-mono-latin-500-normal.woff'), weight: 500, style: 'normal' },
  ]);

/** Characters outside the bundled Latin fonts (β, ×, →) are swapped for plain text. */
const plain = (s: string) =>
  s.replace(/β-/g, 'beta-').replace(/β/g, 'beta-').replace(/×/g, 'x').replace(/[→⟶]/g, '->').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/₹/g, 'Rs ');

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export type OgCard = {
  kicker: string;
  title: string;
  subtitle?: string;
  /** Small mono labels under the subtitle, e.g. "Core · 9 lessons". */
  meta?: string[];
  /** Optional strip of coloured squares (a drug's spectrum). */
  strip?: Rating[];
  /** Optional short list, e.g. an organism's drugs of choice. */
  list?: string[];
};

export function ogImage(card: OgCard) {
  const title = plain(card.title);
  const titleSize = title.length > 48 ? 56 : title.length > 28 ? 64 : 84;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: C.cream, padding: '56px 72px', fontFamily: 'Garamond', color: C.ink }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <div style={{ fontFamily: 'Playfair', fontWeight: 700, fontSize: 40 }}>MedWise</div>
          <div style={{ fontFamily: 'Mono', fontSize: 20, letterSpacing: 4, color: C.red }}>BUG &amp; DRUG</div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          {[C.red, C.rule, C.rule, C.rule, C.rule].map((c, i) => (
            <div key={i} style={{ width: i === 0 ? 70 : 140, height: 4, background: c }} />
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center' }}>
          <div style={{ fontFamily: 'Mono', fontSize: 22, letterSpacing: 3, color: C.red, textTransform: 'uppercase' }}>{plain(clip(card.kicker, 60))}</div>
          <div style={{ fontFamily: 'Playfair', fontWeight: 700, fontSize: titleSize, lineHeight: 1.08, marginTop: 14, maxWidth: 1050 }}>{clip(title, 90)}</div>
          {card.subtitle && (
            <div style={{ fontFamily: 'Playfair', fontStyle: 'italic', fontSize: 32, color: C.soft, marginTop: 18, maxWidth: 1000, lineHeight: 1.3 }}>
              {clip(plain(card.subtitle), 130)}
            </div>
          )}
          {card.list && card.list.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
              {card.list.slice(0, 4).map((d) => (
                <div key={d} style={{ display: 'flex', fontFamily: 'Mono', fontSize: 22, padding: '8px 16px', background: '#0072b2', color: '#fff' }}>{plain(d)}</div>
              ))}
            </div>
          )}
          {card.strip && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 26, maxWidth: 1056 }}>
              {card.strip.map((r, i) => (
                <div key={i} style={{ width: 25, height: 25, background: RATING_COLOUR[r] }} />
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: `1px solid ${C.rule}`, paddingTop: 18 }}>
          <div style={{ display: 'flex', fontFamily: 'Mono', fontSize: 20, letterSpacing: 2, color: C.muted, textTransform: 'uppercase' }}>
            <div>{(card.meta ?? []).map(plain).join('  ·  ')}</div>
          </div>
          <div style={{ fontFamily: 'Mono', fontSize: 18, letterSpacing: 2, color: C.gold }}>LEARN ANTIBIOTICS PROPERLY</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: loadFonts() },
  );
}
