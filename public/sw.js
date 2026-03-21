/* ======================================================
   🛕 Vajasaneya Sandhyā – FINAL SERVICE WORKER (v9)
   AUTO CLEAN + AUTO UPDATE + NEXT SAFE
   ===================================================== */

const CACHE_NAME = "vajasaneya-runtime-v9";
const OFFLINE_URL = "/offline.html";

/* ================= INSTALL ================= */
self.addEventListener("install", (event) => {
  self.skipWaiting(); // 🔥 activate immediately

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([OFFLINE_URL]).catch(() => {});
    })
  );
});

/* ================= ACTIVATE ================= */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // 🔥 DELETE ALL OLD CACHES
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );

      // 🔥 TAKE CONTROL IMMEDIATELY
      await self.clients.claim();

      // 🔥 FORCE CLIENT REFRESH (SILENT UPDATE)
      const clients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of clients) {
        client.navigate(client.url);
      }

      // Navigation preload
      if (self.registration.navigationPreload) {
        try {
          await self.registration.navigationPreload.enable();
        } catch {}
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

  /* 🚫 NEVER CACHE NEXT.JS FILES */
  if (url.pathname.startsWith("/_next/")) {
    return; // always network
  }

  /* 🔊 AUDIO → NETWORK ONLY */
  if (req.destination === "audio" || url.pathname.endsWith(".mp3")) {
    event.respondWith(fetch(req));
    return;
  }

  /* 🧭 PAGE NAVIGATION */
  if (req.mode === "navigate") {
    event.respondWith(handleNavigation(req, event));
    return;
  }

  /* ⚡ STATIC SAFE CACHE */
  if (
    url.pathname.startsWith("/ritualsMantras/") ||
    url.pathname.startsWith("/rituals/") ||
    url.pathname.startsWith("/Fonts/") ||
    url.pathname.startsWith("/tessdata/") ||
    req.destination === "image" ||
    req.destination === "style" ||
    req.destination === "font"
  ) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 🌐 DEFAULT */
  event.respondWith(networkFirst(req));
});

/* ================= HELPERS ================= */

async function handleNavigation(req, event) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const preload = await event.preloadResponse;
    const network = preload || (await fetch(req));

    if (network && network.ok) {
      cache.put(req, network.clone());
    }

    return network;
  } catch {
    return (await cache.match(req)) || caches.match(OFFLINE_URL);
  }
}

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