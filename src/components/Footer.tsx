'use client';

import { useEffect, useState } from 'react';

interface PanchangData {
  Day?: string;
  Tithi?: string;
  Nakshatra?: string;
  Karna?: string;
  Yoga?: string;
  Raasi?: string;
  Ayanamsa?: string;
}

declare global {
  interface Window {
    panchang?: {
      calculate: (date: Date, callback: () => void) => void;
      Day?: { name: string };
      Tithi?: { name: string };
      Nakshatra?: { name: string };
      Karna?: { name: string };
      Yoga?: { name: string };
      Raasi?: { name: string };
      Ayanamsa?: { name: string };
    };
  }
}

export default function Footer() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [panchangData, setPanchangData] = useState<PanchangData>({});
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    setCurrentTime(new Date());

    if (!document.querySelector('script[src="/panchang.js"]')) {
      const script = document.createElement('script');
      script.src = '/panchang.js'; // Ensure file is at public/panchang.js
      script.async = true;
      script.onload = () => setScriptLoaded(true);
      script.onerror = () => console.error('Failed to load panchang.js');
      document.body.appendChild(script);
    } else {
      setScriptLoaded(true);
    }

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (
      scriptLoaded &&
      typeof window !== 'undefined' &&
      window.panchang?.calculate
    ) {
      window.panchang.calculate(new Date(), () => {
        const panchang = window.panchang!;
        setPanchangData({
          Day: panchang.Day?.name,
          Tithi: panchang.Tithi?.name,
          Nakshatra: panchang.Nakshatra?.name,
          Karna: panchang.Karna?.name,
          Yoga: panchang.Yoga?.name,
          Raasi: panchang.Raasi?.name,
          Ayanamsa: panchang.Ayanamsa?.name,
        });
      });
    }
  }, [scriptLoaded]);

  const formattedDateTime = currentTime.toLocaleString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const panchangItems: Array<[string, string | undefined]> = [
    ['రోజు (Day)', panchangData.Day],
    ['తి (Tithi)', panchangData.Tithi],
    ['నక్షత్రం (Nakshatra)', panchangData.Nakshatra],
    ['కర్ణ (Karna)', panchangData.Karna],
    ['యోగం (Yoga)', panchangData.Yoga],
    ['రాశి (Raasi)', panchangData.Raasi],
    ['అయానంస (Ayanamsa)', panchangData.Ayanamsa],
  ];

  return (
    <footer className="bg-[#fff8e1] text-[#4e342e] font-serif text-center p-4 mt-10 shadow-inner border-t border-yellow-300 select-none text-sm sm:text-base">
      <p className="mb-4">ప్రస్తుత సమయం: {formattedDateTime}</p>

      <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-x-6 gap-y-1 text-left">
        {panchangItems.map(([label, value]) => (
          <div key={label} className="flex gap-1 whitespace-nowrap">
            <span className="font-semibold">{label}:</span>
            <span>{value ?? '-'}</span>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs italic text-[#6b5b3b]">
        ఈ వెబ్‌సైట్‌కు అభివృద్ధి సహాయం AI టూల్స్ మరియు ఆధునిక సాంకేతిక విజ్ఞానంతో చేయబడింది.
      </p>
    </footer>
  );
}
