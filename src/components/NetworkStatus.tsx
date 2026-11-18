"use client";

import { useEffect, useState } from "react";
import { Wifi as WifiIcon } from "../lib/yuktai-icons";
import { WifiOff as WifiOffIcon } from "../lib/yuktai-icons";

export default function NetworkStatus() {
  const [online, setOnline] = useState<boolean | null>(null); // ✅ FIX
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const update = () => {
      const status = navigator.onLine;
      setOnline(status);
      setVisible(true);

      // Auto-hide only when ONLINE
      if (status) {
        setTimeout(() => setVisible(false), 3000);
      }
    };

    update();

    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // 🔥 VERY IMPORTANT (prevents hydration mismatch)
  if (online === null) return null;

  if (!visible && online) return null;

  return (
    <div
      role="status"
      className="fixed z-[9999] flex items-center gap-2 px-3 py-1 rounded-full text-sm shadow-md transition-all duration-300"
      style={{
        bottom: "88px",
        left: "50%",
        transform: "translateX(-50%)",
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