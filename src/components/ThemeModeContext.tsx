"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type ThemeMode = "light" | "dark" | "auto";

const ThemeModeContext = createContext<{
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
}>({
  mode: "auto",
  setMode: () => {},
});

export const useThemeMode = () => useContext(ThemeModeContext);

export function ThemeModeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<ThemeMode>("auto");

  // Load saved preference
  useEffect(() => {
    const saved = localStorage.getItem("theme-mode") as ThemeMode;
    if (saved) setMode(saved);
  }, []);

  const updateMode = (m: ThemeMode) => {
    setMode(m);
    localStorage.setItem("theme-mode", m);
  };

  return (
    <ThemeModeContext.Provider value={{ mode, setMode: updateMode }}>
      {children}
    </ThemeModeContext.Provider>
  );
}
