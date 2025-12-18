/* ======================================================
   🛕 Vajasaneya Sandhyā – FINAL SAFE SERVICE WORKER
   Static Export | PWA | Production Stable
   ====================================================== */

const CACHE_NAME = "vajasaneya-static-v4";

/* Offline fallback (must exist in out/) */
const OFFLINE_URL = "/offline.html";

/* ================= INSTALL ================= */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll([
        OFFLINE_URL,
      ])
    )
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

  /* 🧭 PAGE NAVIGATION */
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const preload = await event.preloadResponse;
          if (preload) return preload;

          return await fetch(req);
        } catch {
          return await caches.match(OFFLINE_URL);
        }
      })()
    );
    return;
  }

  /* ⚡ NEXT.JS STATIC FILES */
  if (req.url.includes("/_next/static/")) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 📖 RITUAL PAGES */
  if (req.url.includes("/rituals/")) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 📜 MANTRA DATA */
  if (req.url.includes("/ritualsMantras/")) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 🔊 AUDIO */
  if (req.url.includes("/audio/")) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 🔤 TELUGU FONTS */
  if (req.url.includes("/Fonts/")) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 🔍 OCR DATA */
  if (req.url.includes("/tessdata/")) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 🖼️ Images / CSS */
  if (
    req.destination === "icons" ||
    req.destination === "style" ||
    req.destination === "fonts"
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
  if (network && network.type !== "opaque") {
    await cache.put(req, network.clone());
  }
  return network;
}
