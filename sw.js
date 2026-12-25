// Service Worker: macht die App installierbar und offline nutzbar.
// Die Bilder liegen separat in IndexedDB (siehe js/core.js).
const V = 'dino-v30';
const FONTS = ['./fonts/fredoka.woff2', './fonts/nunito.woff2'];
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './css/app.css', './fonts/fonts.css', ...FONTS,
  ...['pokemon', 'dinos', 'core', 'art', 'szene', 'audio', 'nav', 'lexikon', 'album', 'quiz', 'memory', 'puzzle', 'duell', 'eltern', 'update', 'start'].map(n => `./js/${n}.js`)];

self.addEventListener('install', e => {
  // cache:'reload' holt jede Datei frisch vom Server, nicht aus dem Browser-Zwischenspeicher
  e.waitUntil(caches.open(V)
    .then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Nur eigene alte Speicher löschen: unter derselben Adresse können andere Seiten liegen
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('dino-') && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // Bilder und Rufe gehen normal ans Netz

  // Eigene Dateien: erst Netz (für Updates), sonst Cache (offline)
  // cache:'no-cache' fragt immer beim Server nach, damit Updates sofort ankommen
  e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
    const copy = res.clone();
    if (res.ok && !url.search) caches.open(V).then(c => c.put(req, copy));
    return res;
  }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
