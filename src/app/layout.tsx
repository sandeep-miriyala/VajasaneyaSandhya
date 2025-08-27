// Corrected code for RootLayout.tsx

import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import NavBar from '@/components/NavBar';
import { ThemeProvider } from '@/components/theme-provider';
import ScrollToTopButton from '@/components/ScrollToTopButton';
import Chatbot from '@/components/Chatbot';
import { InstallAppProvider } from '@/components/InstallAppContext';
import InstallAppPopup from '@/components/InstallAppPopup';
import DedicationSection from '@/components/DedicationSection';
const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'వాజసనేయీ సంధ్యావందనం',
  description: 'వాజసనేయీ సంధ్యావందనం పద్ధతులు, శ్లోకాల వివరణ.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#fff8e1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <head>
        {/* ✅ PWA: Manifest & Icons */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" href="/icons/icon-512x512.png" />
        <meta name="theme-color" content="#fff8e1" />

        {/* ✅ iOS/Android Meta */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Vajasaneya" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
        />
      </head>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light">
          <InstallAppProvider>
            <NavBar />
            <main className="p-4">{children}</main>
            <ScrollToTopButton />
            <Chatbot />
            <InstallAppPopup />
          </InstallAppProvider>
        </ThemeProvider>

        {/* ✅ PWA Service Worker registration */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js')
                    .then(() => console.log('✅ Service Worker Registered'))
                    .catch(error => console.error('❌ SW Registration Failed:', error));
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}