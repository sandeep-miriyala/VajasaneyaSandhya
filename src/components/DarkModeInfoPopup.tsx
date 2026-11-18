"use client";

import { useEffect, useState } from "react";
import { Snackbar, Alert, IconButton } from "@yuktishaalaa/yuktai/ui";
import { Close as CloseIcon } from "../lib/yuktai-icons";

export default function DarkModeInfoPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const checkAndShowPopup = (isDark: boolean) => {
      const shown = localStorage.getItem("darkInfoShown");
      if (isDark && !shown) {
        setOpen(true);
        localStorage.setItem("darkInfoShown", "true");
      }
    };

    // Check on mount
    checkAndShowPopup(mediaQuery.matches);

    // Listen for theme changes dynamically
    const handleChange = (e: MediaQueryListEvent) => {
      checkAndShowPopup(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const handleClose = (
    _event?: React.SyntheticEvent | Event,
    reason?: string
  ) => {
    if (reason === "clickaway") return;
    setOpen(false);
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={4000}
      onClose={handleClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      sx={{ mb: 2 }}
    >
      <Alert
        onClose={handleClose}
        severity="info"
        variant="filled"
        action={
          <IconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={handleClose}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        }
        sx={{
          width: "100%",
          borderRadius: "12px",
          bgcolor: "#0F4C43",
          color: "#FFFFFF",
          "& .MuiAlert-icon": { color: "#FFFFFF" },
        }}
      >
        🌙 మీ డివైజ్ డార్క్ మోడ్‌లో ఉంది.
        <br />
        మంత్ర పఠనానికి ఇది అనుకూలం.
      </Alert>
    </Snackbar>
  );
}