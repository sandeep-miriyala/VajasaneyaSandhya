"use client";

import { useEffect } from "react";
import { useThemeMode } from "@/components/ThemeModeContext";

// ఎంచుకున్న mode (light / dark / auto) ని <html data-theme> కి పెడుతుంది.
export default function SystemThemeSync() {
  const { mode } = useThemeMode();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const effective = mode === "auto" ? (mq.matches ? "dark" : "light") : mode;
      document.documentElement.setAttribute("data-theme", effective);
    };
    apply();
    if (mode !== "auto") return;
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [mode]);

  return null;
}
