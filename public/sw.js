/* ======================================================
   🛕 Vajasaneya Sandhyā – FINAL SERVICE WORKER
   Next.js 16 + Full Offline (App Shell Model)
   ===================================================== */

const CACHE_NAME = "vajasaneya-runtime-final-v2";
const OFFLINE_URL = "/offline.html";

/* 🔥 App Shell (minimal required) */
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
      const keys = await caches.keys();

      // 🧹 delete old caches
      await Promise.all(
        keys.map((key) => key !== CACHE_NAME && caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

/* ================= FETCH ================= */
self.addEventListener("fetch", (event) => {
  const req = event.request;

  if (req.method !== "GET") return;

  const url = new URL(req.url);

  /* ❌ Skip external */
  if (url.origin !== self.location.origin) return;

  /* 🚫 NEVER cache Next.js internal */
  if (url.pathname.startsWith("/_next/")) return;

  /* 🔊 AUDIO → always network */
  if (req.destination === "audio" || url.pathname.endsWith(".mp3")) {
    event.respondWith(fetch(req));
    return;
  }

  /* 🧭 NAVIGATION (dynamic routes handled here) */
  if (req.mode === "navigate") {
    event.respondWith(handleNavigation(req));
    return;
  }

  /* ⚡ STATIC FILES (FINAL FIX) */
  if (
    req.destination === "image" ||
    req.destination === "style" ||
    req.destination === "font" ||

    // ✅ Fonts folder (all subfolders)
    url.pathname.startsWith("/Fonts/") ||

    // ✅ Icons
    url.pathname.startsWith("/icons/") ||

    // ✅ Optional static data
    url.pathname.startsWith("/ritualsMantras/")
  ) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 🌐 DEFAULT */
  event.respondWith(networkFirst(req));
});

/* ================= HELPERS ================= */

/* 🧭 Navigation (App Shell Logic) */
async function handleNavigation(req) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const network = await fetch(req);

    if (network && network.ok) {
      cache.put(req, network.clone()); // cache visited page
    }

    return network;
  } catch {
    return (
      (await cache.match(req)) ||     // visited page
      (await cache.match("/")) ||     // 🔥 app shell
      (await caches.match(OFFLINE_URL))
    );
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