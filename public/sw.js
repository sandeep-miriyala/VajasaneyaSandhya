const CACHE_NAME = "vajasaneya-full-v1";

/* 🔑 EVERYTHING NEEDED OFFLINE */
const PRECACHE_ASSETS = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.json",

  /* Next.js static files */
  "/_next/static/",

  /* Menus & pages (HTML output) */
  "/KshetraSankalpa.html",
  "/panchangamu.html",
  "/practicetracker.html",
  "/PravarForm.html",

  /* Assets */
  "/icons/",
  "/Fonts/",
  "/audio/",
  "/rituals/",
  "/ritualsMantras/",
  "/tessdata/",
];

/* INSTALL */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    })
  );
  self.skipWaiting();
});

/* ACTIVATE */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

/* FETCH */
self.addEventListener("fetch", (event) => {
  const { request } = event;

  /* Navigation (pages) */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match("/index.html"))
    );
    return;
  }

  /* Assets, audio, PDFs, JS, CSS */
  event.respondWith(
    caches.match(request).then((cached) => {
      return cached || fetch(request);
    })
  );
});
