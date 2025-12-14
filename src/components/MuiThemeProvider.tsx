"use client";

import { useEffect, useMemo } from "react";
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
} from "@mui/material";
import { useThemeMode } from "@/components/ThemeModeContext";

export default function MuiThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { mode } = useThemeMode();

  const systemDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const effectiveMode =
    mode === "auto" ? (systemDark ? "dark" : "light") : mode;

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: effectiveMode,
        },
      }),
    [effectiveMode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
