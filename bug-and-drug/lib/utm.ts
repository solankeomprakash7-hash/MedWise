'use client';
/* First-touch sign-up source: the UTM tags (or referrer) of the visit that first brought this person,
   so each sign-up and payment can be traced to the Reel or post that brought it. */
import { BASE_PATH } from './base';

const KEY = 'mw-bd-utm';
const TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export function captureUtm() {
  try {
    if (localStorage.getItem(KEY)) return;
    const q = new URLSearchParams(location.search);
    const found: Record<string, string> = {};
    for (const t of TAGS) { const v = q.get(t); if (v) found[t] = v; }
    let ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch { /* ignore */ }
    // Arriving from the main MedWise pages (same address, outside /bug-and-drug) counts as its own source.
    if (ref === location.hostname) ref = new URL(document.referrer).pathname.startsWith(BASE_PATH) ? '' : 'medwise-site';
    localStorage.setItem(KEY, JSON.stringify({ ...found, ...(ref && { ref }), landing: location.pathname, at: new Date().toISOString() }));
  } catch { /* storage blocked */ }
}

export function readUtm(): Record<string, string> | null {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}
