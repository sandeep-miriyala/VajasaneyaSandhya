/* ======================================================
   Vajasaneya Sandhya - SERVICE WORKER v4
   Firebase skip + Full Offline
   ===================================================== */

const CACHE_NAME = "vajasan";
const OFFLINE_URL = "/offline.html";

const PRECACHE = [
  "/",
  OFFLINE_URL,
  "/manifest.json",
  "/icons/logo-192x192.png",
  "/icons/logo-512x512.png",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => key !== CACHE_NAME && caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  /* Skip external origins */
  if (url.origin !== self.location.origin) return;

  /* NEVER cache Firebase - always fresh network */
  if (
    url.hostname.includes("firebaseio.com") ||
    url.hostname.includes("firebase.com") ||
    url.hostname.includes("firebasestorage.app") ||
    url.hostname.includes("googleapis.com") ||
    url.hostname.includes("gstatic.com")
  ) return;

  /* Skip Next.js internals */
  if (url.pathname.startsWith("/_next/")) return;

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

  /* Static files - cache first */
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

  /* Default - network first */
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