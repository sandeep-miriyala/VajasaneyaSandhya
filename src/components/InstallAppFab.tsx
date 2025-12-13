"use client";

import { Fab, Zoom } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { useInstallApp } from "@/components/InstallAppContext";

export default function InstallAppFab() {
  const { openInstall } = useInstallApp();

  return (
    <Zoom in>
      <Fab
        color="primary"
        aria-label="Install App"
        onClick={() => openInstall("fab")}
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
