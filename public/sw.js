const CACHE_NAME = "vajasaneya-all-rituals-v1";

/* 🔑 FULL OFFLINE PRELOAD */
const PRECACHE_ASSETS = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.json",

  /* CORE PAGES */
  "/panchangamu.html",
  "/PravarForm.html",
  "/practicetracker.html",
  "/KshetraSankalpa.html",

  /* 🔱 ALL RITUAL MANTRAS (ADD ALL FILES HERE) */
  "/ritualsMantras/YajnavalkyaPrarthana.html",
  "/ritualsMantras/ApavitrahPavitra.html",
  "/ritualsMantras/PuranaAchamanam.html",
  "/ritualsMantras/Sankalpa.html",
  "/ritualsMantras/Pranayama.html",
  "/ritualsMantras/Marjana.html",
  "/ritualsMantras/ArghyaPradana.html",
  "/ritualsMantras/GayatriJapa.html",
  "/ritualsMantras/Upasthana.html",
  "/ritualsMantras/Samarpana.html",
];

/* INSTALL */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

/* ACTIVATE */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

/* FETCH */
self.addEventListener("fetch", (event) => {
  const request = event.request;

  /* HTML */
  if (request.mode === "navigate") {
    event.respondWith(
      caches.match(request).then(
        (cached) => cached || caches.match("/index.html")
      )
    );
    return;
  }

  /* ASSETS */
  event.respondWith(
    caches.match(request).then(
      (cached) => cached || fetch(request)
    )
  );
});