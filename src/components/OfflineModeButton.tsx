"use client";

import { useEffect, useState } from "react";

/* ═══════════════════════════════════════════
   TYPES
══════════════════════════════════════════ */

type OfflineStatus =
  | "idle"
  | "working"
  | "ready"
  | "unavailable";

/* ═══════════════════════════════════════════
   STATUS -> LABEL / TOOLTIP
   Extracted into one lookup table rather than
   a nested ternary chain, matching the clearer,
   more readable structure used throughout
   NavBar.tsx.
══════════════════════════════════════════ */

const STATUS_LABEL: Record<OfflineStatus, string> = {
  idle: "ఆఫ్‌లైన్ కోసం సిద్ధం చేయి",
  working: "ఆఫ్‌లైన్ సిద్ధం అవుతోంది...",
  ready: "ఆఫ్‌లైన్ సిద్ధం ✓",
  unavailable: "ఆఫ్‌లైన్ అందుబాటులో లేదు",
};

const STATUS_TITLE: Record<OfflineStatus, string> = {
  idle: "నెట్‌వర్క్ లేకపోయినా ఈ యాప్ పనిచేయడానికి సిద్ధం చేయండి",
  working: "దయచేసి వేచి ఉండండి...",
  ready: "ఈ యాప్ ఇప్పుడు ఆఫ్‌లైన్‌లో కూడా పనిచేస్తుంది",
  unavailable: "ఈ బ్రౌజర్‌లో ఆఫ్‌లైన్ మోడ్ మద్దతు లేదు",
};

/* ═══════════════════════════════════════════
   OFFLINE MODE BUTTON
══════════════════════════════════════════ */

export default function OfflineModeButton({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [status, setStatus] =
    useState<OfflineStatus>("idle");

  /* -- Listen for the service worker's
     "app fully cached" confirmation -- */

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      setStatus("unavailable");
      return;
    }

    const handleMessage = (
      event: MessageEvent
    ) => {
      if (event.data?.type === "APP_CACHED") {
        setStatus("ready");
      }
    };

    navigator.serviceWorker.addEventListener(
      "message",
      handleMessage
    );

    return () => {
      navigator.serviceWorker.removeEventListener(
        "message",
        handleMessage
      );
    };
  }, []);

  /* -- Trigger the service worker to cache
     everything needed for offline use -- */

  const prepareOffline = async () => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      setStatus("unavailable");
      return;
    }

    setStatus("working");

    try {
      const registration =
        await navigator.serviceWorker.ready;

      if (!registration.active) {
        throw new Error(
          "Service worker is not active"
        );
      }

      registration.active.postMessage({
        type: "CACHE_APP",
      });
    } catch {
      setStatus("unavailable");
    }
  };

  const isBusy =
    status === "working" || status === "ready";

  return (
    <button
      type="button"
      onClick={prepareOffline}
      disabled={isBusy}
      aria-label="ఈ యాప్‌ను ఆఫ్‌లైన్ కోసం సిద్ధం చేయండి"
      aria-live="polite"
      title={STATUS_TITLE[status]}
      className={
        compact
          ? "nav-btn offline-menu-button"
          : "fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm font-bold shadow-lg transition-colors"
      }
      style={{
        background:
          status === "ready"
            ? "var(--success)"
            : "var(--nav-bg)",
        color: "var(--text-onNav)",
        borderColor: "var(--nav-border)",
        minWidth: compact ? 180 : undefined,
      }}
    >
      {STATUS_LABEL[status]}
    </button>
  );
}