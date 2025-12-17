/* eslint-disable no-undef */
/* global workbox */

importScripts(
  "https://storage.googleapis.com/workbox-cdn/releases/6.5.4/workbox-sw.js"
);

/* ===============================
   BASIC LIFECYCLE
   =============================== */
self.skipWaiting();

if (self.workbox) {
  workbox.clientsClaim();

  /* ===============================
     PRECACHE (AUTO GENERATED)
     =============================== */
  workbox.precaching.precacheAndRoute(
    self.__WB_MANIFEST || []
  );

  /* ===============================
     🔑 PRE-CACHE OFFLINE PAGE
     =============================== */
  workbox.precaching.precacheAndRoute([
    { url: "/offline.html", revision: "1" },
  ]);

  /* ===============================
     🔴 OFFLINE NAVIGATION FALLBACK
     (BEST PRACTICE FOR STATIC EXPORT)
     =============================== */
  workbox.routing.registerNavigationRoute(
    workbox.precaching.getCacheKeyForURL("/offline.html")
  );

  /* ===============================
     JS / CSS
     =============================== */
  workbox.routing.registerRoute(
    /\.(?:js|css)$/i,
    new workbox.strategies.StaleWhileRevalidate({
      cacheName: "static-resources",
    })
  );

  /* ===============================
     IMAGES
     =============================== */
  workbox.routing.registerRoute(
    /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
    new workbox.strategies.CacheFirst({
      cacheName: "images",
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 200,
          maxAgeSeconds: 60 * 60 * 24 * 30,
        }),
      ],
    })
  );

  /* ===============================
     FONTS
     =============================== */
  workbox.routing.registerRoute(
    /\.(?:woff|woff2|ttf|otf)$/i,
    new workbox.strategies.CacheFirst({
      cacheName: "fonts",
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 30,
          maxAgeSeconds: 60 * 60 * 24 * 365,
        }),
      ],
    })
  );

  /* ===============================
     🎧 AUDIO FILES
     =============================== */
  workbox.routing.registerRoute(
    /\.(?:mp3|wav|ogg)$/i,
    new workbox.strategies.CacheFirst({
      cacheName: "audio",
      plugins: [
        new workbox.rangeRequests.RangeRequestsPlugin(),
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24 * 365,
        }),
      ],
    })
  );

  /* ===============================
     📄 PDFs & DATA FILES
     =============================== */
  workbox.routing.registerRoute(
    /\.(?:pdf|json|xml|csv)$/i,
    new workbox.strategies.CacheFirst({
      cacheName: "documents",
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24 * 365,
        }),
      ],
    })
  );
}
