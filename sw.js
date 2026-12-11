// Children Fee Manager — Service Worker v3.0
// Page (index.html) NETWORK-FIRST: naya version foran aata hai; offline ho to cache.
// Baqi files (lib, fonts, icons) CACHE-FIRST.
const CACHE = 'children-fee-v3.0';
const ASSETS = [
  './', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './lib/jspdf.umd.min.js', './lib/jspdf.plugin.autotable.min.js', './lib/pdf.min.js', './lib/pdf.worker.min.js',
  './fonts/poppins-latin-400-normal.woff2', './fonts/poppins-latin-500-normal.woff2', './fonts/poppins-latin-600-normal.woff2',
  './fonts/poppins-latin-700-normal.woff2', './fonts/poppins-latin-800-normal.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(ASSETS.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  if (isPage) {
    e.respondWith(fetch(req).then(resp => {
      if (resp && resp.ok) { const rc = resp.clone(); caches.open(CACHE).then(c => c.put('./index.html', rc)); }
      return resp;
    }).catch(() => caches.match('./index.html').then(r => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(cached => cached || fetch(req).then(resp => {
    if (resp && resp.ok) { const rc = resp.clone(); caches.open(CACHE).then(c => c.put(req, rc)); }
    return resp;
  })));
});
