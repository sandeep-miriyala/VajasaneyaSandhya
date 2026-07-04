"use client";

import { useEffect } from "react";

export default function SWRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    window.addEventListener("load", async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", {
          updateViaCache: "none", // sw.js ని never cache చేయకు
        });

        console.log("✅ SW registered");

        // New SW వచ్చినప్పుడు auto reload
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "activated" && navigator.serviceWorker.controller) {
              window.location.reload();
            }
          });
        });

        // SW message వస్తే reload
        navigator.serviceWorker.addEventListener("message", (event) => {
          if (event.data?.type === "SW_UPDATED") {
            window.location.reload();
          }
        });

        // Every 15 minutes update check
        setInterval(() => reg.update(), 15 * 60 * 1000);

      } catch (err) {
        console.error("❌ SW failed", err);
      }
    });
  }, []);

  return null;
}