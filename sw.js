/* Winter Gantt Manager 3.3 – service worker: funzionamento offline.
   Il programma (index.html) si prende prima dalla rete, così si aggiorna da solo; senza rete si usa la copia conservata.
   Caratteri (Google Fonts) e libreria Excel (cdnjs) si conservano alla prima apertura con internet.
   A ogni nuova versione cambiare CACHE: le copie vecchie vengono eliminate. */
const CACHE = 'wgm-3.3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png',
               './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/favicon-32.png'];
const EXT = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('wgm-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (EXT.includes(url.hostname)){
    // caratteri e libreria Excel: prima la copia conservata (le versioni sono fisse), altrimenti la rete
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const res = await fetch(req);
      if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // file del programma: prima la rete, senza rete la copia conservata
  e.respondWith(fetch(req).then(res => {
    if (res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch: true})
    .then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
