/**
 * MedWise Bug & Drug — design tokens.
 * The single source for colours and type in TypeScript (canvas, SVG, GSAP).
 * src/styles/index.css mirrors these as CSS variables for Tailwind; keep the two in step.
 */
export const color = {
  // Light editorial mode
  cream: '#F7F3EA',
  creamDeep: '#EFE8D8',
  ink: '#141414',
  inkSoft: '#4A4740',
  rule: 'rgba(20,20,20,0.14)',
  // Brand
  red: '#D32F2F',
  gold: '#B8902F',
  // Dark "Lab" mode
  lab: '#0E0F12',
  labRaised: '#16181D',
  labLine: 'rgba(247,243,234,0.10)',
  labText: '#F7F3EA',
  labMuted: 'rgba(247,243,234,0.56)',
} as const;

/** WHO AWaRe. Reserve is kept darker than brand red so the two never read the same. */
export const aware = {
  access: '#2E9E6A',
  watch: '#E0A526',
  reserve: '#8E1B2C',
} as const;
export type AwareGroup = keyof typeof aware;

/** The signature five-segment ruler, pink to deep red. */
export const ruler = ['#F6C7CC', '#EE9AA2', '#E2626D', '#D32F2F', '#9E1C1C'] as const;

export const font = {
  display: "'Playfair Display Variable', 'Playfair Display', Georgia, serif",
  body: "'Inter Variable', Inter, system-ui, sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, monospace",
} as const;

/** 4-pt spacing scale (px) for canvas/SVG layout; Tailwind uses its own matching scale. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 } as const;

export const radius = { sm: 6, md: 12, lg: 20, pill: 999 } as const;
