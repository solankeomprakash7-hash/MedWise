import logoMark from '../assets/logo-mark.png';
/**
 * Share image: a 1080×1350 card drawn on canvas in the MedWise glass style, tagged @medwisee.
 * Uses the Web Share API with a file when the phone supports it, else downloads a PNG.
 */
export interface ShareSpec {
  kicker: string; // e.g. "Casualty Mission"
  title: string; // e.g. "Fever after the harvest"
  score: number; // 0-100
  scoreLabel: string; // e.g. "Stewardship score"
  chips: { label: string; points: number }[];
  line?: string; // one closing line
  streak?: number;
}

const W = 1080, H = 1350;

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function blob(g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, c);
  gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (g.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
const loadImg = (src: string) => new Promise<HTMLImageElement | null>((res) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = () => res(null);
  i.src = src;
});

export async function renderShareCard(s: ShareSpec): Promise<HTMLCanvasElement> {
  await document.fonts?.ready;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  // sky + aurora blobs
  g.fillStyle = '#eef3f6';
  g.fillRect(0, 0, W, H);
  blob(g, 140, 160, 620, 'rgba(24,171,151,0.40)');
  blob(g, 980, 380, 560, 'rgba(63,143,214,0.32)');
  blob(g, 520, 1240, 640, 'rgba(140,116,230,0.22)');
  // glass panel
  g.save();
  g.shadowColor = 'rgba(26,28,73,0.12)';
  g.shadowBlur = 60;
  g.shadowOffsetY = 20;
  rr(g, 70, 170, W - 140, 1010, 64);
  g.fillStyle = 'rgba(255,255,255,0.62)';
  g.fill();
  g.restore();
  rr(g, 70, 170, W - 140, 1010, 64);
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 3;
  g.stroke();

  const ink = '#1a1c49', soft = 'rgba(26,28,73,0.62)';
  const mono = "'Chivo Mono', ui-monospace, monospace";
  const sans = "'Chivo Variable', Chivo, system-ui, sans-serif";
  // header
  const logo = await loadImg(logoMark);
  if (logo) g.drawImage(logo, 80, 64, 64, 70);
  g.fillStyle = ink;
  g.font = `400 46px ${sans}`;
  g.fillText('MedWise', 160, 116);
  g.font = `500 26px ${mono}`;
  g.fillStyle = soft;
  g.textAlign = 'right';
  g.fillText('BUG & DRUG', W - 80, 112);
  g.textAlign = 'left';

  // kicker + title
  g.font = `500 28px ${mono}`;
  g.fillStyle = '#0f7f70';
  g.fillText(s.kicker.toUpperCase(), 140, 270);
  g.font = `400 64px ${sans}`;
  g.fillStyle = ink;
  const tl = wrap(g, s.title, W - 280);
  tl.slice(0, 2).forEach((l, i) => g.fillText(l, 140, 350 + i * 74));

  // score
  const sy = 350 + Math.min(tl.length, 2) * 74 + 190;
  g.font = `300 230px ${mono}`;
  g.fillText(String(s.score), 128, sy);
  const sw = g.measureText(String(s.score)).width;
  g.font = `400 44px ${mono}`;
  g.fillStyle = soft;
  g.fillText('/ 100', 150 + sw, sy);
  g.font = `500 26px ${mono}`;
  g.fillText(s.scoreLabel.toUpperCase(), 140, sy + 52);
  // ruler bar
  const by = sy + 86, bw = W - 280;
  rr(g, 140, by, bw, 16, 8);
  g.fillStyle = 'rgba(26,28,73,0.08)';
  g.fill();
  const lg = g.createLinearGradient(140, 0, 140 + bw, 0);
  lg.addColorStop(0, '#18ab97');
  lg.addColorStop(1, '#3f8fd6');
  rr(g, 140, by, Math.max(16, bw * (s.score / 100)), 16, 8);
  g.fillStyle = lg;
  g.fill();

  // chips
  let x = 140, y = by + 70;
  g.font = `400 30px ${sans}`;
  for (const ch of s.chips.slice(0, 8)) {
    const t = `${ch.label}${ch.points ? ` ${ch.points > 0 ? '+' : ''}${ch.points}` : ''}`;
    const w = g.measureText(t).width + 44;
    if (x + w > W - 140) { x = 140; y += 64; }
    if (y > 1100) break;
    rr(g, x, y - 38, w, 52, 26);
    g.fillStyle = ch.points > 0 ? 'rgba(46,158,106,0.16)' : ch.points < 0 ? 'rgba(217,87,111,0.16)' : 'rgba(26,28,73,0.07)';
    g.fill();
    g.fillStyle = ch.points > 0 ? '#1f7a50' : ch.points < 0 ? '#b03a52' : soft;
    g.fillText(t, x + 22, y - 2);
    x += w + 12;
  }
  if (s.line && y < 1060) {
    g.font = `400 32px ${sans}`;
    g.fillStyle = ink;
    wrap(g, s.line, W - 280).slice(0, 2).forEach((l, i) => g.fillText(l, 140, y + 80 + i * 42));
  }

  // footer
  g.font = `500 30px ${mono}`;
  g.fillStyle = ink;
  g.fillText('@medwisee', 80, 1262);
  g.fillStyle = soft;
  g.font = `400 24px ${mono}`;
  g.textAlign = 'right';
  g.fillText(s.streak ? `STREAK ${s.streak}` : 'NARROWEST DRUG · SHORTEST TIME', W - 80, 1262);
  g.textAlign = 'left';
  g.font = `400 20px ${sans}`;
  g.fillText('Educational use only, not a prescribing tool.', 80, 1306);
  return c;
}

