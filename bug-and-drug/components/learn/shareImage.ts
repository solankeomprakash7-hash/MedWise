'use client';
/* Draws a 1080 × 1350 MedWise card (Instagram portrait) on a canvas, then shares or downloads it as PNG. */

const C = { cream: '#f5f0e6', ink: '#1c1a17', soft: '#4b463e', muted: '#6a6357', red: '#a8221b', gold: '#b98a2e', rule: '#d8cdb8' };
const DISPLAY = '"Archivo Variable", "Archivo", system-ui, sans-serif';
const SERIF = '"Source Serif 4 Variable", "Source Serif 4", Georgia, serif';
const MONO = '"Martian Mono Variable", "Martian Mono", ui-monospace, monospace';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  let cx = x;
  for (const ch of text) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + spacing; }
}

export type CardContent = { kicker: string; title: string; items: string[]; footer?: string };

export async function drawCard(content: CardContent): Promise<HTMLCanvasElement> {
  await document.fonts?.ready;
  const W = 1080, H = 1350, M = 88;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.red; ctx.fillRect(0, 0, W, 14);

  // Wordmark
  ctx.fillStyle = C.ink; ctx.font = `700 54px ${DISPLAY}`; ctx.textBaseline = 'alphabetic';
  ctx.fillText('MedWise', M, 128);
  const wm = ctx.measureText('MedWise').width;
  ctx.fillStyle = C.red; ctx.font = `500 22px ${MONO}`;
  spaced(ctx, 'BUG & DRUG', M + wm + 18, 124, 4);

  // Five-segment ruler
  const segW = (W - 2 * M - 4 * 12) / 5;
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i === 0 ? C.red : C.ink; ctx.fillRect(M + i * (segW + 12), 168, i === 0 ? segW * 0.55 : segW, i === 0 ? 6 : 2); }

  // Kicker and title
  ctx.fillStyle = C.red; ctx.font = `500 24px ${MONO}`;
  spaced(ctx, content.kicker.toUpperCase(), M, 248, 3);
  ctx.fillStyle = C.ink; ctx.font = `600 66px ${DISPLAY}`;
  let y = 330;
  for (const l of wrap(ctx, content.title, W - 2 * M).slice(0, 3)) { ctx.fillText(l, M, y); y += 78; }
  y += 22;

  // Numbered takeaways, shrinking the font until they fit
  const textW = W - 2 * M - 76;
  const blockH = (s: number) => {
    ctx.font = `400 ${s}px ${SERIF}`;
    return content.items.reduce((h, it) => h + wrap(ctx, it, textW).length * s * 1.25 + 44, 0);
  };
  let size = 42;
  while (size > 26 && y + blockH(size) > H - 160) size -= 2;
  for (const [i, it] of content.items.entries()) {
    ctx.fillStyle = C.rule; ctx.fillRect(M, y, W - 2 * M, 2);
    let base = y + 22 + size;
    ctx.fillStyle = C.red; ctx.font = `500 ${Math.round(size * 0.62)}px ${MONO}`;
    ctx.fillText(String(i + 1).padStart(2, '0'), M, base - 4);
    ctx.fillStyle = C.ink; ctx.font = `400 ${size}px ${SERIF}`;
    for (const l of wrap(ctx, it, textW)) { ctx.fillText(l, M + 76, base); base += size * 1.25; }
    y = base - size * 1.25 + 22 + 14;
  }

  // Footer
  ctx.fillStyle = C.ink; ctx.fillRect(M, H - 130, W - 2 * M, 2);
  ctx.fillStyle = C.muted; ctx.font = `500 20px ${MONO}`;
  spaced(ctx, (content.footer ?? 'MEDWISE · BUG & DRUG').toUpperCase(), M, H - 84, 2.5);
  ctx.font = `italic 400 22px ${SERIF}`;
  ctx.fillText('For education only. Follow your local antibiogram and hospital policy.', M, H - 48);
  return cv;
}

/** Opens the phone's share sheet when it can take an image; otherwise downloads the PNG. */
export async function shareCard(content: CardContent, filename: string) {
  const cv = await drawCard(content);
  const blob: Blob | null = await new Promise((res) => cv.toBlob(res, 'image/png'));
  if (!blob) return 'failed' as const;
  const file = new File([blob], `${filename}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: content.title }); return 'shared' as const; } catch { /* cancelled: fall through to download */ }
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: `${filename}.png` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded' as const;
}
