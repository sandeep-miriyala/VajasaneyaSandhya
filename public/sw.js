/* ======================================================
   🛕 Vajasaneya Sandhyā – FINAL SERVICE WORKER (v10)
   Silent Cache + Fast Load + Next.js Safe
   ===================================================== */

const CACHE_NAME = "vajasaneya-runtime-v10";
const OFFLINE_URL = "/offline.html";

/* 🔥 Pre-cache essential files */
const PRECACHE = [
  "/",
  OFFLINE_URL,
  "/manifest.json",
  "/icons/logo-192x192.png",
  "/icons/logo-512x512.png",
];

/* ================= INSTALL ================= */
self.addEventListener("install", (event) => {
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE))
  );
});

/* ================= ACTIVATE ================= */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // 🧹 Clean old caches
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );

      await self.clients.claim();

      // ⚡ Enable navigation preload
      if (self.registration.navigationPreload) {
        try {
          await self.registration.navigationPreload.enable();
        } catch {}
      }

      // 🔄 Soft refresh (only if needed)
      const clients = await self.clients.matchAll({
        type: "window",
      });

      for (const client of clients) {
        client.postMessage({ type: "SW_UPDATED" });
      }
    })()
  );
});

/* ================= FETCH ================= */
self.addEventListener("fetch", (event) => {
  const req = event.request;

  if (req.method !== "GET") return;

  const url = new URL(req.url);

  /* ❌ Skip cross-origin */
  if (url.origin !== self.location.origin) return;

  /* 🚫 NEVER CACHE Next.js internal files */
  if (url.pathname.startsWith("/_next/")) return;

  /* 🔊 AUDIO → NETWORK ONLY */
  if (req.destination === "audio" || url.pathname.endsWith(".mp3")) {
    event.respondWith(fetch(req));
    return;
  }

  /* 🧭 PAGE NAVIGATION (BEST STRATEGY) */
  if (req.mode === "navigate") {
    event.respondWith(handleNavigation(req, event));
    return;
  }

  /* ⚡ STATIC FILES */
  if (
    req.destination === "image" ||
    req.destination === "style" ||
    req.destination === "font" ||
    url.pathname.startsWith("/ritualsMantras/") ||
   url.pathname.startsWith("/generalmantras/") ||
    url.pathname.startsWith("/rituals/") ||
    url.pathname.startsWith("/Fonts/") 
  ) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 🌐 DEFAULT */
  event.respondWith(networkFirst(req));
});

/* ================= HELPERS ================= */

/* 🧭 Navigation (fast + safe) */
async function handleNavigation(req, event) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const preload = await event.preloadResponse;
    const network = preload || (await fetch(req));

    if (network && network.ok) {
      cache.put(req, network.clone()); // 🔥 silent caching
    }

    return network;
  } catch {
    return (await cache.match(req)) || caches.match(OFFLINE_URL);
  }
}

/* ⚡ Cache First */
async function cacheFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req);

  if (cached) return cached;

  try {
    const network = await fetch(req);

    if (network && network.ok) {
      cache.put(req, network.clone());
    }

    return network;
  } catch {
    return caches.match(OFFLINE_URL);
  }
}

/* 🌐 Network First */
async function networkFirst(req) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const network = await fetch(req);

    if (network && network.ok) {
      cache.put(req, network.clone());
    }

    return network;
  } catch {
    return cache.match(req) || caches.match(OFFLINE_URL);
  }
}