export async function shareCard(s: ShareSpec) {
  const c = await renderShareCard(s);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
  if (!blob) return;
  const file = new File([blob], 'medwise-bug-and-drug.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  try {
    if (nav.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'MedWise Bug & Drug', text: '@medwisee' });
      return;
    }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return; // the player closed the share sheet
  }
  showPreview(c.toDataURL('image/png'), URL.createObjectURL(blob), file.name);
}

/** Where sharing isn't allowed (for example inside an embedded viewer), show the image to press and hold. */
function showPreview(dataUrl: string, blobUrl: string, name: string) {
  const wrap = document.createElement('div');
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-label', 'Your share image');
  wrap.style.cssText = 'position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;background:rgba(11,13,34,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:inherit';
  const img = document.createElement('img');
  img.src = dataUrl;
  img.alt = 'MedWise Bug and Drug result card';
  img.style.cssText = 'max-width:100%;max-height:68vh;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.35)';
  const hint = document.createElement('p');
  hint.textContent = 'Press and hold the image to save or share it.';
  hint.style.cssText = 'margin:0;color:#fff;font-size:15px;text-align:center';
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:10px';
  const btn = (label: string, primary: boolean) => {
    const b = document.createElement(primary ? 'a' : 'button');
    b.textContent = label;
    b.style.cssText = `display:inline-block;padding:12px 20px;border-radius:999px;font-size:15px;border:0;text-decoration:none;cursor:pointer;${primary ? 'background:linear-gradient(120deg,#18ab97,#3f8fd6);color:#fff' : 'background:rgba(255,255,255,.9);color:#1a1c49'}`;
    return b;
  };
  const dl = btn('Download', true) as HTMLAnchorElement;
  dl.href = blobUrl;
  dl.download = name;
  const close = btn('Close', false);
  const done = () => { wrap.remove(); setTimeout(() => URL.revokeObjectURL(blobUrl), 1000); };
  close.addEventListener('click', done);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) done(); });
  let embedded = true;
  try { embedded = window.self !== window.top; } catch { /* cross-origin parent: embedded */ }
  // An embedded viewer blocks downloads, so only offer the button where it works.
  if (embedded) row.append(close); else row.append(dl, close);
  wrap.append(img, hint, row);
  document.body.append(wrap);
}
