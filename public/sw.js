
/* ============================================================
   Vajasaneya Sandhya
   Production Service Worker
   ------------------------------------------------------------
   Features:
   - Offline caching
   - Dynamic cache version
   - Next.js navigation support
   - Static asset caching
   - Firebase/API protection
   - Sandhya notifications
   - Reminder storage using IndexedDB
   - Service Worker messaging
   - Notification click handling
   - Automatic old-cache cleanup
   ============================================================ */

"use strict";

/* ============================================================
   CONFIGURATION
   ============================================================ */

// Version = deploy (build) సమయం, register చేసేటప్పుడు ?v= గా వస్తుంది.
// ముందు ఇది new Date() (worker మొదలైన గంట) — browser worker ని ఆపి మళ్ళీ మొదలుపెట్టిన
// ప్రతిసారీ cache పేరు మారిపోయి, offline లో పాత pages దొరకకపోయేవి.
const BUILD_TIME =
  (new URL(self.location.href).searchParams.get("v") || "v1")
    .replace(/[^0-9A-Za-z]/g, "")
    .slice(0, 14);

const CACHE_NAME =
  `vajasaneya-${BUILD_TIME}`;

const OFFLINE_URL =
  "/offline.html";

const REMINDER_DB =
  "vajasaneya-reminders";

const REMINDER_STORE =
  "reminders";

/* ============================================================
   PRECACHE
   ============================================================ */

const PRECACHE = [
  "/",
  OFFLINE_URL,
  "/manifest.json",

  "/icons/logo-192x192.png",
  "/icons/logo-512x512.png",
];

/* ============================================================
   APP ROUTES
   ============================================================ */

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

/* ============================================================
   INSTALL
   ============================================================ */

self.addEventListener(
  "install",
  (event) => {
    console.log(
      "[VSV SW] Installing:",
      CACHE_NAME
    );

    /*
     * Activate new version immediately.
     */
    self.skipWaiting();

    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then((cache) =>
          cache.addAll(
            PRECACHE
          )
        )
        .catch((error) => {
          console.error(
            "[VSV SW] Precache failed:",
            error
          );
        })
    );
  }
);

/* ============================================================
   ACTIVATE
   ============================================================ */

self.addEventListener(
  "activate",
  (event) => {
    event.waitUntil(
      (async () => {
        console.log(
          "[VSV SW] Activating:",
          CACHE_NAME
        );

        /*
         * Delete old Vajasaneya caches.
         */
        const cacheKeys =
          await caches.keys();

        await Promise.all(
          cacheKeys
            .filter(
              (key) =>
                key.startsWith(
                  "vajasaneya-"
                ) &&
                key !==
                  CACHE_NAME
            )
            .map((key) =>
              caches.delete(
                key
              )
            )
        );

        /*
         * Take control of existing tabs.
         */
        await self.clients.claim();

        /*
         * Tell open applications
         * that a new SW is active.
         */
        const clients =
          await self.clients.matchAll(
            {
              type: "window",
              includeUncontrolled:
                true,
            }
          );

        clients.forEach(
          (client) => {
            client.postMessage({
              type:
                "SW_UPDATED",

              cacheName:
                CACHE_NAME,
            });
          }
        );

        /*
         * Check stored reminders.
         */
        await processStoredReminders();
      })()
    );
  }
);

/* ============================================================
   MESSAGE HANDLER
   ============================================================ */

