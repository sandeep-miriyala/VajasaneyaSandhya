
"use client";

import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";

import { calcForDate } from "@/components/PanchangaCard";
import { SunriseIcon, SunIcon, SunsetIcon, ClockIcon, AlertIcon } from "@yuktishaalaa/yuktai/icons";

/** వరుసల్లో కనిపించే icons (YuktAI). notification text లో మాత్రం emoji ఉంటుంది. */
const SANDHYA_ICON = { morning: SunriseIcon, midday: SunIcon, evening: SunsetIcon } as const;
import { useServiceWorker } from "@/hooks/useServiceWorker";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type LocationProp = {
  lat: number;
  lng: number;
  city?: string;
} | null;

type SandhyaKey =
  | "morning"
  | "midday"
  | "evening";

interface ReminderPrefs {
  morning: boolean;
  midday: boolean;
  evening: boolean;
}

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const STORAGE_KEY =
  "vsv_sandhya_reminders";

const NOTIFIED_LOG_KEY =
  "vsv_notified_today_log";

const REMINDER_LEAD_MIN = 15;

const CHECK_INTERVAL_MS = 30_000;

const DEFAULT_PREFS: ReminderPrefs = {
  morning: false,
  midday: false,
  evening: false,
};

const SANDHYA_META: Record<
  SandhyaKey,
  {
    label: string;
    icon: string;
    message: string;
  }
> = {
  morning: {
    label: "ప్రాతః సంధ్య",
    icon: "🌅",
    message:
      "ప్రాతః సంధ్యావందనానికి 15 నిమిషాలు మిగిలింది 🙏",
  },

  midday: {
    label: "మాధ్యాహ్నిక సంధ్య",
    icon: "☀️",
    message:
      "మాధ్యాహ్నిక సంధ్యావందనానికి 15 నిమిషాలు మిగిలింది 🙏",
  },

  evening: {
    label: "సాయంత్ర సంధ్య",
    icon: "🌇",
    message:
      "సాయంత్ర సంధ్యావందనానికి 15 నిమిషాలు మిగిలింది 🙏",
  },
};

/* -------------------------------------------------------------------------- */
/* Storage                                                                    */
/* -------------------------------------------------------------------------- */

