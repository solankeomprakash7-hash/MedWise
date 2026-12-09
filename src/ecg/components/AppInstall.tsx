// Install MedWise ECG to the home screen, save the Library for offline use, and say when the phone is offline.
import * as React from 'react';
import { TOPICS, examplesFor } from '../data/library';
import { MCQS } from '../data/mcq';
import { imgOf } from '../lib/logic';
import { track } from '../lib/track';
import { Check, CloudDownload, Download, Share, WifiOff, X } from 'lucide-react';

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let deferred: BIP | null = null;
const subs = new Set<() => void>();
if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as BIP; subs.forEach(f => f()); });
  addEventListener('appinstalled', () => { deferred = null; track('app_installed'); subs.forEach(f => f()); });
}
const ls = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* blocked */ } } };
const standalone = () => typeof window !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
const ua = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent);
/** Which way this phone installs: the browser's own prompt, iPhone Safari's Share menu, the Android Chrome menu,
 *  or first leaving an in-app browser (Instagram, Facebook and other apps' built-in browsers cannot install). */
export type How = 'prompt' | 'ios' | 'android' | 'inapp' | 'installed' | 'desktop';
function detect(): How {
  if (standalone()) return 'installed';
  if (deferred) return 'prompt';
  const u = ua();
  if (/FBAN|FBAV|Instagram|Line\/|Snapchat|; wv\)/i.test(u)) return 'inapp';
  if (/iphone|ipad|ipod/i.test(u)) return 'ios';
  if (/android/i.test(u)) return 'android';
  return 'desktop';
}

function useInstall() {
  const [, force] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => { subs.add(force); return () => { subs.delete(force); }; }, []);
  const how = detect();
  const install = async () => {
    if (!deferred) return;
    track('app_install_prompt');
    await deferred.prompt();
    const r = await deferred.userChoice.catch(() => ({ outcome: 'dismissed' }));
    track('app_install_choice', { outcome: r.outcome });
    deferred = null; force();
  };
  return { how, install };
}

const Dots = () => <b aria-label="menu">⋮</b>;
/** Step-by-step instructions for one way of installing. */
export function InstallSteps({ how }: { how: How }) {
  const li = 'flex gap-2'; const n = (k: number) => <span className="w-6 h-6 rounded-full bg-ink text-white text-xs font-mono flex items-center justify-center shrink-0">{k}</span>;
  if (how === 'ios') return <ol className="text-sm flex flex-col gap-2">
    <li className={li}>{n(1)}<span>Open this page in <b>Safari</b>, then tap <Share size={14} className="inline -mt-0.5" aria-label="Share" /> <b>Share</b> at the bottom.</span></li>
    <li className={li}>{n(2)}<span>Scroll down and tap <b>Add to Home Screen</b>.</span></li>
    <li className={li}>{n(3)}<span>Tap <b>Add</b>. MedWise ECG appears with your apps.</span></li></ol>;
  if (how === 'android') return <ol className="text-sm flex flex-col gap-2">
    <li className={li}>{n(1)}<span>Open this page in <b>Chrome</b> and tap <Dots /> at the top right.</span></li>
    <li className={li}>{n(2)}<span>Tap <b>Install app</b> (or <b>Add to Home screen</b>).</span></li>
    <li className={li}>{n(3)}<span>Tap <b>Install</b>. MedWise ECG appears with your apps.</span></li></ol>;
  if (how === 'inapp') return <ol className="text-sm flex flex-col gap-2">
    <li className={li}>{n(1)}<span>This page is open inside another app, which cannot install apps. Tap <Dots /> or <b>⋯</b> at the top right.</span></li>
    <li className={li}>{n(2)}<span>Tap <b>Open in browser</b> (Chrome or Safari).</span></li>
    <li className={li}>{n(3)}<span>There, tap <b>Install</b> on the app's Home page.</span></li></ol>;
  return null;
}

const DISMISS = 'mw-install-dismissed', DAYS = 21;

