import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import Chatbot from "@/components/Chatbot";
import InstallAppPopup from "@/components/InstallAppPopup";
import GlobalFontController from "@/components/GlobalFontController";
import ClientProviders from "@/components/ClientProviders";
import InstallAppFab from "@/components/InstallAppFab";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "వాజసనేయీ సంధ్యావందనం",
  description: "వాజసనేయీ సంధ్యావందనం",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico.png",
    shortcut: "/favicon.ico.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="te" suppressHydrationWarning>
      <head>
        {/* 🔑 STATIC SERVICE WORKER REGISTRATION (PROD SAFE) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.register('/sw.js');
              }
            `,
          }}
        />
      </head>

      <body>
        <ClientProviders>
          <div className={inter.className}>
            <NavBar />
          </div>

          <GlobalFontController />

          <main className="p-4 min-h-[70vh] telugu-content content-surface">
            {children}
          </main>

          <Footer />
          <ScrollToTopButton />
          <InstallAppFab />
          <Chatbot />
          <InstallAppPopup />
        </ClientProviders>
      </body>
    </html>
  );
}