self.addEventListener(
  "message",
  (event) => {
    const data =
      event.data;

    if (!data?.type) {
      return;
    }

    switch (data.type) {
      /* ------------------------------------------------------ */
      /* Cache complete application                            */
      /* ------------------------------------------------------ */

      case "CACHE_APP":
        event.waitUntil(
          cacheApplication(
            event
          )
        );
        break;

      /* ------------------------------------------------------ */
      /* Show notification                                      */
      /* ------------------------------------------------------ */

      case "SHOW_NOTIFICATION":
        event.waitUntil(
          handleShowNotification(
            data.payload
          )
        );
        break;

      /* ------------------------------------------------------ */
      /* Schedule reminder                                     */
      /* ------------------------------------------------------ */

      case "SCHEDULE_REMINDER":
        event.waitUntil(
          handleScheduleReminder(
            data.payload
          )
        );
        break;

      /* ------------------------------------------------------ */
      /* Cancel reminder                                       */
      /* ------------------------------------------------------ */

      case "CANCEL_REMINDER":
        event.waitUntil(
          handleCancelReminder(
            data.payload?.id
          )
        );
        break;

      /* ------------------------------------------------------ */
      /* Force update                                          */
      /* ------------------------------------------------------ */

      case "SKIP_WAITING":
        self.skipWaiting();
        break;

      default:
        console.warn(
          "[VSV SW] Unknown message:",
          data.type
        );
    }
  }
);

/* ============================================================
   FETCH
   ============================================================ */

self.addEventListener(
  "fetch",
  (event) => {
    const request =
      event.request;

    /*
     * Only GET requests.
     */
    if (
      request.method !==
      "GET"
    ) {
      return;
    }

    const url =
      new URL(
        request.url
      );

    /*
     * Only same-origin.
     */
    if (
      url.origin !==
      self.location.origin
    ) {
      return;
    }

    /* -------------------------------------------------------- */
    /* Never cache Firebase                                    */
    /* -------------------------------------------------------- */

    if (
      url.hostname.includes(
        "firebaseio.com"
      ) ||
      url.hostname.includes(
        "firebase.com"
      ) ||
      url.hostname.includes(
        "firebasestorage.app"
      ) ||
      url.hostname.includes(
        "googleapis.com"
      ) ||
      url.hostname.includes(
        "gstatic.com"
      )
    ) {
      return;
    }

    /* -------------------------------------------------------- */
    /* Never cache API routes                                  */
    /* -------------------------------------------------------- */

    if (
      url.pathname.startsWith(
        "/api/"
      )
    ) {
      event.respondWith(
        fetch(request)
      );

      return;
    }

    /* -------------------------------------------------------- */
    /* Audio                                                  */
    /* -------------------------------------------------------- */

    if (
      request.destination ===
        "audio" ||
      url.pathname.endsWith(
        ".mp3"
      ) ||
      url.pathname.endsWith(
        ".wav"
      ) ||
      url.pathname.endsWith(
        ".ogg"
      )
    ) {
      event.respondWith(
        fetch(request)
      );

      return;
    }

    /* -------------------------------------------------------- */
    /* Navigation                                              */
    /* -------------------------------------------------------- */

    if (
      request.mode ===
      "navigate"
    ) {
      event.respondWith(
        handleNavigation(
          request
        )
      );

      return;
    }

    /* -------------------------------------------------------- */
    /* Static resources                                        */
    /* -------------------------------------------------------- */

    if (
      request.destination ===
        "image" ||
      request.destination ===
        "style" ||
      request.destination ===
        "font" ||
      url.pathname.startsWith(
        "/Fonts/"
      ) ||
      url.pathname.startsWith(
        "/icons/"
      ) ||
      url.pathname.startsWith(
        "/ritualsMantras/"
      )
    ) {
      event.respondWith(
        cacheFirst(
          request
        )
      );

      return;
    }

    /* -------------------------------------------------------- */
    /* Everything else                                         */
    /* -------------------------------------------------------- */

    event.respondWith(
      networkFirst(
        request
      )
    );
  }
);

/* ============================================================
   NAVIGATION
   ============================================================ */

