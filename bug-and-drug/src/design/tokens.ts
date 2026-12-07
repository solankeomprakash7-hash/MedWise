/**
 * MedWise Bug & Drug — design tokens, glass edition (matches the MedWise homepage).
 * src/styles/index.css mirrors these as CSS variables; keep the two in step.
 */
export const brand = {
  navy: '#1a1c49',
  teal: '#18ab97',
  blue: '#3f8fd6',
  gold: '#e2a946',
  rose: '#d9576f',
} as const;

/** Per-theme palette for canvas and SVG code (CSS uses the variables). */
export const palette = {
  light: {
    sky: '#eef3f6', ink: '#1a1c49', inkSoft: '#545a80', teal: '#18ab97', tealInk: '#0b7466', blue: '#3f8fd6',
    gold: '#e2a946', goldInk: '#7a5410', rose: '#d9576f', line: 'rgba(26,28,73,0.12)', ok: '#1d7f55',
    agarA: '#f6efe4', agarB: '#e8dccb',
  },
  dark: {
    sky: '#0b0d22', ink: '#eef0fb', inkSoft: '#a6abcb', teal: '#3fd1bc', tealInk: '#6fe3d1', blue: '#6aa8ea',
    gold: '#f0c06b', goldInk: '#f0c06b', rose: '#f07d92', line: 'rgba(238,240,251,0.12)', ok: '#5cc49a',
    agarA: '#2a2540', agarB: '#15162f',
  },
} as const;
export type Palette = (typeof palette)['light'] | (typeof palette)['dark'];

/** WHO AWaRe. Reserve is kept darker than rose so the two never read the same. */
export const aware = {
  access: '#2E9E6A',
  watch: '#E0A526',
  reserve: '#8E1B2C',
} as const;
export type AwareGroup = keyof typeof aware;
/** Reserve is very dark; on the dark sky it needs a lighter glow to be visible. */
export const awareGlow = { access: '#3fcf8e', watch: '#f2bd45', reserve: '#e0475f' } as const;

/** The signature five-segment ruler, pink to deep red (progress, resistance, loading). */
export const ruler = ['#F6C7CC', '#EE9AA2', '#E2626D', '#D32F2F', '#9E1C1C'] as const;

export const font = {
  body: "'Chivo Variable', Chivo, system-ui, sans-serif",
  mono: "'Chivo Mono', ui-monospace, Menlo, monospace",
} as const;

/** Aurora moods: four light fields per screen, as on the homepage. */
export const moods: Record<string, [number, number, number][]> = {
  map: [[24, 171, 151], [63, 143, 214], [226, 169, 70], [120, 200, 230]],
  cards: [[226, 169, 70], [24, 171, 151], [217, 87, 111], [90, 96, 200]],
  missions: [[217, 87, 111], [90, 96, 200], [24, 171, 151], [226, 169, 70]],
  hospital: [[24, 171, 151], [90, 96, 200], [120, 200, 230], [226, 169, 70]],
  hospitalHot: [[232, 96, 120], [158, 28, 28], [226, 120, 70], [120, 80, 200]],
  theatre: [[90, 96, 200], [63, 143, 214], [24, 171, 151], [180, 120, 220]],
  calm: [[24, 171, 151], [90, 96, 200], [226, 169, 70], [120, 200, 230]],
};
