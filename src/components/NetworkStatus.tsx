"use client";

import { useEffect, useState } from "react";
import { Wifi as WifiIcon } from "../lib/yuktai-icons";
import { WifiOff as WifiOffIcon } from "../lib/yuktai-icons";

export default function NetworkStatus() {
  const [online, setOnline] = useState<boolean | null>(null); // ✅ FIX
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // మొదటిసారి తెరిచినప్పుడు online అయితే ఏమీ చూపం (అనవసరంగా తెరపై తేలే pill).
    // ఇంటర్నెట్ పోయినప్పుడు (offline) మాత్రమే, తిరిగి వచ్చినప్పుడు 3 సెకన్లు చూపిస్తాం.
    const update = (initial = false) => {
      const status = navigator.onLine;
      setOnline(status);
      setVisible(!initial || !status);
      if (status && !initial) {
        setTimeout(() => setVisible(false), 3000);
      }
    };

    update(true);
    const onChange = () => update(false);

    window.addEventListener("online", onChange);
    window.addEventListener("offline", onChange);

    return () => {
      window.removeEventListener("online", onChange);
      window.removeEventListener("offline", onChange);
    };
  }, []);

  // 🔥 VERY IMPORTANT (prevents hydration mismatch)
  if (online === null) return null;

  if (!visible && online) return null;

  return (
    <div
      role="status"
      data-net-status=""
      className="fixed z-[9999] flex items-center gap-2 px-3 py-1 rounded-full text-sm shadow-md transition-all duration-300"
      style={{
        bottom: "16px",
        left: "16px",
        background: online ? "var(--success-bg)" : "var(--error-bg)",
      }}
    >
      {online ? (
        <WifiIcon sx={{ fontSize: 18, color: "var(--success)" }} />
      ) : (
        <WifiOffIcon sx={{ fontSize: 18, color: "var(--error)" }} />
      )}
      <span style={{ color: online ? "var(--success)" : "var(--error)" }}>
        {online ? "ఆన్‌లైన్" : "ఆఫ్‌లైన్ • అయినా యాప్ పనిచేస్తుంది"}
      </span>
    </div>
  );
}