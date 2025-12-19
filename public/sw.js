/* ======================================================
   🛕 Vajasaneya Sandhyā – FINAL SERVICE WORKER
   Offline-First | Next.js App Router | Vercel
   ====================================================== */

const CACHE_NAME = "vajasaneya-runtime-v5";
const OFFLINE_URL = "/offline.html";

/* ================= INSTALL ================= */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.add(OFFLINE_URL))
  );
  self.skipWaiting();
});

/* ================= ACTIVATE ================= */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );

      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }

      await self.clients.claim();
    })()
  );
});

/* ================= FETCH ================= */
self.addEventListener("fetch", (event) => {
  const req = event.request;

  if (req.method !== "GET") return;

  /* 🧭 PAGE NAVIGATION (HTML) */
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const preload = await event.preloadResponse;
          const response = preload || await fetch(req);

          // 🔑 cache HTML pages for offline use
          await cache.put(req, response.clone());
          return response;
        } catch {
          const cached = await cache.match(req);
          return cached || caches.match(OFFLINE_URL);
        }
      })()
    );
    return;
  }

  /* ⚡ STATIC ASSETS & CONTENT */
  if (
    req.url.includes("/_next/static/") ||
    req.url.includes("/ritualsMantras/") ||
    req.url.includes("/rituals/") ||
    req.url.includes("/audio/") ||
    req.url.includes("/Fonts/") ||
    req.url.includes("/tessdata/") ||
    req.destination === "image" ||
    req.destination === "style" ||
    req.destination === "font"
  ) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 🌐 Everything else → network */
});

/* ================= HELPERS ================= */

async function cacheFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req);
  if (cached) return cached;

  const network = await fetch(req);
  if (network && network.ok) {
    await cache.put(req, network.clone());
  }
  return network;
}
