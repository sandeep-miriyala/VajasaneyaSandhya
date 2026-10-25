"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import { InstallAppProvider } from "@/components/InstallAppContext";
import { ThemeModeProvider } from "@/components/ThemeModeContext";
import MuiThemeProvider from "@/components/MuiThemeProvider";
import SystemThemeSync from "@/components/SystemThemeSync";
import { YuktAIWrapper } from "@yuktishaalaa/yuktai"; // ← add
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
             <YuktAIWrapper                                    // ← add around children
      position="left"
      launcher
      
      showRag
      
      engine="rust"
    >   {children}</YuktAIWrapper>
         
          </MuiThemeProvider>
        </ThemeModeProvider>
      </InstallAppProvider>
    </AppRouterCacheProvider>
  );
}
