/* Winter Gantt Manager 3.6 – service worker: funzionamento offline.
   Dalla 3.4 il programma contiene già caratteri e libreria Excel: non scarica nulla da altri siti.
   index.html si prende prima dalla rete (così si aggiorna da solo); senza rete si usa la copia conservata.
   A ogni nuova consegna (anche a parità di versione) cambiare CACHE: le copie vecchie vengono eliminate. */
const CACHE = 'wgm-3.6';   // cambia a ogni consegna (anche a parità di versione)
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png',
               './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/favicon-32.png',
               './icons/file-wgm-48.png', './icons/file-wgm-256.png'];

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
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch: true})
    .then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
