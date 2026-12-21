/* Dropmill Offline Service Worker — v7 cache-busting offline asset handler. */
const CACHE_NAME = "dropmill-v8";
const PRECACHE_URLS = ["/", "/index.html", "/manifest.webmanifest", "/dropmill-d.svg", "/dropmill-d-180.png", "/dropmill-d-192.png", "/dropmill-d-512.png", "/dropmill-d-maskable.png", "/folder.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(PRECACHE_URLS);
      const shell = await cache.match("/");
      const markup = await shell.text();
      const urls = Array.from(markup.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g), (m) => m[1]);
      await cache.addAll([...new Set(urls)]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k.startsWith("dropmill-v") && k !== CACHE_NAME).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept Vite dev / HMR endpoints
  if (url.pathname.startsWith("/@") || url.pathname.startsWith("/src/") || url.pathname.startsWith("/node_modules/")) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          if (res.ok)
            caches
              .open(CACHE_NAME)
              .then((c) => c.put(request, copy))
              .catch(() => {});
          return res;
        })
        .catch(() => caches.match(request).then((m) => m || caches.match("/"))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request)
          .then((res) => {
            if (
              res.ok &&
              (url.pathname.startsWith("/assets/") ||
                url.pathname.startsWith("/models/") ||
                url.pathname.startsWith("/local-engine/") ||
                url.pathname === "/speech-worker.js" ||
                url.pathname.endsWith(".svg") ||
                url.pathname.endsWith(".png"))
            ) {
              const copy = res.clone();
              caches
                .open(CACHE_NAME)
                .then((c) => c.put(request, copy))
                .catch(() => {});
            }
            return res;
          })
          .catch(() => new Response("", { status: 504 })),
    ),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "CACHE_ASSETS" && Array.isArray(event.data.urls)) {
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then((c) => c.addAll(event.data.urls))
        .catch(() => undefined),
    );
  }
});
