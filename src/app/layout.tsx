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

/* 🔑 ADD THIS IMPORT */
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "వాజసనేయీ సంధ్యావందనం",
  description: "వాజసనేయీ సంధ్యావందనం",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="te" suppressHydrationWarning>
      <body>
        {/* 🔑 SERVICE WORKER REGISTRATION */}
        <ServiceWorkerRegister />

        <ClientProviders>
          {/* NavBar uses Inter */}
          <div className={inter.className}>
            <NavBar />
          </div>

          {/* Telugu font + size controller */}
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
