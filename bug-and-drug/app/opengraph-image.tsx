import { readFileSync } from 'node:fs';
import path from 'node:path';

// The link preview (WhatsApp, Instagram, etc.): a designed picture, assets/og-home.jpg.
// Served from a route, not as app/opengraph-image.jpg, because the static file's URL gets the base path twice.
export const size = { width: 1200, height: 630 };
export const contentType = 'image/jpeg';
export const alt = 'MedWise Bug & Drug: know what to give, when to give, when not to. 96 antibiotics × 71 bugs, resistance on Indian wards, stewardship built in. A phone shows the drug search.';

export default function Image() {
  return new Response(readFileSync(path.join(process.cwd(), 'assets/og-home.jpg')), { headers: { 'content-type': 'image/jpeg' } });
}
