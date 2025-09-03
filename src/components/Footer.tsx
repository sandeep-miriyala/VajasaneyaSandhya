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

export default function Footer() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [panchangData, setPanchangData] = useState<PanchangData>({});
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    setCurrentTime(new Date());

    const script = document.createElement('script');
    script.src = '/panchang.js';
    script.async = true;

    script.onload = () => setScriptLoaded(true);
    script.onerror = () => console.error('Failed to load panchang.js');

    document.body.appendChild(script);

    return () => {
      clearInterval(timer);
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (
      scriptLoaded &&
      typeof window !== 'undefined' &&
      window.panchang &&
      typeof window.panchang.calculate === 'function'
    ) {
      window.panchang.calculate(new Date(), () => {
        setPanchangData({
          Day: window.panchang.Day?.name,
          Tithi: window.panchang.Tithi?.name,
          Nakshatra: window.panchang.Nakshatra?.name,
          Karna: window.panchang.Karna?.name,
          Yoga: window.panchang.Yoga?.name,
          Raasi: window.panchang.Raasi?.name,
          Ayanamsa: window.panchang.Ayanamsa?.name,
        });
      });
    }
  }, [scriptLoaded]);

  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  };

  const formattedDateTime = currentTime.toLocaleString('te-IN', options);

  const panchangItems = [
    ['రోజు (Day)', panchangData.Day],
    ['తిథి  (Tithi)', panchangData.Tithi],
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
 
    </footer>
  );
}
