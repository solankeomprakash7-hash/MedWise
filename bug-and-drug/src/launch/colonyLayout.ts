import districtData from '../data/districts.json';

export interface District {
  id: string; name: string; short: string; x: number; y: number; r: number; hue: string;
}
export const districts = districtData.districts as District[];

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Colony {
  district: District;
  /** Resting position on the map, in px relative to the map stage. */
  tx: number; ty: number;
  /** Resting radius on the map, px. */
  tr: number;
}

/**
 * Where each colony rests on the Coverage Map. Seeded, so the launch animation and the
 * map draw the very same colonies and the hand-off between them is seamless.
 */
export function layoutColonies(w: number, h: number, count: number, seed = 7): Colony[] {
  const rnd = mulberry32(seed);
  const unit = Math.min(w, h);
  const totalR = districts.reduce((s, d) => s + d.r, 0);
  const out: Colony[] = [];
  districts.forEach((d) => {
    const n = Math.round((d.r / totalR) * count);
    for (let i = 0; i < n; i++) {
      const ang = rnd() * Math.PI * 2;
      const rad = Math.sqrt(rnd()) * d.r * unit * 0.62;
      out.push({
        district: d,
        tx: d.x * w + Math.cos(ang) * rad,
        ty: d.y * h + Math.sin(ang) * rad * 0.9,
        tr: 1.6 + rnd() * rnd() * 4.2,
      });
    }
  });
  return out;
}
