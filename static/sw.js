self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  // Always network-first on 127.0.0.1 so live Creation-Mode UI edits take effect immediately!
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
