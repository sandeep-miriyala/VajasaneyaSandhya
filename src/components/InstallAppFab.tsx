"use client";

import { Fab, Zoom } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { useInstallApp } from "@/components/InstallAppContext";
import { usePWAInstallPrompt } from "@/components/usePWAInstallPrompt";

export default function InstallAppFab() {
  const { openInstall } = useInstallApp();
  const { canInstall, isInstalled } = usePWAInstallPrompt();

  // ❌ Do not render if already installed
  if (!canInstall || isInstalled) return null;

  return (
    <Zoom in>
      <Fab
        color="primary"
        aria-label="Install App"
        onClick={() => openInstall(canInstall)} // ✅ guarded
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
