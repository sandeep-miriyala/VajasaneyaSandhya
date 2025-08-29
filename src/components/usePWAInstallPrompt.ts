'use client';

import { useEffect, useState } from 'react';

// Extend Event interface to include beforeinstallprompt properties
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

// Custom hook to handle PWA install prompt and track installation status
export function usePWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if app is already installed via display mode or iOS standalone flag
    const checkInstalled = () => {
      const standalone = window.matchMedia('(display-mode: standalone)').matches;
      const iosStandalone = (navigator as NavigatorWithStandalone).standalone === true;
      setIsInstalled(standalone || iosStandalone);
    };

    checkInstalled();

    // Listen for beforeinstallprompt event and save it to state
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);

    // Listen for appinstalled event to update install status
    const appInstalledHandler = () => setIsInstalled(true);
    window.addEventListener('appinstalled', appInstalledHandler);

    // Cleanup event listeners on unmount
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', appInstalledHandler);
    };
  }, []);

  // Function to trigger the install prompt
  const promptInstall = async () => {
    if (isInstalled) {
      alert("యాప్ ఇప్పటికే ఇన్‌స్టాల్ అయింది."); // App already installed.
      return;
    }

    if (!deferredPrompt) {
      alert("ఇన్‌స్టాలేషన్‌కు 브라우저 సిద్ధంగా లేదు."); // Browser not ready for install.
      return;
    }

    // Show the install prompt and wait for user choice
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);

    // Clear deferred prompt since it can be used only once
    setDeferredPrompt(null);
  };

  // Return values and functions to control install prompt from components
  return {
    isReadyToPrompt: deferredPrompt !== null, // true if prompt can be shown
    isInstalled, // true if app is already installed
    promptInstall, // function to trigger the install prompt
  };
}
