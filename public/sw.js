// MedWise (whole site) service worker: makes the one MedWise app installable and keeps the home page
// readable offline. Network first. /ecg and /bug-and-drug have their own, more specific workers.
const V = 'mw-home-v1';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(['/', '/medwise.webmanifest']).catch(() => {}))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mw-home-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || r.mode !== 'navigate' || u.origin !== location.origin || u.pathname !== '/') return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put('/', c)); } return res; }).catch(() => caches.match('/')));
});
