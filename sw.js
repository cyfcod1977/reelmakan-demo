/* ReelMakan demo — offline cache so the demo still works on a weak connection */
const CACHE = 'reelmakan-demo-v2';
const FILES = [
  './', 'index.html', 'demo.html', 'order.html', 'review.html', 'admin.html', 'manifest.webmanifest',
  'assets/style.css', 'assets/common.js', 'assets/order.js', 'assets/review.js', 'assets/admin.js', 'assets/qrcode.js',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/icon-180.png', 'assets/icon-maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// network first (so edits show up), cache as fallback when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
