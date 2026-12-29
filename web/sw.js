const cachePrefix = 'tinycalc-';
const registryIntegrity = '__REGISTRY_INTEGRITY__';
const registryPath = '/core/operations.mjs';
const cacheName = cachePrefix + 'v3-' + registryIntegrity;
const appFiles = ['/', '/web.js', '/style/tinyCalc.css', registryPath, '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(appFiles.map((path) => new Request(path, {
      cache: 'reload',
      integrity: path === registryPath ? registryIntegrity : '',
    })));
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(cachePrefix) && key !== cacheName)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Only the app shell is cached; HTTP API requests still go to the server.
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      !appFiles.includes(url.pathname)) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(url.pathname)) ?? fetch(request);
  })());
});
