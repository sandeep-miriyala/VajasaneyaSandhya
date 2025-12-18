/* ======================================================
   🛕 Vajasaneya Sandhyā – FINAL UNIVERSAL SERVICE WORKER
   Next.js App Router
   Covers: app/, components/, data/, lib/, theme/
   Online ≈ Offline | First-load safe | All devices
   ====================================================== */

const CACHE_NAME = "vajasaneya-universal-final-v1";

/* Core routes for instant offline start (no user clicks) */
const CORE_ROUTES = [
  "/",
  "/offline",
  "/rituals",
];

/* ================= INSTALL ================= */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of CORE_ROUTES) {
        try {
          await cache.add(url);
        } catch {
          /* ignore if not found */
        }
      }
    })
  );
  self.skipWaiting();
});

/* ================= ACTIVATE ================= */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Enable navigation preload (fixes first-load issues)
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

  // Only handle GET
  if (req.method !== "GET") return;

  event.respondWith(
    (async () => {
      /* 🧭 PAGE NAVIGATION */
      if (req.mode === "navigate") {
        try {
          // Use preload response if available (first-load fix)
          const preload = await event.preloadResponse;
          if (preload) {
            caches.open(CACHE_NAME).then((c) =>
              c.put(req, preload.clone())
            );
            return preload;
          }

          const net = await fetch(req);
          caches.open(CACHE_NAME).then((c) =>
            c.put(req, net.clone())
          );
          return net;
        } catch {
          return (
            (await caches.match(req)) ||
            (await caches.match("/offline"))
          );
        }
      }

      /* ⚡ EVERYTHING ELSE
         - TS / TSX → JS chunks
         - CSS
         - Images
         - Fonts
         - Icons
         - _next/static/*
      */
      const cached = await caches.match(req);
      if (cached) return cached;

      try {
        const net = await fetch(req);
        caches.open(CACHE_NAME).then((c) =>
          c.put(req, net.clone())
        );
        return net;
      } catch {
        return cached;
      }
    })()
  );
});
