const CACHE_NAME = "vajasaneya-runtime-v1";

/* ✅ ONLY CORE FILES */
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.json",
];

/* INSTALL */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

/* ACTIVATE */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

/* FETCH */
self.addEventListener("fetch", (event) => {
  const request = event.request;

  /* 🧭 HTML NAVIGATION (pages, navbar included) */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) =>
            cache.put(request, copy)
          );
          return response;
        })
        .catch(() =>
          caches.match(request).then((res) => res || caches.match("/offline.html"))
        )
    );
    return;
  }

  /* 🎧 AUDIO | 📄 PDF | 🖼️ IMAGE | JS | CSS */
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;

      return fetch(request).then((response) => {
        if (
          response &&
          response.status === 200 &&
          request.method === "GET" &&
          request.url.startsWith(self.location.origin)
        ) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) =>
            cache.put(request, copy)
          );
        }
        return response;
      });
    })
  );
});
