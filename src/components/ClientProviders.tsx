"use client";

import YuktaiStylesRegistry from "@/components/YuktaiStylesRegistry";
import { InstallAppProvider } from "@/components/InstallAppContext";
import { ThemeModeProvider } from "@/components/ThemeModeContext";
import UiThemeProvider from "@/components/UiThemeProvider";
import SystemThemeSync from "@/components/SystemThemeSync";
import { YuktAIWrapper } from "@yuktishaalaa/yuktai";
import AskPageClient from "@/components/AskPageClient";
import QueryProvider from "@/lib/query/QueryProvider";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <YuktaiStylesRegistry>
     <QueryProvider>
      <InstallAppProvider>
        <ThemeModeProvider>
          <UiThemeProvider>
            <SystemThemeSync />
            {/* showRag removed: the Ask page panel below replaces the old 💬    <YuktAIWrapper position="left" launcher engine="rust">
              {children}
              <AskPageClient side="right" bottom={24} />
            </YuktAIWrapper>button */}
          {children}
          </UiThemeProvider>
        </ThemeModeProvider>
      </InstallAppProvider>
     </QueryProvider>
    </YuktaiStylesRegistry>
  );
}