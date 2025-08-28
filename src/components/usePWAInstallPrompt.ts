'use client';

import { useEffect, useState } from 'react';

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

export function usePWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if app is installed initially
    const checkInstalled = () => {
      const standalone = window.matchMedia('(display-mode: standalone)').matches;
      const iosStandalone = (navigator as NavigatorWithStandalone).standalone === true;
      setIsInstalled(standalone || iosStandalone);
    };

    checkInstalled();

    // Capture beforeinstallprompt event
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Listen for appinstalled event to update install state
    const appInstalledHandler = () => setIsInstalled(true);
    window.addEventListener('appinstalled', appInstalledHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', appInstalledHandler);
    };
  }, []);

  const promptInstall = async () => {
    if (isInstalled) {
      alert("యాప్ ఇప్పటికే ఇన్‌స్టాల్ అయింది."); // App is already installed.
      return;
    }

    if (!deferredPrompt) {
      alert("ఇన్‌స్టాలేషన్‌కు బ్రౌజర్ సిద్ధంగా లేదు."); // Browser not ready for install.
      return;
    }

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    setDeferredPrompt(null);
  };

  return {
    isReadyToPrompt: deferredPrompt !== null,
    isInstalled,
    promptInstall,
  };
}
