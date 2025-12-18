/* ======================================================
   🛕 Vajasaneya Sandhyā – FINAL SAFE SERVICE WORKER
   Next.js App Router | All devices
   Online ≈ Offline | Stable | Production-ready
   ====================================================== */

const CACHE_NAME = "vajasaneya-universal-final-v2";

/* Core routes for instant offline start */
const CORE_ROUTES = [
  "/",
  "/offline",
  "/rituals",
];

/* ================= INSTALL ================= */
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      for (const url of CORE_ROUTES) {
        try {
          await cache.add(url);
        } catch {
          /* ignore missing routes */
        }
      }
    })()
  );
  self.skipWaiting();
});

/* ================= ACTIVATE ================= */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Enable navigation preload (fixes first load)
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }

      // Clean old caches
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );

      await self.clients.claim();
    })()
  );
});

/* ================= FETCH ================= */
self.addEventListener("fetch", (event) => {
  const req = event.request;

  // Only handle GET requests
  if (req.method !== "GET") return;

  event.respondWith(
    (async () => {
      /* 🧭 PAGE NAVIGATION */
      if (req.mode === "navigate") {
        try {
          // Use preload response if available
          const preload = await event.preloadResponse;
          if (preload) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(req, preload.clone()); // clone once
            return preload;
          }

          const network = await fetch(req);
          const cache = await caches.open(CACHE_NAME);
          await cache.put(req, network.clone());
          return network;
        } catch {
          return (
            (await caches.match(req)) ||
            (await caches.match("/offline"))
          );
        }
      }

      /* ⚡ ASSETS: JS, CSS, IMAGES, FONTS, _next/static */
      const cached = await caches.match(req);
      if (cached) return cached;

      try {
        const network = await fetch(req);

        // Skip opaque responses (CDN / cross-origin safety)
        if (network && network.type !== "opaque") {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(req, network.clone());
        }

        return network;
      } catch {
        return cached;
      }
    })()
  );
});
