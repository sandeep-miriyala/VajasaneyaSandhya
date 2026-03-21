"use client";

import { useEffect, useState } from "react";
import WifiIcon from "@mui/icons-material/Wifi";
import WifiOffIcon from "@mui/icons-material/WifiOff";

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
      className="fixed z-[9999] flex items-center gap-2 px-3 py-1 rounded-full text-sm shadow-md transition-all duration-300"
      style={{
        top: "88px",
        left: "16px",
        background: online ? "#e6f4ea" : "#fdecea",
      }}
    >
      {online ? (
        <WifiIcon sx={{ fontSize: 18, color: "#137333" }} />
      ) : (
        <WifiOffIcon sx={{ fontSize: 18, color: "#b71c1c" }} />
      )}
      <span style={{ color: online ? "#137333" : "#b71c1c" }}>
        {online ? "Online" : "Offline • Works Offline"}
      </span>
    </div>
  );
}