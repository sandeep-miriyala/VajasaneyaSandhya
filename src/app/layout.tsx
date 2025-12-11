import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import NavBar from '@/components/NavBar';

import ScrollToTopButton from '@/components/ScrollToTopButton';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import { InstallAppProvider } from '@/components/InstallAppContext';
import InstallAppPopup from '@/components/InstallAppPopup';
import GlobalFontController from "@/components/GlobalFontController"; 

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
      <head />
      <body className={inter.className}>
          <InstallAppProvider>

            <NavBar />

            {/* ⭐ GLOBAL Telugu Font Controls */}
            <GlobalFontController />

            <main className="p-4">
              {children}
            </main>

            <Footer />
            <ScrollToTopButton />
            <InstallAppPopup />
            <Chatbot />

          </InstallAppProvider>

      </body>
    </html>
  );
}
