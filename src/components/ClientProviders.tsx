"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import { InstallAppProvider } from "@/components/InstallAppContext";
import { ThemeModeProvider } from "@/components/ThemeModeContext";
import MuiThemeProvider from "@/components/MuiThemeProvider";
import SystemThemeSync from "@/components/SystemThemeSync";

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
            {children}
          </MuiThemeProvider>
        </ThemeModeProvider>
      </InstallAppProvider>
    </AppRouterCacheProvider>
  );
}
