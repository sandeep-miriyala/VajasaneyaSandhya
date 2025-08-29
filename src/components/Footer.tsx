'use client';

import { useEffect, useState } from 'react';

export default function Footer() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // సెకండ్లు కాకుండా, 1 నిమిషం పాటు అప్డేట్ చేస్తాం
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // 60000 ms = 1 నిమిషం
    setCurrentTime(new Date());
    return () => clearInterval(timer);
  }, []);
  // తేదీ సమయం తెలుగులో ఫార్మాట్ చేస్తాం (సెకండ్లు లేకుండా)
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  };
  const formattedDateTime = currentTime.toLocaleString('te-IN', options);
  return (
    <footer className="bg-[#fff8e1] text-[#4e342e] font-serif text-center p-6 mt-10 shadow-inner border-t border-yellow-300 select-none">
      <p className="text-sm mb-1"> ప్రస్తుత సమయం:  {formattedDateTime}  </p>
      <p className="text-base font-semibold">
  వాజసనేయీ విజ్ఞానబృందం {new Date().getFullYear()}
</p> 
    </footer>
  );
}
