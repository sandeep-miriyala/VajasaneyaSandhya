'use client';
import { useEffect, useState } from 'react';
import { usePWAInstallPrompt } from './usePWAInstallPrompt';
import { useInstallApp } from './InstallAppContext';

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export default function InstallAppPopup() {
  const { isReadyToPrompt, promptInstall, isInstalled: pwaInstalled } = usePWAInstallPrompt();
  const { show, closePopup } = useInstallApp();
  const [visible, setVisible] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detect if app is already installed on load (including outside hook state)
    const alreadyInstalled =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as NavigatorWithStandalone).standalone === true ||
      pwaInstalled;

    setIsInstalled(alreadyInstalled);

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setVisible(false);
      closePopup();
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [closePopup, pwaInstalled]);

  useEffect(() => {
    if (show && isReadyToPrompt && !isInstalled) {
      setVisible(true);
    } else {
      // Silently close popup if prompt unavailable or app already installed
      setVisible(false);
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
            ఇది వేగంగా ఓపెన్ అవుతుంది.
          </p>
        </div>
        <button
          onClick={() => {
            promptInstall();
            closePopup();
            setVisible(false);
          }}
          disabled={isInstalled}
          className={`font-bold px-3 py-1 rounded hover:bg-gray-100 transition ${
            isInstalled
              ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
              : 'bg-white text-yellow-800'
          }`}
        >
          Install
        </button>
      </div>
    </div>
  );
}
