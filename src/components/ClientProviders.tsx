"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import { InstallAppProvider } from "@/components/InstallAppContext";
import { ThemeModeProvider } from "@/components/ThemeModeContext";
import MuiThemeProvider from "@/components/MuiThemeProvider";
import SystemThemeSync from "@/components/SystemThemeSync";
import { YuktAIWrapper } from "@yuktishaalaa/yuktai";
import AskPageClient from "@/components/AskPageClient";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppRouterCacheProvider>
      <InstallAppProvider>
        <ThemeModeProvider>
          <MuiThemeProvider>
            <SystemThemeSync />
            {/* showRag removed: the Ask page panel below replaces the old 💬    <YuktAIWrapper position="left" launcher engine="rust">
              {children}
              <AskPageClient side="right" bottom={24} />
            </YuktAIWrapper>button */}
          {children}
          </MuiThemeProvider>
        </ThemeModeProvider>
      </InstallAppProvider>
    </AppRouterCacheProvider>
  );
}