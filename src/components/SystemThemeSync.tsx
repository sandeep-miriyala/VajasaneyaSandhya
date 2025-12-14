"use client";

import { useEffect } from "react";
import { useTheme } from "@mui/material/styles";

export default function SystemThemeSync() {
  const theme = useTheme();

  useEffect(() => {
    const mode = theme.palette.mode; // 'light' | 'dark'
    document.documentElement.setAttribute(
      "data-theme",
      mode
    );
  }, [theme.palette.mode]);

  return null;
}
