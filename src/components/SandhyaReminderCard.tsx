
"use client";

import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";

import { calcForDate } from "@/components/PanchangaCard";
import { SunriseIcon, SunIcon, SunsetIcon, InfoIcon, CheckIcon, ClockIcon } from "@yuktishaalaa/yuktai/icons";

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

export function computeSandhyaTimes(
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


  // వచ్చే సంధ్య (ఈరోజు ఇంకా రానిది) — ఆ వరుసకు ప్రత్యేక గుర్తు
  const nowMs = Date.now();
  const keys = Object.keys(SANDHYA_META) as SandhyaKey[];
  const nextKey = keys
    .filter((k) => sandhyaTimes[k] && sandhyaTimes[k].getTime() > nowMs)
    .sort((a, b) => sandhyaTimes[a].getTime() - sandhyaTimes[b].getTime())[0];
  const minsTo = (d: Date) => Math.max(0, Math.round((d.getTime() - nowMs) / 60000));
  const inLabel = (m: number) => (m < 60 ? `${m} నిమిషాల్లో` : `${Math.floor(m / 60)} గం ${m % 60} ని లో`);

  return (
    <div className="sr-card content-surface" aria-labelledby="reminder-card-title" data-own-size>
      <h2 id="reminder-card-title" className="sr-title">
        <ClockIcon size={20} /> సంధ్యావందన సమయాలు
      </h2>
      <p className="sr-sub">
        {location?.city ? `${location.city} · ` : ""}నొక్కితే, ఆ సంధ్యకు {REMINDER_LEAD_MIN} నిమిషాల ముందు గుర్తు వస్తుంది.
      </p>

      {(permissionState === "unsupported" || permissionState === "denied") && (
        <p className="sr-note" role="status">
          <InfoIcon size={16} />
          <span>
            {permissionState === "unsupported"
              ? "ఈ బ్రౌజర్‌లో గుర్తుల (notifications) సదుపాయం లేదు. సమయాలు మాత్రం ఇక్కడ చూడవచ్చు."
              : "గుర్తులు ఆపి ఉన్నాయి. కావాలంటే బ్రౌజర్ Settings → Notifications లో ఈ site కి Allow ఇవ్వండి. సమయాలు మాత్రం ఇక్కడ చూడవచ్చు."}
          </span>
        </p>
      )}

      <ul className="sr-list" aria-labelledby="reminder-card-title">
        {keys.map((key) => {
          const meta = SANDHYA_META[key];
          const enabled = prefs[key];
          const time = sandhyaTimes[key];
          const I = SANDHYA_ICON[key as keyof typeof SANDHYA_ICON];
          const isNext = key === nextKey;
          return (
            <li key={key} className={`sr-row sr-${key}${isNext ? " is-next" : ""}`}>
              <span className="sr-badge" aria-hidden="true">
                {I ? <I size={26} strokeWidth={2.2} /> : meta.icon}
              </span>
              <span className="sr-text">
                <span className="sr-name">
                  {meta.label}
                  {isNext && <span className="sr-next">తదుపరి · {inLabel(minsTo(time))}</span>}
                </span>
                <span className="sr-time">{formatTime(time)}</span>
              </span>
              <button
                type="button"
                className={`sr-switch${enabled ? " is-on" : ""}`}
                role="switch"
                aria-checked={enabled}
                aria-label={`${meta.label} గుర్తు`}
                onClick={() => toggle(key)}
                disabled={isDisabled}
                title={isDisabled ? "బ్రౌజర్‌లో notifications అనుమతి లేదు" : undefined}
              >
                <span className="sr-knob" aria-hidden="true" />
                <span className="sr-switch-text">{enabled ? "ఆన్" : "ఆఫ్"}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {serviceWorkerStatus === "registered" && !isDisabled && (
        <p className="sr-ok">
          <CheckIcon size={14} /> గుర్తుల సేవ సిద్ధంగా ఉంది
        </p>
      )}
    </div>
  );
}

