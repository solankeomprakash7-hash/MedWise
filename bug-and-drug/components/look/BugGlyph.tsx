/* A small drawing of a bacterium by its shape, coloured by its Gram stain (violet = positive, pink = negative,
   slate = no Gram colour: wall-less, intracellular or spirochaete). Used by the coverage sweep and organism lists. */
export type GlyphKind = 'cluster' | 'chain' | 'pair' | 'rod' | 'coccobacillus' | 'curved' | 'spiral' | 'intracellular' | 'wallless' | 'branching';

export function glyphKind(shape: string): GlyphKind {
  const s = shape.toLowerCase();
  if (s.includes('no cell wall')) return 'wallless';
  if (s.includes('intracellular')) return 'intracellular';
  if (s.includes('spirochaete') || s.includes('spiral')) return 'spiral';
  if (s.includes('curved') || s.includes('s-shaped')) return 'curved';
  if (s.includes('branching')) return 'branching';
  if (s.includes('cluster')) return 'cluster';
  if (s.includes('chain')) return 'chain';
  if (s.includes('diplococc') || s.includes('pair')) return 'pair';
  if (s.includes('coccobacill')) return 'coccobacillus';
  if (s.includes('cocci') || s === 'cocci') return 'cluster';
  return 'rod';
}

export const GRAM_TONE = { positive: '#b48cf0', negative: '#f08bb4', other: '#9fb3c8' } as const;
export type GramTone = keyof typeof GRAM_TONE;
export const gramTone = (gram: string): GramTone => (gram === 'positive' ? 'positive' : gram === 'negative' ? 'negative' : 'other');

export function BugGlyph({ kind, tone, size = 40, className }: { kind: GlyphKind; tone: GramTone; size?: number; className?: string }) {
  const c = GRAM_TONE[tone];
  const dot = (cx: number, cy: number, r = 6) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={c} />;
  const rod = (x: number, y: number, rot = 0, w = 22, h = 9) => <rect key={`${x}-${y}-${rot}`} x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={c} transform={`rotate(${rot} ${x} ${y})`} />;
  let body: React.ReactNode;
  switch (kind) {
    case 'cluster': body = [dot(17, 18), dot(29, 16), dot(23, 27), dot(35, 26), dot(14, 30), dot(27, 38, 5.5)]; break;
    case 'chain': body = [dot(8, 30, 5), dot(17, 26, 5), dot(26, 22, 5), dot(35, 19, 5), dot(43, 17, 4.5)]; break;
    case 'pair': body = [<ellipse key="a" cx="19" cy="24" rx="7" ry="8.5" fill={c} />, <ellipse key="b" cx="31" cy="24" rx="7" ry="8.5" fill={c} />]; break;
    case 'coccobacillus': body = [rod(16, 18, 20, 14, 9), rod(32, 22, -15, 14, 9), rod(22, 34, 5, 14, 9)]; break;
    case 'curved': body = [<path key="c" d="M10 30c6-14 18-16 30-6" stroke={c} strokeWidth="8" strokeLinecap="round" fill="none" />]; break;
    case 'spiral': body = [<path key="s" d="M4 26c4-8 8-8 12 0s8 8 12 0 8-8 12 0 6 6 8 2" stroke={c} strokeWidth="4" strokeLinecap="round" fill="none" />]; break;
    case 'branching': body = [<path key="b" d="M8 36L24 24L40 12M24 24L38 34M16 30L14 16" stroke={c} strokeWidth="5" strokeLinecap="round" fill="none" />]; break;
    case 'wallless': body = [<path key="w" d="M12 26c0-9 8-13 14-11s12 1 13 9-6 14-13 13-14-2-14-11z" fill="none" stroke={c} strokeWidth="3" strokeDasharray="4 3" />, dot(24, 24, 3), dot(30, 28, 2.5)]; break;
    case 'intracellular': body = [<circle key="h" cx="24" cy="24" r="17" fill="none" stroke={c} strokeWidth="2.5" opacity="0.6" />, dot(18, 20, 3.5), dot(27, 17, 3.5), dot(30, 27, 3.5), dot(20, 30, 3.5), dot(25, 24, 3)]; break;
    default: body = [rod(18, 17, 18), rod(30, 30, -12), rod(14, 33, 70, 18, 8)];
  }
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className={className}>
      {body}
    </svg>
  );
}
