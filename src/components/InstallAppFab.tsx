"use client";
import { Zoom } from "@yuktishaalaa/yuktai/ui";
import { useInstallApp } from "@/components/InstallAppContext";
import { usePWAInstallPrompt } from "@/components/usePWAInstallPrompt";
import { useEffect } from "react";
import { InstallIcon as Smartphone } from "@yuktishaalaa/yuktai/icons";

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
          className="install-fab-btn install-fab"
          data-own-size
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              trackEvent("pwa_install_click");
              openInstall(canInstall);
            }
          }}
          aria-label="ఈ యాప్‌ను మీ ఫోన్‌లో సేవ్ చేయండి"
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
              // FIXED — was a hardcoded orange gradient (#f97316→#ea580c)
              // with zero dark-mode awareness at all. Using var(--nav-bg)
              // means this now automatically matches whichever theme is
              // active, same as every other primary surface in the app.
              background: "var(--nav-bg)",
              color: "var(--text-onNav)",
              boxShadow:
                "0 4px 6px rgba(0,0,0,0.12), 0 8px 24px color-mix(in srgb, var(--nav-bg) 45%, transparent)",
              minWidth: 170,
            }}
          >
            {/* Phone icon — REPLACED emoji (📲) with a real SVG icon.
                This is very likely the fix for the "Redmi A3 icons not
                coming" report: MIUI/HyperOS's font stack has known
                inconsistent emoji-glyph fallback behavior when a page
                forces one specific font family site-wide with
                !important (which globals.css does, for Telugu text) —
                the browser can silently fail to substitute an emoji
                font for the missing glyph instead of falling back
                correctly. An actual SVG icon has no font/glyph
                dependency at all, so it can't be affected by this. */}
            <div style={{ position: "relative", flexShrink: 0 }}>
              <Smartphone size={32} strokeWidth={2} />

              {/* Pulsing "available" dot — var(--success) so it stays a
                  recognizable green in both themes rather than a fixed
                  hex that was never checked against dark mode */}
              <span
                style={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "var(--success)",
                  border: "2px solid var(--card-bg)",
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
                  background: "var(--success)",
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
                యాప్‌ను సేవ్ చేయండి
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 400,
                  opacity: 0.85,
                  lineHeight: 1.3,
                }}
              >
                ఫోన్ / టాబ్లెట్‌లో
              </span>
            </div>
          </div>
        </div>
      </Zoom>
    </>
  );
}