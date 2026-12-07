import { districts, organisms, type District } from '../data';

export interface BugSpot { id: string; x: number; y: number; district: District }
export interface DistrictArea { district: District; cx: number; cy: number; rx: number; ry: number; labelY: number }

const BUG = 40;

/**
 * Where every organism stands on the Coverage Map (px inside the map stage).
 * Districts sit on a 2 × 3 grid; inside each, organisms pack in offset (honeycomb) rows.
 * The launch animation uses the same spots, so its colonies land exactly on the characters.
 */
export function layoutMap(w: number, h: number): { spots: BugSpot[]; areas: DistrictArea[] } {
  const cols = 2, rows = 3;
  const cw = w / cols, ch = h / rows;
  const spots: BugSpot[] = [];
  const areas: DistrictArea[] = [];
  for (const d of districts) {
    const members = organisms.filter((o) => o.district === d.id);
    const n = members.length;
    const lines = n <= 3 ? [n] : n === 4 ? [2, 2] : [Math.ceil(n / 2), Math.floor(n / 2)];
    const dx = Math.min(BUG + 8, (cw - 14) / Math.max(...lines));
    const dy = Math.min(BUG + 14, (ch - 22) / lines.length);
    const cx = d.col * cw + cw / 2;
    const cy = d.row * ch + ch / 2 + 7;
    let k = 0;
    lines.forEach((count, li) => {
      const y = cy + (li - (lines.length - 1) / 2) * dy;
      // honeycomb: in two-line districts the rows sit a quarter-step apart
      const shift = lines.length > 1 ? (li === 0 ? -dx / 4 : dx / 4) : 0;
      for (let i = 0; i < count; i++) {
        spots.push({ id: members[k++].id, x: cx + (i - (count - 1) / 2) * dx + shift, y, district: d });
      }
    });
    const rx = (Math.max(...lines) * dx) / 2 + 14;
    const ry = (lines.length * dy) / 2 + 14;
    areas.push({ district: d, cx, cy, rx, ry, labelY: cy - ry + 2 });
  }
  return { spots, areas };
}

export const layoutBugs = (w: number, h: number) => layoutMap(w, h).spots;
