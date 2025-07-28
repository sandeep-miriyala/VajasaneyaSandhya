'use client';

import { useEffect, useState } from 'react';
import { usePWAInstallPrompt } from './usePWAInstallPrompt';
import { useInstallApp } from './InstallAppContext';

// Optional interface for standalone support (iOS Safari)
interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export default function InstallAppPopup() {
  const { isReadyToPrompt, promptInstall } = usePWAInstallPrompt();
  const { show, closePopup } = useInstallApp();
  const [visible, setVisible] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detect if app is already installed
    const alreadyInstalled =
      window.matchMedia('(display-mode: standalone)').matches ||
      ((window.navigator as NavigatorWithStandalone).standalone === true);

    setIsInstalled(alreadyInstalled);

    // Listen for appinstalled event (all platforms)
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setVisible(false);
      closePopup();
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [closePopup]);

  useEffect(() => {
    if (show && isReadyToPrompt && !isInstalled) {
      setVisible(true);
    } else if (show && !isReadyToPrompt) {
      alert('ఇన్‌స్టాలేషన్‌కు బ్రౌజర్ సిద్ధంగా లేదు.');
      closePopup();
    }
  }, [show, isReadyToPrompt, isInstalled, closePopup]);

  if (!visible || isInstalled) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-yellow-800 text-white px-4 py-3 rounded-lg shadow-lg z-50 max-w-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-bold">యాప్‌ను ఇన్‌స్టాల్ చేయాలా?</p>
          <p className="text-sm text-white/80">
            ఇది వేగంగా ఓపెన్ అవుతుంది మరియు ఆఫ్‌లైన్‌లో కూడా పనిచేస్తుంది
          </p>
        </div>
        <button
          onClick={() => {
            promptInstall();
            closePopup();
            setVisible(false);
          }}
          className="bg-white text-yellow-800 font-bold px-3 py-1 rounded hover:bg-gray-100 transition"
        >
          Install
        </button>
      </div>
    </div>
  );
}
