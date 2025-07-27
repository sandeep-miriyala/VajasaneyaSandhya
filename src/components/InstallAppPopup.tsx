'use client';

import { useEffect, useState } from 'react';
import { usePWAInstallPrompt } from './usePWAInstallPrompt';
import { useInstallApp } from './InstallAppContext';

export default function InstallAppPopup() {
  const { isReadyToPrompt, promptInstall } = usePWAInstallPrompt();
  const { show, closePopup } = useInstallApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show && isReadyToPrompt) {
      setVisible(true);
    } else if (show && !isReadyToPrompt) {
      alert("ఇన్‌స్టాలేషన్‌కు బ్రౌజర్ సిద్ధంగా లేదు.");
      closePopup();
    }
  }, [show, isReadyToPrompt, closePopup]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-yellow-800 text-white px-4 py-3 rounded-lg shadow-lg z-50 max-w-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-bold">యాప్‌ను ఇన్‌స్టాల్ చేయాలా?</p>
          <p className="text-sm text-white/80">ఇది వేగంగా ఓపెన్ అవుతుంది మరియు ఆఫ్‌లైన్‌లో కూడా పనిచేస్తుంది</p>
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
