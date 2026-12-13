const CACHE_NAME = "formatnest-shell-v18";
const SHELL = [
  "/",
  "/styles.css",
  "/design-system.css?v=product1",
  "/theme-init.js",
  "/product-ui.mjs",
  "/vendor/workspace-icons.mjs",
  "/search-index.json",
  "/site-ui.js",
  "/site.webmanifest",
  "/favicon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME && !key.startsWith('formatnest-offline-')).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  // Prefer deployed content; use offline copies only when the network fails.
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok && !new URL(event.request.url).pathname.startsWith("/api/")) {
        const cache = await caches.open(CACHE_NAME);
        // A storage quota failure must not discard a successful network response.
        await cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      const cached = await caches.match(event.request,{ignoreSearch:true});
      if (cached) return cached;
      if (event.request.mode === "navigate") return (await caches.match("/")) || Response.error();
      return Response.error();
    }
  })());
});