/** A card inviting the learner to add the app to the home screen. Hidden once installed or dismissed (for 3 weeks). */
export function InstallCard({ always = false }: { always?: boolean }) {
  const { how, install } = useInstall();
  const [hidden, setHidden] = React.useState(() => !always && +(ls.get(DISMISS) || 0) > Date.now() - DAYS * 864e5);
  const [steps, setSteps] = React.useState(false);
  if (how === 'installed' || how === 'desktop' || hidden) return null;
  return (
    <div className="card p-4 flex gap-3 items-start border-accent/50">
      <img src="/brand/app-icon-192.png" alt="" className="w-11 h-11 rounded-[10px] shrink-0 border border-line" />
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <p className="font-medium">Install MedWise ECG on your phone</p>
        <p className="text-sm text-muted">Free, no Play Store needed. Opens in one tap, full screen, and lessons and the Library work without internet.</p>
        {how === 'prompt' ? <div><button className="btn-primary !h-11" onClick={install}><Download size={17} />Install the app</button></div>
          : steps ? <InstallSteps how={how} />
          : <div><button className="btn-primary !h-11" onClick={() => { setSteps(true); track('app_install_prompt', { platform: how }); }}><Download size={17} />Install the app</button></div>}
      </div>
      {!always && <button className="text-muted hover:text-ink p-1 -m-1" aria-label="Not now" onClick={() => { ls.set(DISMISS, String(Date.now())); setHidden(true); }}><X size={18} /></button>}
    </div>
  );
}

/** The header's Install button: one tap installs where the browser allows it, otherwise it opens the steps page.
 *  Hidden once the app runs installed, and on computers. */
export function InstallButton() {
  const { how, install } = useInstall();
  if (how === 'installed' || how === 'desktop') return null;
  const go = () => { if (how === 'prompt') install(); else { track('install_header', { how }); location.hash = '#/install'; } };
  return <button onClick={go} className="btn-secondary !h-9 !px-2.5 min-[400px]:!px-3 !text-sm !gap-1.5" aria-label="Install the app on your phone" title="Install the app on your phone">
    <Download size={16} /><span>Install</span></button>;
}

