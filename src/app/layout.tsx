// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";

import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import AIChatbot from "@/components/Chatbot";

import InstallAppPopup from "@/components/InstallAppPopup";
import GlobalFontController from "@/components/GlobalFontController";
import ClientProviders from "@/components/ClientProviders";
import InstallAppFab from "@/components/InstallAppFab";
import NetworkStatus from "@/components/NetworkStatus";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import SWRegister from "@/components/sw";

const APP_NAME = "వాజసనేయీ సంధ్యావందనం";
const APP_TAGLINE = "శుక్ల యజుర్వేద వాజసనేయీ సంధ్యావందనం";

export const metadata: Metadata = {
  metadataBase: new URL("https://vajasaneyasandhya.vercel.app"),
  applicationName: APP_NAME,

  title: {
    default: `${APP_NAME} | Vājasaneyī Sandhyāvandanam`,
    template: `%s | ${APP_NAME}`,
  },

  description: `${APP_TAGLINE} – పూర్తిగా ఆఫ్‌లైన్‌లో పనిచేసే PWA అప్లికేషన్.`,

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

  authors: [{ name: "వాజసనేయీ సంధ్యావందనం" }],
  creator: "వాజసనేయీ సంధ్యావందనం",
  publisher: "వాజసనేయీ సంధ్యావందనం",

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: APP_NAME,
    description: `${APP_TAGLINE} – పూర్తిగా ఆఫ్‌లైన్‌లో పనిచేసే అప్లికేషన్.`,
    url: "https://vajasaneyasandhya.vercel.app",
    siteName: APP_NAME,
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
    title: APP_NAME,
    description: `${APP_TAGLINE} – పూర్తిగా ఆఫ్‌లైన్‌లో పనిచేసే అప్లికేషన్.`,
    images: ["/og-image.png"],
  },

  manifest: "/manifest.json",

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/icons/icon-192x192.png",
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
    <html lang="te" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ClientProviders>
          <SWRegister />
          <NavBar />

          {/* Back at the top, right under NavBar — now safe to place here
              since the component itself collapses to a single slim toggle
              row by default and no longer fetches or renders a wall of
              text on load. */}
          <GlobalFontController />

          <main className="p-4 min-h-[70vh] telugu-content content-surface">
            {children}
          </main>

          <GoogleAnalytics />
          <Footer />
          <ScrollToTopButton />
          <InstallAppFab />

          <InstallAppPopup />
          <AIChatbot />

          <NetworkStatus />
        </ClientProviders>
      </body>
    </html>
  );
}