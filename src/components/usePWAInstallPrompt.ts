'use client';

import { useEffect, useState } from 'react';

// Extend Event interface for beforeinstallprompt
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
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIosStandalone = (navigator as NavigatorWithStandalone).standalone === true;
      setIsInstalled(isStandalone || isIosStandalone);
    };

    checkInstalled();

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const appInstalledHandler = () => {
      setIsInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', appInstalledHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', appInstalledHandler);
    };
  }, []);

  const promptInstall = async () => {
    if (isInstalled) {
      alert("యాప్ ఇప్పటికే ఇన్స్టాల్ అయింది."); // App already installed
      return;
    }

    if (!deferredPrompt) {
      alert("ఇన్‌స్టాలేషన్‌కు బ్రౌజర్ సిద్ధంగా లేదు."); // Browser not ready
      return;
    }

    await deferredPrompt.prompt();

    const choiceResult = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${choiceResult.outcome}`);

    setDeferredPrompt(null);
  };

  return {
    isReady: deferredPrompt !== null,
    isInstalled,
    promptInstall,
  };
}
