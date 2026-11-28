// Petto's service worker keeps only the offline page and its small app icon available without a connection.
// Dashboard pages and all other site assets always come from the server. Change CACHE to publish a new offline page.
const CACHE = 'petto-offline-2';
const OFFLINE = '/offline.html';
const OFFLINE_ICON = '/assets/pwa/icon-192.png';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([OFFLINE, OFFLINE_ICON])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  // The offline page references this image. Serve the cached copy when the network is unavailable.
  if (request.method === 'GET' && new URL(request.url).pathname === OFFLINE_ICON) {
    event.respondWith(caches.match(OFFLINE_ICON).then((cached) => cached || fetch(request)));
    return;
  }
  // Only a page the person opens, and only when the network fails.
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  event.respondWith(fetch(request).catch(() => caches.match(OFFLINE).then((page) => page || Response.error())));
});
