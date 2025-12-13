'use client';

import { useEffect, useState, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export function usePWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const [isInstalled, setIsInstalled] = useState(false);

  /* ✅ Detect install state */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkInstalled = () => {
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches;

      const isIosStandalone =
        (navigator as NavigatorWithStandalone).standalone === true;

      setIsInstalled(isStandalone || isIosStandalone);
    };

    checkInstalled();

    const beforeInstallHandler = (e: Event) => {
      console.log('✅ beforeinstallprompt fired (desktop)');
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', beforeInstallHandler);

    window.addEventListener('appinstalled', () => {
      console.log('✅ appinstalled');
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        beforeInstallHandler
      );
    };
  }, []);

  /* ✅ Call from button click */
  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) {
      console.warn('❌ Install not available on this device yet');
      return;
    }

    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;

    setDeferredPrompt(null);
  }, [deferredPrompt]);

  return {
    canInstall: Boolean(deferredPrompt),
    isInstalled,
    promptInstall,
  };
}