async function handleNavigation(
  request
) {
  const cache =
    await caches.open(
      CACHE_NAME
    );

  try {
    const response =
      await fetch(
        request
      );

    /*
     * Cache successful
     * navigation response.
     */
    if (
      response &&
      response.ok
    ) {
      await cache.put(
        request,
        response.clone()
      );
    }

    return response;
  } catch {
    /*
     * Try exact page.
     */
    const cached =
      await cache.match(
        request
      );

    if (cached) {
      return cached;
    }

    /*
     * Try home.
     */
    const home =
      await cache.match(
        "/"
      );

    if (home) {
      return home;
    }

    /*
     * Offline page.
     */
    const offline =
      await cache.match(
        OFFLINE_URL
      );

    if (offline) {
      return offline;
    }

    /*
     * Last-resort response.
     */
    return new Response(
      "Offline",
      {
        status: 503,
        headers: {
          "Content-Type":
            "text/plain",
        },
      }
    );
  }
}

/* ============================================================
   CACHE FIRST
   ============================================================ */

async function cacheFirst(
  request
) {
  const cache =
    await caches.open(
      CACHE_NAME
    );

  const cached =
    await cache.match(
      request
    );

  if (cached) {
    return cached;
  }

  try {
    const response =
      await fetch(
        request
      );

    if (
      response &&
      response.ok
    ) {
      await cache.put(
        request,
        response.clone()
      );
    }

    return response;
  } catch {
    return (
      (await cache.match(
        OFFLINE_URL
      )) ||
      new Response(
        "Offline",
        {
          status: 503,
        }
      )
    );
  }
}

/* ============================================================
   NETWORK FIRST
   ============================================================ */

async function networkFirst(
  request
) {
  const cache =
    await caches.open(
      CACHE_NAME
    );

  try {
    const response =
      await fetch(
        request
      );

    if (
      response &&
      response.ok
    ) {
      await cache.put(
        request,
        response.clone()
      );
    }

    return response;
  } catch {
    const cached =
      await cache.match(
        request
      );

    if (cached) {
      return cached;
    }

    return (
      (await cache.match(
        OFFLINE_URL
      )) ||
      new Response(
        "Offline",
        {
          status: 503,
        }
      )
    );
  }
}

/* ============================================================
   CACHE COMPLETE APPLICATION
   ============================================================ */

async function cacheApplication(
  event
) {
  const cache =
    await caches.open(
      CACHE_NAME
    );

  const urls = [
    ...new Set([
      ...PRECACHE,
      ...APP_ROUTES,
    ]),
  ];

  await Promise.all(
    urls.map(
      async (url) => {
        try {
          await cache.add(
            url
          );
        } catch (error) {
          console.warn(
            "[VSV SW] Unable to cache:",
            url
          );
        }
      }
    )
  );

  event.source?.postMessage({
    type:
      "APP_CACHED",

    cacheName:
      CACHE_NAME,
  });
}

/* ============================================================
   NOTIFICATION
   ============================================================ */

async function handleShowNotification(
  payload
) {
  if (!payload) {
    return;
  }

  const title =
    payload.title ||
    "సంధ్యావందనం";

  const options = {
    body:
      payload.body ||
      "సంధ్యావందన సమయం సమీపిస్తోంది 🙏",

    icon:
      payload.icon ||
      "/icons/logo-192x192.png",

    badge:
      payload.badge ||
      "/icons/logo-192x192.png",

    tag:
      payload.tag ||
      "vsv-sandhya",

    renotify: false,

    requireInteraction:
      false,

    timestamp:
      Date.now(),

    data: {
      url:
        payload.url ||
        "/",
    },

    actions: [
      {
        action:
          "open",
        title:
          "తెరవండి",
      },
    ],
  };

  try {
    await self.registration.showNotification(
      title,
      options
    );

    console.log(
      "[VSV SW] Notification shown:",
      title
    );
  } catch (error) {
    console.error(
      "[VSV SW] Notification failed:",
      error
    );
  }
}

/* ============================================================
   INDEXED DB
   ============================================================ */

function openReminderDB() {
  return new Promise(
    (resolve, reject) => {
      const request =
        indexedDB.open(
          REMINDER_DB,
          1
        );

      request.onupgradeneeded =
        () => {
          const db =
            request.result;

          if (
            !db.objectStoreNames.contains(
              REMINDER_STORE
            )
          ) {
            db.createObjectStore(
              REMINDER_STORE,
              {
                keyPath: "id",
              }
            );
          }
        };

      request.onsuccess =
        () => {
          resolve(
            request.result
          );
        };

      request.onerror =
        () => {
          reject(
            request.error
          );
        };
    }
  );
}

