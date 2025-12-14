import "./globals.css";
import type { Metadata, Viewport } from "next";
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
};

export const viewport: Viewport = {
  themeColor: "#fff8e1",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="te" data-theme="light" suppressHydrationWarning>
      <body>
        <ClientProviders>
          {/* NavBar only in Inter; rest uses global Telugu font controller */}
          <div className={inter.className}>
            <NavBar />
          </div>

          {/* Global font + size controller for all content */}
          <GlobalFontController />

          <main
            role="main"
            className="p-4 min-h-[70vh] telugu-content"
          >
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
