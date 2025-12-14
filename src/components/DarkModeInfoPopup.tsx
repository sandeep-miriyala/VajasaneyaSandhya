"use client";

import { useEffect, useState } from "react";
import { Snackbar, Alert } from "@mui/material";

export default function DarkModeInfoPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const isDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    const shown = localStorage.getItem("darkInfoShown");

    if (isDark && !shown) {
      setOpen(true);
      localStorage.setItem("darkInfoShown", "true");
    }
  }, []);

  return (
    <Snackbar
      open={open}
      autoHideDuration={4000}
      onClose={() => setOpen(false)}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <Alert severity="info" variant="filled">
        🌙 మీ మొబైల్ డార్క్ మోడ్‌లో ఉంది.
        <br />
        మంత్ర పఠనానికి ఇది అనుకూలం.
      </Alert>
    </Snackbar>
  );
}