function loadPrefs(): ReminderPrefs {
  if (typeof window === "undefined") {
    return DEFAULT_PREFS;
  }

  try {
    const raw =
      localStorage.getItem(
        STORAGE_KEY
      );

    if (!raw) {
      return DEFAULT_PREFS;
    }

    const parsed =
      JSON.parse(raw);

    return {
      morning: Boolean(
        parsed?.morning
      ),
      midday: Boolean(
        parsed?.midday
      ),
      evening: Boolean(
        parsed?.evening
      ),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(
  prefs: ReminderPrefs
) {
  if (
    typeof window === "undefined"
  ) {
    return;
  }

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(prefs)
    );
  } catch {
    // Ignore storage errors.
  }
}

/* -------------------------------------------------------------------------- */
/* Date helpers                                                               */
/* -------------------------------------------------------------------------- */

function getLocalDateKey(
  date = new Date()
): string {
  const year =
    date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatTime(
  date: Date
): string {
  return date.toLocaleTimeString(
    [],
    {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }
  );
}

/* -------------------------------------------------------------------------- */
/* Panchanga parsing                                                          */
/* -------------------------------------------------------------------------- */

function parseDecimalOrTimeString(
  value: unknown,
  defaultHour: number
): number {
  if (
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    return value;
  }

  if (
    typeof value === "string"
  ) {
    const match =
      value.match(
        /(\d{1,2}):(\d{1,2})/
      );

    if (match) {
      const hours =
        Number.parseInt(
          match[1],
          10
        );

      const minutes =
        Number.parseInt(
          match[2],
          10
        );

      if (
        Number.isFinite(hours) &&
        Number.isFinite(minutes) &&
        minutes >= 0 &&
        minutes < 60
      ) {
        return (
          hours +
          minutes / 60
        );
      }
    }

    const decimal =
      Number.parseFloat(value);

    if (
      Number.isFinite(decimal)
    ) {
      return decimal;
    }
  }

  return defaultHour;
}

/* -------------------------------------------------------------------------- */
/* Calculate today's Sandhya times                                           */
/* -------------------------------------------------------------------------- */

function computeSandhyaTimes(
  location?: LocationProp
): Record<
  SandhyaKey,
  Date
> {
  const today =
    new Date();

  let sunriseHour = 6;
  let sunsetHour = 18;

  try {
    const p =
      calcForDate(
        today,
        location?.lat,
        location?.lng
      ) as any;

    if (p) {
      sunriseHour =
        parseDecimalOrTimeString(
          p.srH ??
            p.sunrise,
          6
        );

      sunsetHour =
        parseDecimalOrTimeString(
          p.ssH ??
            p.sunset,
          18
        );
    }
  } catch (error) {
    console.warn(
      "Using fallback Sandhya times.",
      error
    );
  }

  const toDate = (
    decimalHour: number
  ) => {
    const date =
      new Date(today);

    let hours =
      Math.floor(
        decimalHour
      );

    let minutes =
      Math.round(
        (decimalHour -
          hours) *
          60
      );

    if (minutes >= 60) {
      hours += 1;
      minutes = 0;
    }

    date.setHours(
      hours,
      minutes,
      0,
      0
    );

    return date;
  };

  return {
    morning:
      toDate(
        sunriseHour
      ),

    midday:
      toDate(
        (sunriseHour +
          sunsetHour) /
          2
      ),

    evening:
      toDate(
        sunsetHour
      ),
  };
}

/* -------------------------------------------------------------------------- */
/* Notification log                                                           */
/* -------------------------------------------------------------------------- */

function loadNotificationLog(): Record<
  string,
  boolean
> {
  if (
    typeof window === "undefined"
  ) {
    return {};
  }

  try {
    const raw =
      localStorage.getItem(
        NOTIFIED_LOG_KEY
      );

    if (!raw) {
      return {};
    }

    const parsed =
      JSON.parse(raw);

    if (
      parsed &&
      typeof parsed === "object"
    ) {
      return parsed;
    }

    return {};
  } catch {
    return {};
  }
}

function saveNotificationLog(
  log: Record<
    string,
    boolean
  >
) {
  try {
    localStorage.setItem(
      NOTIFIED_LOG_KEY,
      JSON.stringify(log)
    );
  } catch {
    // Ignore storage errors.
  }
}

function cleanupNotificationLog(
  log: Record<
    string,
    boolean
  >
) {
  const today =
    getLocalDateKey();

  const cleaned: Record<
    string,
    boolean
  > = {};

  Object.keys(log).forEach(
    (key) => {
      if (
        key.startsWith(
          today
        )
      ) {
        cleaned[key] =
          true;
      }
    }
  );

  return cleaned;
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function SandhyaReminderCard({
  location,
}: {
  location?: LocationProp;
}) {
  const [
    prefs,
    setPrefs,
  ] = useState<ReminderPrefs>(
    DEFAULT_PREFS
  );

  const [
    permissionState,
    setPermissionState,
  ] = useState<
    NotificationPermission |
      "unsupported"
  >("default");

  /* Service Worker */
  const {
    status:
      serviceWorkerStatus,

    showNotification,

    scheduleReminder,

    cancelReminder,
  } =
    useServiceWorker(
      "/sw.js"
    );

  const intervalRef =
    useRef<
      ReturnType<
        typeof setInterval
      > | null
    >(null);

  const notificationLockRef =
    useRef<
      Set<string>
    >(new Set());

  /* ---------------------------------------------------------------------- */
  /* Load preferences + permission                                          */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    setPrefs(
      loadPrefs()
    );

    if (
      typeof window !==
        "undefined" &&
      "Notification" in
        window
    ) {
      setPermissionState(
        Notification.permission
      );
    } else {
      setPermissionState(
        "unsupported"
      );
    }
  }, []);

  /* ---------------------------------------------------------------------- */
  /* Calculate times                                                         */
  /* ---------------------------------------------------------------------- */

  const sandhyaTimes =
    useMemo(
      () =>
        computeSandhyaTimes(
          location
        ),
      [
        location?.lat,
        location?.lng,
      ]
    );

  /* ---------------------------------------------------------------------- */
  /* Trigger notification                                                    */
  /* ---------------------------------------------------------------------- */

  const triggerNotification =
    useCallback(
      async (
        key: SandhyaKey
      ) => {
        const meta =
          SANDHYA_META[key];

        const title =
          `${meta.icon} ${meta.label}`;

        /*
         * Prefer Service Worker.
         */
        if (
          serviceWorkerStatus ===
          "registered"
        ) {
          const success =
            await showNotification(
              {
                title,
                body:
                  meta.message,
                icon:
                  "/icons/icon-192x192.png",
                badge:
                  "/icons/icon-192x192.png",
                tag:
                  `vsv-sandhya-${key}`,
              }
            );

          if (success) {
            return true;
          }
        }

        /*
         * Browser fallback.
         */
        if (
          "Notification" in
            window &&
          Notification.permission ===
            "granted"
        ) {
          new Notification(
            title,
            {
              body:
                meta.message,
              icon:
                "/icons/icon-192x192.png",
            }
          );

          return true;
        }

        return false;
      },
      [
        serviceWorkerStatus,
        showNotification,
      ]
    );

  /* ---------------------------------------------------------------------- */
  /* Check reminders                                                        */
  /* ---------------------------------------------------------------------- */

  const checkAndTriggerReminders =
    useCallback(
      async () => {
        if (
          permissionState !==
          "granted"
        ) {
          return;
        }

        const now =
          new Date();

        const todayKey =
          getLocalDateKey(
            now
          );

        let notifiedLog =
          loadNotificationLog();

        notifiedLog =
          cleanupNotificationLog(
            notifiedLog
          );

        for (
          const key of Object.keys(
            prefs
          ) as SandhyaKey[]
        ) {
          if (!prefs[key]) {
            continue;
          }

          const targetTime =
            sandhyaTimes[key];

          if (!targetTime) {
            continue;
          }

          const reminderTime =
            new Date(
              targetTime.getTime() -
                REMINDER_LEAD_MIN *
                  60 *
                  1000
            );

          const logKey =
            `${todayKey}_${key}`;

          /*
           * Prevent concurrent
           * duplicate notifications.
           */
          if (
            notificationLockRef.current.has(
              logKey
            )
          ) {
            continue;
          }

          /*
           * 15-minute window.
           */
          if (
            now >=
              reminderTime &&
            now <
              targetTime &&
            !notifiedLog[
              logKey
            ]
          ) {
            notificationLockRef.current.add(
              logKey
            );

            try {
              const success =
                await triggerNotification(
                  key
                );

              if (success) {
                notifiedLog[
                  logKey
                ] = true;

                saveNotificationLog(
                  notifiedLog
                );
              }
            } finally {
              notificationLockRef.current.delete(
                logKey
              );
            }
          }
        }
      },
      [
        prefs,
        sandhyaTimes,
        permissionState,
        triggerNotification,
      ]
    );

  /* ---------------------------------------------------------------------- */
  /* Start interval                                                         */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (
      intervalRef.current
    ) {
      clearInterval(
        intervalRef.current
      );

      intervalRef.current =
        null;
    }

    if (
      permissionState !==
      "granted"
    ) {
      return;
    }

    /*
     * Check immediately.
     */
    checkAndTriggerReminders();

    /*
     * Check every 30 seconds.
     */
    intervalRef.current =
      setInterval(
        checkAndTriggerReminders,
        CHECK_INTERVAL_MS
      );

    return () => {
      if (
        intervalRef.current
      ) {
        clearInterval(
          intervalRef.current
        );

        intervalRef.current =
          null;
      }
    };
  }, [
    permissionState,
    checkAndTriggerReminders,
  ]);

  /* ---------------------------------------------------------------------- */
  /* Schedule reminders through SW                                          */
  /* ---------------------------------------------------------------------- */

  const scheduleSandhyaReminders =
    useCallback(
      async () => {
        if (
          serviceWorkerStatus !==
          "registered"
        ) {
          return;
        }

        for (
          const key of Object.keys(
            prefs
          ) as SandhyaKey[]
        ) {
          const id =
            `sandhya-${key}`;

          if (!prefs[key]) {
            await cancelReminder(
              id
            );

            continue;
          }

          const target =
            sandhyaTimes[key];

          const reminderAt =
            target.getTime() -
            REMINDER_LEAD_MIN *
              60 *
              1000;

          /*
           * Don't schedule a
           * reminder already in
           * the past.
           */
          if (
            reminderAt <=
            Date.now()
          ) {
            continue;
          }

          const meta =
            SANDHYA_META[key];

          await scheduleReminder(
            {
              id,
              title:
                `${meta.icon} ${meta.label}`,
              body:
                meta.message,
              scheduledAt:
                reminderAt,
            }
          );
        }
      },
      [
        prefs,
        sandhyaTimes,
        serviceWorkerStatus,
        scheduleReminder,
        cancelReminder,
      ]
    );

  useEffect(() => {
    if (
      serviceWorkerStatus ===
      "registered"
    ) {
      scheduleSandhyaReminders();
    }
  }, [
    serviceWorkerStatus,
    scheduleSandhyaReminders,
  ]);

  /* ---------------------------------------------------------------------- */
  /* Toggle                                                                  */
  /* ---------------------------------------------------------------------- */

  const toggle =
    useCallback(
      async (
        key: SandhyaKey
      ) => {
        const currentlyEnabled =
          prefs[key];

        /*
         * Request permission
         * only when enabling.
         */
        if (
          !currentlyEnabled &&
          permissionState ===
            "default"
        ) {
          if (
            !(
              "Notification" in
              window
            )
          ) {
            setPermissionState(
              "unsupported"
            );

            return;
          }

          const result =
            await Notification.requestPermission();

          setPermissionState(
            result
          );

          if (
            result !==
            "granted"
          ) {
            return;
          }
        }

        /*
         * Permission denied.
         */
        if (
          permissionState ===
          "denied"
        ) {
          return;
        }

        const next: ReminderPrefs =
          {
            ...prefs,
            [key]:
              !currentlyEnabled,
          };

        setPrefs(next);
        savePrefs(next);
      },
      [
        prefs,
        permissionState,
      ]
    );

  /* ---------------------------------------------------------------------- */
  /* UI state                                                                */
  /* ---------------------------------------------------------------------- */

  const isDisabled =
    permissionState ===
      "unsupported" ||
    permissionState ===
      "denied";

  /* ---------------------------------------------------------------------- */
  /* Render                                                                  */
  /* ---------------------------------------------------------------------- */

  return (
    <div
      className="content-surface"
      aria-labelledby="reminder-card-title"
      style={{
        borderRadius: 20,
        padding:
          "1.1rem 1.25rem",
        boxShadow:
          "0 4px 16px var(--shadow)",
        border:
          "1px solid var(--border-color)",
      }}
    >
      <h2
        id="reminder-card-title"
        style={{
          color:
            "var(--nav-bg)",
          fontWeight: 800,
          fontSize:
            "1.05rem",
          margin:
            "0 0 .3rem",
        }}
      >
        సంధ్యావందన గుర్తు
      </h2>

      <p
        style={{
          color:
            "var(--text-muted)",
          fontSize:
            ".85rem",
          margin:
            "0 0 1rem",
          lineHeight: 1.5,
        }}
      >
        సంధ్యా సమయానికి{" "}
        {REMINDER_LEAD_MIN}{" "}
        నిమిషాల ముందు
        మీకు గుర్తు చేస్తాము.
      </p>

      {location?.city && (
        <p
          style={{
            color:
              "var(--text-muted)",
            fontSize:
              ".78rem",
            margin:
              "0 0 .8rem",
          }}
        >
          📍{" "}
          {location.city}
        </p>
      )}

      {permissionState ===
        "unsupported" && (
        <p
          role="alert"
          style={{
            color:
              "var(--error)",
            fontSize:
              ".9rem",
            margin:
              "0 0 .7rem",
          }}
        >
          ⚠️ మీ బ్రౌజర్‌లో
          నోటిఫికేషన్
          సదుపాయం లేదు.
        </p>
      )}

      {permissionState ===
        "denied" && (
        <p
          role="alert"
          style={{
            color:
              "var(--error)",
            fontSize:
              ".9rem",
            margin:
              "0 0 .7rem",
            lineHeight: 1.5,
          }}
        >
          ⚠️ నోటిఫికేషన్
          అనుమతి
          నిరాకరించబడింది.
          బ్రౌజర్ Settings లో
          Notifications ను
          Allow చేయండి.
        </p>
      )}

      <div
        className="flex flex-col gap-2.5"
        role="group"
        aria-labelledby="reminder-card-title"
      >
        {(
          Object.keys(
            SANDHYA_META
          ) as SandhyaKey[]
        ).map((key) => {
          const meta =
            SANDHYA_META[key];

          const enabled =
            prefs[key];

          const time =
            sandhyaTimes[key];

          return (
            <button
              key={key}
              type="button"
              onClick={() =>
                toggle(key)
              }
              disabled={
                isDisabled
              }
              aria-pressed={
                enabled
              }
              aria-label={`${meta.label} ${
                enabled
                  ? "ఆన్"
                  : "ఆఫ్"
              }`}
              className="flex items-center justify-between w-full rounded-2xl"
              style={{
                padding:
                  ".9rem 1.05rem",
                minHeight: 70,
                background:
                  enabled
                    ? "color-mix(in srgb, var(--nav-active-bg) 15%, transparent)"
                    : "var(--bg-subtle)",
                border:
                  enabled
                    ? "2px solid var(--nav-active-bg)"
                    : "1.5px solid var(--border-color)",
                cursor:
                  isDisabled
                    ? "not-allowed"
                    : "pointer",
                opacity:
                  isDisabled
                    ? 0.5
                    : 1,
                textAlign:
                  "left",
              }}
            >
              <span className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  style={{
                    fontSize:
                      "1.55rem",
                  }}
                >
                  {(() => {
                    const I = SANDHYA_ICON[key as keyof typeof SANDHYA_ICON];
                    return I ? <I size={26} /> : meta.icon;
                  })()}
                </span>

                <span>
                  <span
                    style={{
                      display:
                        "block",
                      color:
                        "var(--text-main)",
                      fontWeight: 700,
                      fontSize:
                        "1rem",
                    }}
                  >
                    {
                      meta.label
                    }
                  </span>

                  <span
                    style={{
                      display:
                        "block",
                      color:
                        "var(--text-muted)",
                      fontSize:
                        ".78rem",
                      marginTop:
                        ".2rem",
                    }}
                  >
                    <ClockIcon size={13} style={{ verticalAlign: "-2px" }} />{" "}
                    {formatTime(
                      time
                    )}
                  </span>
                </span>
              </span>

              <span
                style={{
                  fontWeight: 800,
                  fontSize:
                    ".85rem",
                  padding:
                    ".4rem .8rem",
                  borderRadius:
                    999,
                  background:
                    enabled
                      ? "var(--nav-active-bg)"
                      : "var(--border-color)",
                  color:
                    enabled
                      ? "var(--nav-active-fg)"
                      : "var(--text-onNav)",
                  whiteSpace:
                    "nowrap",
                }}
              >
                {enabled
                  ? "ఆన్ ✓"
                  : "ఆఫ్"}
              </span>
            </button>
          );
        })}
      </div>

      <div
        style={{
          marginTop:
            ".85rem",
          paddingTop:
            ".7rem",
          borderTop:
            "1px solid var(--border-color)",
        }}
      >
        <p
          style={{
            color:
              "var(--text-muted)",
            fontSize:
              ".72rem",
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          💡 ఎంపిక చేసిన
          సంధ్యలకు మాత్రమే
          {REMINDER_LEAD_MIN}
          నిమిషాల ముందు
          గుర్తు వస్తుంది.
        </p>

        {serviceWorkerStatus ===
          "registered" && (
          <p
            style={{
              color:
                "var(--text-muted)",
              fontSize:
                ".68rem",
              margin:
                ".3rem 0 0",
            }}
          >
            ✓ నోటిఫికేషన్ సేవ
            సిద్ధంగా ఉంది
          </p>
        )}
      </div>
    </div>
  );
}

