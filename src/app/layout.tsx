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
import SWRegister from "@/components/sw";
import YuktaiClient from "@/components/YuktaiClient"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://vajasaneyasandhya.vercel.app"),

  title: {
    default: "వాజసనేయీ సంధ్యావందనం | Vājasaneyī Sandhyāvandanam",
    template: "%s | వాజసనేయీ సంధ్యావందనం",
  },

  description:
    "శుక్ల యజుర్వేద వాజసనేయీ సంధ్యావందనం – పూర్తిగా ఆఫ్‌లైన్‌లో పనిచేసే PWA అప్లికేషన్.",

  keywords: [
    "వాజసనేయీ సంధ్యావందనం",
    "శుక్ల యజుర్వేదం",
    "Sandhyavandanam",
    "Vajasaneya",
    "Telugu Sandhyavandanam",
    "Gayatri Mantra",
    "Hindu rituals app",
    "PWA Sandhyavandanam",
  ],

  authors: [{ name: "Sandeep Miriyala" }],
  creator: "Sandeep Miriyala",
  publisher: "Sandeep Miriyala",

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "వాజసనేయీ సంధ్యావందనం",
    description:
      "శుక్ల యజుర్వేద వాజసనేయీ సంధ్యావందనం – పూర్తిగా ఆఫ్‌లైన్‌లో పనిచేసే అప్లికేషన్.",
    url: "https://vajasaneyasandhya.vercel.app",
    siteName: "వాజసనేయీ సంధ్యావందనం",
    locale: "te_IN",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "వాజసనేయీ సంధ్యావందనం",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "వాజసనేయీ సంధ్యావందనం",
    description:
      "శుక్ల యజుర్వేద సంధ్యావందనం – పూర్తిగా ఆఫ్‌లైన్‌లో పనిచేసే అప్లికేషన్.",
    images: ["/og-image.png"],
  },

  manifest: "/manifest.json",

  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport = {
  themeColor: "#4f46e5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="te" suppressHydrationWarning>
<body className={inter.className} suppressHydrationWarning>
        <ClientProviders>
          <SWRegister />
          <NavBar />
          <GlobalFontController />

          <YuktaiClient>
            <main className="p-4 min-h-[70vh] telugu-content content-surface">
              {children}
            </main>
          </YuktaiClient>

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