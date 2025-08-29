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
      setVisible(false);
      closePopup();
    }
  }, [show, isReadyToPrompt, isInstalled, closePopup]);

  if (!visible || isInstalled) return null;

  return (
    <div className="install-app-popup">
      <div className="popup-content">
        <div>
          <p className="popup-title">యాప్‌ను ఇన్‌స్టాల్ చేయాలా?</p>
          <p className="popup-subtitle">ఇది వేగంగా ఓపెన్ అవుతుంది.</p>
        </div>
        <button
          onClick={() => {
            promptInstall();
            closePopup();
            setVisible(false);
          }}
          disabled={isInstalled}
          className="install-button"
        >
          Install
        </button>
      </div>
    </div>
  );
}
