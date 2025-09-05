// Footer.tsx
'use client';

import { useState, useEffect } from 'react';
import { usePanchang } from './usePanchang';
import PanchangList from './PanchangList';

export default function Footer() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { panchangData, loading, error } = usePanchang();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formattedDateTime = currentTime.toLocaleString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <footer className="bg-[#fff8e1] text-[#4e342e] font-serif text-center p-4 mt-10 shadow-inner border-t border-yellow-300 select-none text-sm sm:text-base">
      <p className="mb-4">ప్రస్తుత సమయం: {formattedDateTime}</p>
   {/*    {loading && <p>Loading Panchang data...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!loading && !error && <PanchangList panchangData={panchangData} />} */}
      <p className="mt-6 text-xs italic text-[#6b5b3b]">
        ఈ వెబ్‌సైట్‌కు అభివృద్ధి సహాయం AI టూల్స్ మరియు ఆధునిక సాంకేతిక విజ్ఞానంతో చేయబడింది.
      </p>
    </footer>
  );
}
