/* ======================================================
   Vajasaneya Sandhya - SERVICE WORKER
   Auto cache version — no manual updates needed
   ===================================================== */

// Dynamic cache name — deploy అయిన తర్వాత automatically new version
// __CACHE_VERSION__ is replaced at build time via next.config.js
const BUILD_TIME = new Date().toISOString().slice(0, 13).replace(/[-:T]/g, '');
const CACHE_NAME = `vajasaneya-${BUILD_TIME}`;
const OFFLINE_URL = "/offline.html";

const PRECACHE = [
  "/",
  OFFLINE_URL,
  "/manifest.json",
  "/icons/logo-192x192.png",
  "/icons/logo-512x512.png",
];

const APP_ROUTES = [
  "/dashboard",
  "/dailyposter",
  "/pravarform",
  "/practicetracker",
  "/quiz",
  "/kshetrasankalpa",
  "/panchangamu",
  "/panchangamguide",
  "/panchangcalcaution",
  "/satakam",
  "/dedication",
  "/offline",
  "/unittests",
];

/* INSTALL — new version వస్తే immediately activate */
self.addEventListener("install", (event) => {
  self.skipWaiting(); // wait చేయకుండా immediately activate
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE))
  );
});

/* ACTIVATE — old caches అన్నీ delete చేయి */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // CACHE_NAME కాదు అన్నీ delete చేయి
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      // అన్ని existing tabs కి immediately control ఇవ్వు
      await self.clients.claim();

      // అన్ని open clients కి reload message పంపు
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(client => {
        client.postMessage({ type: 'SW_UPDATED', cacheName: CACHE_NAME });
      });
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_APP") return;

  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        [...PRECACHE, ...APP_ROUTES].map(async (url) => {
          try {
            await cache.add(url);
          } catch {
            // One unavailable route must not cancel offline setup.
          }
        })
      );
      event.source?.postMessage({ type: "APP_CACHED" });
    })()
  );
});

/* FETCH */
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  /* Skip external */
  if (url.origin !== self.location.origin) return;

  /* NEVER cache Firebase — always fresh */
  if (
    url.hostname.includes("firebaseio.com") ||
    url.hostname.includes("firebase.com") ||
    url.hostname.includes("firebasestorage.app") ||
    url.hostname.includes("googleapis.com") ||
    url.hostname.includes("gstatic.com")
  ) return;

  /* Audio always network */
  if (req.destination === "audio" || url.pathname.endsWith(".mp3")) {
    event.respondWith(fetch(req));
    return;
  }

  /* Navigation */
  if (req.mode === "navigate") {
    event.respondWith(handleNavigation(req));
    return;
  }

  /* Static files */
  if (
    req.destination === "image" ||
    req.destination === "style" ||
    req.destination === "font" ||
    url.pathname.startsWith("/Fonts/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/ritualsMantras/")
  ) {
    event.respondWith(cacheFirst(req));
    return;
  }

  event.respondWith(networkFirst(req));
});

async function handleNavigation(req) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const network = await fetch(req);
    if (network && network.ok) cache.put(req, network.clone());
    return network;
  } catch {
    return (
      (await cache.match(req)) ||
      (await cache.match("/")) ||
      (await caches.match(OFFLINE_URL))
    );
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req);
  if (cached) return cached;
  try {
    const network = await fetch(req);
    if (network && network.ok) cache.put(req, network.clone());
    return network;
  } catch {
    return caches.match(OFFLINE_URL);
  }
}

async function networkFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const network = await fetch(req);
    if (network && network.ok) cache.put(req, network.clone());
    return network;
  } catch {
    return cache.match(req) || caches.match(OFFLINE_URL);
  }
}