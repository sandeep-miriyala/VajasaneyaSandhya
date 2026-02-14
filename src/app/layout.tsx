// app/layout.tsx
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
import NetworkStatus from "@/components/NetworkStatus";
import GoogleAnalytics from "@/components/GoogleAnalytics";
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "వాజసనేయీ సంధ్యావందనం",
  description: "వాజసనేయీ సంధ్యావందనం",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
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
        {/* 🔑 Service worker registration for public/sw.js */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
                window.addEventListener('load', function () {
                  navigator.serviceWorker
                    .register('/sw.js')
                    .catch(function (err) {
                      console.error('SW registration failed', err);
                    });
                });
              }
            `,
          }}
        />
      </head>

      <body className={inter.className}>
        <ClientProviders>
          <NavBar />

          <GlobalFontController />

          <main className="p-4 min-h-[70vh] telugu-content content-surface">
            {children}
           
          </main>
      <GoogleAnalytics />
          <Footer />
          <ScrollToTopButton />
          <InstallAppFab />
          <Chatbot />
          <InstallAppPopup />
          <NetworkStatus />
        </ClientProviders>
      </body>
    </html>
  );
}
