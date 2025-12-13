import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';

import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import ScrollToTopButton from '@/components/ScrollToTopButton';
import Chatbot from '@/components/Chatbot';
import InstallAppPopup from '@/components/InstallAppPopup';
import GlobalFontController from '@/components/GlobalFontController';
import ClientProviders from '@/components/ClientProviders';
import InstallAppFab from '@/components/InstallAppFab';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'వాజసనేయీ సంధ్యావందనం',
  description: 'వాజసనేయీ సంధ్యావందనం',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#fff8e1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="te" suppressHydrationWarning>
      <body className={inter.className}>

        {/* ✅ ALL CLIENT PROVIDERS */}
        <ClientProviders>
          {/* Navigation */}
          <NavBar />
         {/* Global font + controls */}
          <GlobalFontController />
          {/* Page content */}
          <main role="main" className="p-4 min-h-[70vh]">
            {children}
          </main>

          {/* Footer */}
          <Footer />

          {/* Floating UI */}
          <InstallAppFab />
    
          {/* Popups */}
          <InstallAppPopup />
              <Chatbot />   
           <ScrollToTopButton />
        </ClientProviders>

      </body>
    </html>
  );
}
