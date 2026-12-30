export {};

declare const self: ServiceWorkerGlobalScope;
declare const buildVersion: string;
declare const precache: Record<string, string>;

const cachePrefix = 'tinycalc-';
const cacheName = cachePrefix + buildVersion;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // Verify every response belongs to this build before making it available offline.
    await cache.addAll(Object.entries(precache).map(([path, integrity]) =>
      new Request(path, { cache: 'reload', integrity })));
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
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      !Object.hasOwn(precache, url.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(url.pathname)) ?? fetch(request);
  })());
});