/** #/install: the page the main website's "Install the app" button opens. */
export function InstallPage() {
  const { how, install } = useInstall();
  React.useEffect(() => { track('install_page', { how }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const others = (['android', 'ios', 'inapp'] as How[]).filter(h => h !== how);
  const name: Record<string, string> = { android: 'Android (Chrome)', ios: 'iPhone (Safari)', inapp: 'Opened from Instagram, Facebook or another app' };
  return (
    <section className="flex flex-col gap-6 max-w-xl">
      <div className="flex items-center gap-4">
        <img src="/brand/app-icon-192.png" alt="" className="w-16 h-16 rounded-[14px] border border-line" />
        <div><p className="eyebrow eyebrow-dot">Install</p><h1 className="text-3xl font-display leading-tight">MedWise ECG on your phone</h1></div>
      </div>
      <ul className="text-sm text-muted flex flex-col gap-1.5">
        {['Opens in one tap from your home screen, full screen like any app', 'Lessons, the Library and saved ECGs work without internet', 'Free, and no Play Store or App Store needed', 'Your progress stays the same on the phone and the web'].map(t =>
          <li key={t} className="flex gap-2"><Check size={16} className="text-ok shrink-0 mt-0.5" />{t}</li>)}
      </ul>
      <div className="card p-5 flex flex-col gap-3">
        {how === 'installed' ? <p className="font-medium flex items-center gap-2"><Check size={18} className="text-ok" />Installed. You are using the app.</p>
          : how === 'prompt' ? <><p className="font-medium">One tap:</p><div><button className="btn-primary !h-12 !text-base" onClick={install}><Download size={18} />Install the app</button></div></>
          : how === 'desktop' ? <p className="text-sm">Open <b>medwiseee.netlify.app/ecg</b> on your phone to install it there.</p>
          : <><p className="font-medium">On this phone:</p><InstallSteps how={how} /></>}
      </div>
      {how !== 'installed' && <details className="card p-4"><summary className="cursor-pointer text-sm font-medium">Steps for other phones</summary>
        <div className="flex flex-col gap-4 mt-4">{others.map(h => <div key={h} className="flex flex-col gap-2"><p className="text-sm font-medium">{name[h]}</p><InstallSteps how={h} /></div>)}</div></details>}
      <div className="flex flex-wrap gap-3"><a href="#/home" className="btn-secondary">Go to the app</a></div>
    </section>
  );
}

// ---------- save for offline ----------
const OFFLINE_CACHE = 'mw-ecg-offline', SAVED = 'mw-offline-saved';
/** Every ECG image the Library and the exam questions show. */
const offlineUrls = () => [...new Set([...TOPICS.flatMap(t => examplesFor(t).map(e => imgOf(e.id))), ...MCQS.flatMap(m => (m.img ? [m.img] : []))])];

/** Downloads the Library's ECG images into the offline cache (the service worker serves them from there). */
export function SaveOffline() {
  const supported = typeof caches !== 'undefined' && typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const urls = React.useMemo(offlineUrls, []);
  const [state, setState] = React.useState<{ done: number; busy: boolean; err?: boolean }>({ done: 0, busy: false });
  React.useEffect(() => {
    if (!supported) return;
    caches.open(OFFLINE_CACHE).then(c => c.keys()).then(k => { const have = new Set(k.map(r => new URL(r.url).pathname)); setState(s => ({ ...s, done: urls.filter(u => have.has(u)).length })); }).catch(() => {});
  }, [supported, urls]);
  if (!supported) return null;
  const all = state.done >= urls.length, mb = Math.round(urls.length * 0.057);
  const save = async () => {
    setState({ done: 0, busy: true });
    track('offline_save_start', { n: urls.length });
    try {
      const c = await caches.open(OFFLINE_CACHE);
      let done = 0, failed = 0;
      const queue = [...urls];
      const worker = async () => { for (let u = queue.shift(); u; u = queue.shift()) {
        try { if (!(await c.match(u))) { const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, r); } done++; } catch { failed++; }
        setState({ done, busy: true });
      } };
      await Promise.all([worker(), worker(), worker(), worker()]);
      ls.set(SAVED, new Date().toISOString());
      setState({ done, busy: false, err: failed > 0 });
      track('offline_save_done', { n: done, failed });
    } catch { setState(s => ({ ...s, busy: false, err: true })); }
  };
  return (
    <div className="card p-4 flex gap-3 items-start">
      <span className="w-10 h-10 rounded-md bg-ink/[.06] flex items-center justify-center shrink-0">{all ? <Check size={18} className="text-ok" /> : <CloudDownload size={18} />}</span>
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <p className="font-medium">{all ? 'The Library is saved for offline' : 'Use the Library without internet'}</p>
        <p className="text-sm text-muted">{all ? `All ${urls.length} example ECGs and question images are on this device. Lessons and Library pages open on the ward even with no signal.`
          : `Downloads the ${urls.length} example ECGs from the Library and the exam questions (about ${mb} MB) once, so they open with no signal. Best on Wi-Fi.`}</p>
        {state.busy && <div className="flex items-center gap-3"><span className="flex-1 h-1.5 rounded-full bg-line overflow-hidden"><span className="block h-full bg-accent rounded-full transition-[width]" style={{ width: `${100 * state.done / urls.length}%` }} /></span><span className="text-xs font-mono text-muted tabular-nums">{state.done}/{urls.length}</span></div>}
        {state.err && !state.busy && <p className="text-sm text-bad">Some images did not download. Check your connection and tap again; saved ones are kept.</p>}
        {!all && !state.busy && <div><button className="btn-secondary !h-10 !text-sm" onClick={save}><CloudDownload size={16} />{state.done ? `Finish saving (${urls.length - state.done} left)` : 'Save for offline'}</button></div>}
      </div>
    </div>
  );
}

/** A thin note while the device is offline. */
export function OfflineNote() {
  const [on, setOn] = React.useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  React.useEffect(() => { const a = () => setOn(true), b = () => setOn(false); addEventListener('online', a); addEventListener('offline', b); return () => { removeEventListener('online', a); removeEventListener('offline', b); }; }, []);
  if (on) return null;
  return <p className="max-w-6xl mx-auto px-4 pt-3 text-sm text-muted flex items-center gap-2" role="status"><WifiOff size={15} />You are offline. Lessons, the Library and saved ECGs still work; your progress syncs when you are back online.</p>;
}
