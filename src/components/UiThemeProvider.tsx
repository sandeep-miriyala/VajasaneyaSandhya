"use client";

// YuktAI UI theme: రంగులు CSS variables నుంచి వస్తాయి, CssBaseline పేజీ ప్రాథమిక శైలి.
import { CssBaseline, ThemeProvider } from "@yuktishaalaa/yuktai/ui";

export default function UiThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
