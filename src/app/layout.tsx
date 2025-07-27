import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import NavBar from '@/components/NavBar';
import { ThemeProvider } from '@/components/theme-provider';
import ScrollToTopButton from '@/components/ScrollToTopButton';
import Chatbot from '@/components/Chatbot';
import { InstallAppProvider } from '@/components/InstallAppContext';
import InstallAppPopup from '@/components/InstallAppPopup';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'వాజసనేయీసంధ్యా',
  description: 'వాజసనేయీసంధ్యా పద్ధతులు, శ్లోకాల వివరణ.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#fff8e1', // Creamy temple-style
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="te">
      <head>
        {/* PWA: manifest + icons */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" href="/icons/icon-512x512.png" />
        <meta name="theme-color" content="#fff8e1" />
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

        {/* ✅ PWA Service Worker registration script */}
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