/* ============================================================
   SAVE REMINDER
   ============================================================ */

async function saveReminder(
  reminder
) {
  const db =
    await openReminderDB();

  return new Promise(
    (resolve, reject) => {
      const transaction =
        db.transaction(
          REMINDER_STORE,
          "readwrite"
        );

      const store =
        transaction.objectStore(
          REMINDER_STORE
        );

      store.put(
        reminder
      );

      transaction.oncomplete =
        () => {
          db.close();
          resolve(true);
        };

      transaction.onerror =
        () => {
          db.close();
          reject(
            transaction.error
          );
        };
    }
  );
}

/* ============================================================
   GET REMINDER
   ============================================================ */

async function getReminder(
  id
) {
  const db =
    await openReminderDB();

  return new Promise(
    (resolve, reject) => {
      const transaction =
        db.transaction(
          REMINDER_STORE,
          "readonly"
        );

      const store =
        transaction.objectStore(
          REMINDER_STORE
        );

      const request =
        store.get(id);

      request.onsuccess =
        () => {
          db.close();
          resolve(
            request.result
          );
        };

      request.onerror =
        () => {
          db.close();
          reject(
            request.error
          );
        };
    }
  );
}

/* ============================================================
   DELETE REMINDER
   ============================================================ */

async function deleteReminder(
  id
) {
  const db =
    await openReminderDB();

  return new Promise(
    (resolve, reject) => {
      const transaction =
        db.transaction(
          REMINDER_STORE,
          "readwrite"
        );

      const store =
        transaction.objectStore(
          REMINDER_STORE
        );

      store.delete(id);

      transaction.oncomplete =
        () => {
          db.close();
          resolve(true);
        };

      transaction.onerror =
        () => {
          db.close();
          reject(
            transaction.error
          );
        };
    }
  );
}

/* ============================================================
   SCHEDULE REMINDER
   ============================================================ */

async function handleScheduleReminder(
  payload
) {
  if (!payload?.id) {
    return;
  }

  if (
    !Number.isFinite(
      payload.scheduledAt
    )
  ) {
    console.warn(
      "[VSV SW] Invalid reminder time"
    );

    return;
  }

  const reminder = {
    id:
      payload.id,

    title:
      payload.title ||
      "సంధ్యావందనం",

    body:
      payload.body ||
      "సంధ్యావందన సమయం సమీపిస్తోంది 🙏",

    scheduledAt:
      payload.scheduledAt,

    createdAt:
      Date.now(),

    shown:
      false,
  };

  try {
    await saveReminder(
      reminder
    );

    console.log(
      "[VSV SW] Reminder saved:",
      reminder.id,
      new Date(
        reminder.scheduledAt
      ).toString()
    );

    /*
     * If it is already due,
     * process immediately.
     */
    if (
      reminder.scheduledAt <=
      Date.now()
    ) {
      await processReminder(
        reminder
      );
    }
  } catch (error) {
    console.error(
      "[VSV SW] Unable to save reminder:",
      error
    );
  }
}

/* ============================================================
   CANCEL REMINDER
   ============================================================ */

async function handleCancelReminder(
  id
) {
  if (!id) {
    return;
  }

  try {
    await deleteReminder(
      id
    );

    console.log(
      "[VSV SW] Reminder cancelled:",
      id
    );
  } catch (error) {
    console.error(
      "[VSV SW] Unable to cancel reminder:",
      error
    );
  }
}

/* ============================================================
   PROCESS STORED REMINDERS
   ============================================================ */

