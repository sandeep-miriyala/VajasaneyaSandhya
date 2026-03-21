"use client";
import { Zoom } from "@mui/material";
import { useInstallApp } from "@/components/InstallAppContext";
import { usePWAInstallPrompt } from "@/components/usePWAInstallPrompt";
import { useEffect } from "react";

export default function InstallAppFab() {
  const { openInstall } = useInstallApp();
  const { canInstall, isInstalled } = usePWAInstallPrompt();

  const trackEvent = (eventName: string, params?: Record<string, any>) => {
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", eventName, { ...params });
    }
  };

  useEffect(() => {
    const handleInstalled = () => {
      trackEvent("pwa_installed_success");
    };
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (!canInstall || isInstalled) return null;

  return (
    <>
      <style>{`
        @keyframes gentle-bounce {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        .install-fab-btn {
          animation: gentle-bounce 2.8s ease-in-out infinite;
        }
        .install-fab-btn:active {
          transform: scale(0.95) !important;
          animation: none;
        }
      `}</style>

      <Zoom in>
        <div
          onClick={() => {
            trackEvent("pwa_install_click");
            openInstall(canInstall);
          }}
          className="install-fab-btn"
          role="button"
          aria-label="Save this app to your phone"
          style={{
            position: "fixed",
            bottom: 24,
            left: 16,
            zIndex: 1300,
            cursor: "pointer",
            userSelect: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 18px 12px 14px",
              borderRadius: "18px",
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              color: "#fff",
              boxShadow:
                "0 4px 6px rgba(0,0,0,0.12), 0 8px 24px rgba(249,115,22,0.45)",
              minWidth: 170,
            }}
          >
            {/* Phone icon — universally understood */}
            <div style={{ position: "relative", flexShrink: 0 }}>
              <span style={{ fontSize: 32, lineHeight: 1 }}>📲</span>

              {/* Pulsing green "available" dot */}
              <span
                style={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "#22c55e",
                  border: "2px solid #fff",
                  display: "block",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "#22c55e",
                  opacity: 0.6,
                  display: "block",
                  animation: "pulse-ring 1.6s ease-out infinite",
                }}
              />
            </div>

            {/* Text — simple, no jargon */}
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: "0.01em",
                  lineHeight: 1.2,
                }}
              >
                Save this App
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 400,
                  opacity: 0.85,
                  lineHeight: 1.3,
                }}
              >
                on your phone / tablet
              </span>
            </div>
          </div>
        </div>
      </Zoom>
    </>
  );
}