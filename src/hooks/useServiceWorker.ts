
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

export type ServiceWorkerStatus =
  | "unsupported"
  | "registering"
  | "registered"
  | "error";

interface NotificationData {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
}

interface ScheduleReminderData {
  id: string;
  title: string;
  body: string;
  scheduledAt: number;
}

export function useServiceWorker(
  scriptUrl: string = "/sw.js"
) {
  const [status, setStatus] =
    useState<ServiceWorkerStatus>(
      "registering"
    );

  const [
    registration,
    setRegistration,
  ] =
    useState<ServiceWorkerRegistration | null>(
      null
    );

  /* ---------------------------------------------------------------------- */
  /* Register Service Worker                                                 */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      setStatus("unsupported");
      return;
    }

    let mounted = true;

    const registerServiceWorker =
      async () => {
        try {
          setStatus("registering");

          const reg =
            await navigator.serviceWorker.register(
              scriptUrl,
              {
                scope: "/",
              }
            );

          /*
           * Wait until the browser has a
           * usable Service Worker.
           */
          await navigator.serviceWorker.ready;

          if (!mounted) {
            return;
          }

          setRegistration(reg);
          setStatus("registered");

          console.log(
            "[VSV] Service Worker registered:",
            reg.scope
          );
        } catch (error) {
          console.error(
            "[VSV] Service Worker registration failed:",
            error
          );

          if (mounted) {
            setStatus("error");
          }
        }
      };

    registerServiceWorker();

    return () => {
      mounted = false;
    };
  }, [scriptUrl]);

  /* ---------------------------------------------------------------------- */
  /* Send message to Service Worker                                         */
  /* ---------------------------------------------------------------------- */

  const sendMessage =
    useCallback(
      async (
        message: Record<
          string,
          unknown
        >
      ): Promise<boolean> => {
        if (!registration) {
          console.warn(
            "[VSV] Service Worker registration unavailable"
          );

          return false;
        }

        /*
         * Prefer active worker.
         */
        const worker =
          registration.active ??
          registration.waiting ??
          registration.installing;

        if (!worker) {
          console.warn(
            "[VSV] No Service Worker instance available"
          );

          return false;
        }

        try {
          worker.postMessage(
            message
          );

          return true;
        } catch (error) {
          console.error(
            "[VSV] Failed to send Service Worker message:",
            error
          );

          return false;
        }
      },
      [registration]
    );

  /* ---------------------------------------------------------------------- */
  /* Show notification                                                       */
  /* ---------------------------------------------------------------------- */

  const showNotification =
    useCallback(
      async ({
        title,
        body,
        icon = "/icons/icon-192x192.png",
        badge = "/icons/icon-192x192.png",
        tag,
      }: NotificationData) => {
        return sendMessage({
          type: "SHOW_NOTIFICATION",

          payload: {
            title,
            body,
            icon,
            badge,
            tag,
          },
        });
      },
      [sendMessage]
    );

  /* ---------------------------------------------------------------------- */
  /* Schedule reminder                                                       */
  /* ---------------------------------------------------------------------- */

  const scheduleReminder =
    useCallback(
      async ({
        id,
        title,
        body,
        scheduledAt,
      }: ScheduleReminderData) => {
        /*
         * Validate timestamp.
         */
        if (
          !Number.isFinite(
            scheduledAt
          )
        ) {
          console.warn(
            "[VSV] Invalid reminder timestamp:",
            scheduledAt
          );

          return false;
        }

        /*
         * Don't send obviously invalid
         * reminders.
         */
        if (
          scheduledAt <=
          Date.now()
        ) {
          console.warn(
            "[VSV] Reminder time is already in the past:",
            new Date(
              scheduledAt
            )
          );

          return false;
        }

        return sendMessage({
          type: "SCHEDULE_REMINDER",

          payload: {
            id,
            title,
            body,
            scheduledAt,
          },
        });
      },
      [sendMessage]
    );

  /* ---------------------------------------------------------------------- */
  /* Cancel reminder                                                         */
  /* ---------------------------------------------------------------------- */

  const cancelReminder =
    useCallback(
      async (id: string) => {
        if (!id) {
          return false;
        }

        return sendMessage({
          type: "CANCEL_REMINDER",

          payload: {
            id,
          },
        });
      },
      [sendMessage]
    );

  /* ---------------------------------------------------------------------- */
  /* Check notification support                                              */
  /* ---------------------------------------------------------------------- */

  const isNotificationSupported =
    typeof window !==
      "undefined" &&
    "Notification" in window;

  /* ---------------------------------------------------------------------- */
  /* Return API                                                              */
  /* ---------------------------------------------------------------------- */

  return {
    status,

    registration,

    isNotificationSupported,

    sendMessage,

    showNotification,

    scheduleReminder,

    cancelReminder,
  };
}

