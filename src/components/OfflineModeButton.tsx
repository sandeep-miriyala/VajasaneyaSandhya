"use client";

import { useEffect, useState } from "react";

type OfflineStatus = "idle" | "working" | "ready" | "unavailable";

export default function OfflineModeButton({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<OfflineStatus>("idle");

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      setStatus("unavailable");
      return;
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "APP_CACHED") setStatus("ready");
    };

    navigator.serviceWorker.addEventListener("message", handleMessage);
    return () => navigator.serviceWorker.removeEventListener("message", handleMessage);
  }, []);

  const prepareOffline = async () => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      setStatus("unavailable");
      return;
    }

    setStatus("working");
    try {
      const registration = await navigator.serviceWorker.ready;
      if (!registration.active) throw new Error("Service worker is not active");
      registration.active.postMessage({ type: "CACHE_APP" });
    } catch {
      setStatus("unavailable");
    }
  };

  return (
    <button
      type="button"
      onClick={prepareOffline}
      disabled={status === "working" || status === "ready"}
      aria-label="ఈ యాప్‌ను ఆఫ్‌లైన్ కోసం సిద్ధం చేయండి"
      className={compact ? "nav-btn offline-menu-button" : "fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm font-bold shadow-lg transition-colors"}
      style={{
        background: status === "ready" ? "var(--success)" : "var(--nav-bg)",
        color: "var(--text-onNav)",
        borderColor: "var(--nav-border)",
        minWidth: compact ? 180 : undefined,
      }}
    >
      {status === "working"
        ? "ఆఫ్‌లైన్ సిద్ధం అవుతోంది..."
        : status === "ready"
          ? "ఆఫ్‌లైన్ సిద్ధం ✓"
          : status === "unavailable"
            ? "ఆఫ్‌లైన్ అందుబాటులో లేదు"
            : "ఆఫ్‌లైన్ కోసం సిద్ధం చేయి"}
    </button>
  );
}
