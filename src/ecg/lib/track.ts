// Google Analytics (GA4, through Firebase) for the ECG app. Anonymous usage only: page views and a few key moments.
// Loaded lazily so it never slows the first screen, and switched off on localhost so tests do not count as visits.
// Events appear in Firebase console -> Analytics (live within minutes, full reports after about a day).
import type { Analytics } from 'firebase/analytics';
import app from '../../lib/firebase';
import firebaseConfig from '../../../firebase-applet-config.json';
import type { Progress } from './progress';
import { LAB_MODULES, moduleStatus } from '../data/labModules';

type Params = Record<string, unknown>;
const ON = typeof window !== 'undefined' && !!firebaseConfig.measurementId && !/^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname);

let ga: Promise<{ a: Analytics; log: typeof import('firebase/analytics').logEvent; props: typeof import('firebase/analytics').setUserProperties } | null> | null = null;
function load() {
  return (ga ??= import('firebase/analytics').then(async m => {
    if (!(await m.isSupported())) return null;
    // Page views are sent by hand (pageView below), so the hash routes show up as readable paths.
    const a = m.initializeAnalytics(app, { config: { send_page_view: false } });
    return { a, log: m.logEvent, props: m.setUserProperties };
  }).catch(() => null));
}

/** Records one event. Never throws, never blocks. */
export function track(name: string, params?: Params) {
  if (!ON) return;
  load().then(g => g && g.log(g.a, name, params as never)).catch(() => {});
}

/** Who the learner is (role, plan), attached to every later event for breakdowns. */
export function setUser(props: Params) {
  if (!ON) return;
  load().then(g => g && g.props(g.a, props as never)).catch(() => {});
}

/** A page of the app, e.g. ['library', 'af'] -> /ecg/library/af */
export function pageView(route: string[]) {
  const path = '/ecg/' + route.filter(Boolean).join('/');
  track('page_view', { page_location: location.origin + path, page_path: path, page_title: `ECG: ${route[0] || 'home'}` });
}

/** Learning moments, worked out from what changed in the learner's progress. */
export function progressEvents(prev: Progress, next: Progress) {
  if (!ON) return;
  if (next.role && next.role !== prev.role) { track('select_role', { role: next.role, first_time: !prev.role }); setUser({ role: next.role }); }
  if (next.level != null && prev.level == null) track('placement_complete', { level: next.level });
  for (const m of LAB_MODULES) {
    const a = prev.lab?.[m.id], b = next.lab?.[m.id];
    if (b && !a) track('module_start', { module_id: m.id, module_n: m.n, tier: m.tier });
    if (b && moduleStatus(m, b).done && !moduleStatus(m, a).done) track('module_complete', { module_id: m.id, module_n: m.n, tier: m.tier });
  }
  const reads = (p: Progress) => Object.values(p.cards).reduce((s, c) => s + c.seen, 0);
  if (reads(next) > reads(prev)) track('ecg_read', { total: reads(next) });
  if (next.daily.last && next.daily.last !== prev.daily.last) track('daily_ecg', { streak: next.daily.streak });
}
