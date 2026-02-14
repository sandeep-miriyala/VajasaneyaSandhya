"use client";

import { Fab, Zoom } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { useInstallApp } from "@/components/InstallAppContext";
import { usePWAInstallPrompt } from "@/components/usePWAInstallPrompt";
import { useEffect } from "react";

export default function InstallAppFab() {
  const { openInstall } = useInstallApp();
  const { canInstall, isInstalled } = usePWAInstallPrompt();

  // ✅ Simple internal tracking function
  const trackEvent = (eventName: string, params?: Record<string, any>) => {
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", eventName, {
        ...params,
      });
    }
  };

  // ✅ Track real PWA install success
  useEffect(() => {
    const handleInstalled = () => {
      trackEvent("pwa_installed_success");
    };

    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  // ❌ Do not render if already installed
  if (!canInstall || isInstalled) return null;

  return (
    <Zoom in>
      <Fab
        color="primary"
        aria-label="Install App"
        onClick={() => {
          trackEvent("pwa_install_click");
          openInstall(canInstall);
        }}
        sx={{
          position: "fixed",
          bottom: 24,
          left: 24,
          zIndex: 1300,
        }}
      >
        <DownloadIcon />
      </Fab>
    </Zoom>
  );
}