async function processStoredReminders() {
  /*
   * IndexedDB cursor.
   */
  try {
    const db =
      await openReminderDB();

    const reminders =
      await new Promise(
        (resolve, reject) => {
          const transaction =
            db.transaction(
              REMINDER_STORE,
              "readonly"
            );

          const store =
            transaction.objectStore(
              REMINDER_STORE
            );

          const request =
            store.getAll();

          request.onsuccess =
            () => {
              resolve(
                request.result ||
                  []
              );
            };

          request.onerror =
            () => {
              reject(
                request.error
              );
            };
        }
      );

    db.close();

    for (
      const reminder of
      reminders
    ) {
      /*
       * Remove very old reminders.
       */
      if (
        reminder.scheduledAt <
        Date.now() -
          24 *
            60 *
            60 *
            1000
      ) {
        await deleteReminder(
          reminder.id
        );

        continue;
      }

      /*
       * Process due reminders.
       */
      if (
        reminder.scheduledAt <=
        Date.now()
      ) {
        await processReminder(
          reminder
        );
      }
    }
  } catch (error) {
    console.error(
      "[VSV SW] Reminder processing failed:",
      error
    );
  }
}

/* ============================================================
   PROCESS SINGLE REMINDER
   ============================================================ */

async function processReminder(
  reminder
) {
  if (
    !reminder ||
    reminder.shown
  ) {
    return;
  }

  try {
    await self.registration.showNotification(
      reminder.title,
      {
        body:
          reminder.body,

        icon:
          "/icons/logo-192x192.png",

        badge:
          "/icons/logo-192x192.png",

        tag:
          `vsv-${reminder.id}`,

        renotify:
          false,

        data: {
          url: "/",
          reminderId:
            reminder.id,
        },

        actions: [
          {
            action:
              "open",
            title:
              "సంధ్యావందనం తెరవండి",
          },
        ],
      }
    );

    reminder.shown =
      true;

    await saveReminder(
      reminder
    );

    /*
     * Remove after successful
     * notification.
     */
    await deleteReminder(
      reminder.id
    );

    console.log(
      "[VSV SW] Reminder delivered:",
      reminder.id
    );
  } catch (error) {
    console.error(
      "[VSV SW] Reminder delivery failed:",
      error
    );
  }
}

/* ============================================================
   NOTIFICATION CLICK
   ============================================================ */

self.addEventListener(
  "notificationclick",
  (event) => {
    event.notification.close();

    const url =
      event.notification
        ?.data?.url ||
      "/";

    event.waitUntil(
      (async () => {
        const clientList =
          await self.clients.matchAll(
            {
              type: "window",
              includeUncontrolled:
                true,
            }
          );

        /*
         * Focus existing app.
         */
        for (
          const client of
          clientList
        ) {
          if (
            "focus" in
            client
          ) {
            try {
              await client.navigate(
                url
              );
            } catch {
              // Ignore navigation failure.
            }

            return client.focus();
          }
        }

        /*
         * Open application.
         */
        if (
          self.clients.openWindow
        ) {
          return self.clients.openWindow(
            url
          );
        }
      })()
    );
  }
);

/* ============================================================
   NOTIFICATION CLOSE
   ============================================================ */

self.addEventListener(
  "notificationclose",
  (event) => {
    console.log(
      "[VSV SW] Notification closed"
    );
  }
);

/* ============================================================
   PERIODIC BACKGROUND SYNC
   ------------------------------------------------------------
   Supported browsers may use this to check reminders.
   It is NOT guaranteed and is only an enhancement.
   ============================================================ */

self.addEventListener(
  "periodicsync",
  (event) => {
    if (
      event.tag ===
      "vsv-sandhya-reminders"
    ) {
      event.waitUntil(
        processStoredReminders()
      );
    }
  }
);

/* ============================================================
   SYNC
   ============================================================ */

self.addEventListener(
  "sync",
  (event) => {
    if (
      event.tag ===
      "vsv-sandhya-reminders"
    ) {
      event.waitUntil(
        processStoredReminders()
      );
    }
  }
);

console.log(
  "[VSV SW] Loaded:",
  CACHE_NAME
);
