import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import NavBar from '@/components/NavBar';
import { ThemeProvider } from '@/components/theme-provider';
import ScrollToTopButton from '@/components/ScrollToTopButton';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import { InstallAppProvider } from '@/components/InstallAppContext';
import InstallAppPopup from '@/components/InstallAppPopup';

// Import AutoPlayMusic component
import AutoPlayMusic from '@/components/AutoPlayMantra';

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
        {/* ... your existing head contents ... */}
      </head>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light">
          <InstallAppProvider>
            <NavBar />
           {/*  {/* Auto-play mantra audio */}
           {/*  <AutoPlayMusic src="/audio/ओ3म्। भूर्भुवः स्वः एक.mp3" /> */} 
            <main className="p-4">{children}</main>
            <Footer />
            <ScrollToTopButton />
            <Chatbot />
            <InstallAppPopup />
          </InstallAppProvider>
        </ThemeProvider>

        {/* ... your service worker script ... */}
      </body>
    </html>
  );
}
