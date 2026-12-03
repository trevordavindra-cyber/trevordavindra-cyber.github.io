// ORRERY sw.js - cache-first shell for offline use + offline command
// replay lives in the app (bridge.js); this worker only caches assets.
const VER = 'orrery-v2';
const BASE = new URL('./', self.registration.scope).pathname;
const ASSETS = [
  'index.html', 'manifest.json', 'icon.svg', 'styles/orrery.css',
  'core/clock.js', 'core/journal.js', 'core/caps.js', 'core/bridge.js',
  'actors/actor.worker.js', 'actors/roles.js',
  'verbs/index.js', 'verbs/help.js', 'verbs/status.js', 'verbs/scan.js', 'verbs/brief.js',
  'verbs/deploy.js', 'verbs/halt.js', 'verbs/boot.js', 'verbs/log.js', 'verbs/forget.js', 'verbs/selftest.js',
  'ui/boot.js', 'ui/palette.js', 'ui/views.js', 'ui/hud.js'
].map(p => BASE + p);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VER).then(c => Promise.allSettled(ASSETS.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VER).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
