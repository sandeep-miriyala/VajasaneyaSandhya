'use client';

import { useState, useEffect } from 'react';

export default function Footer() {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Track deploy timestamp (Vercel)
  const deployTimestamp =
    typeof process !== 'undefined' && process.env.NEXT_PUBLIC_DEPLOY_TIME
      ? new Date(Number(process.env.NEXT_PUBLIC_DEPLOY_TIME))
      : null;

  // Format deploy time (IST)
  const formattedDeployTime = deployTimestamp
    ? deployTimestamp.toLocaleString('te-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      })
    : null;

  // Update clock every minute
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
    <footer
      className="
        footer-container
        bg-[var(--bg)]
        text-[var(--text)]
        font-[var(--font-main)]
        text-center py-6 mt-10
        border-t border-[var(--yellow-border)]
        shadow-[inset_0_4px_12px_var(--yellow-shadow)]
        transition-colors duration-300
        select-none
      "
    >
      {/* TIME DISPLAY */}
      <p className="text-sm sm:text-base font-semibold opacity-90">
        ప్రస్తుత సమయం:{" "}
        <span className="text-[var(--highlight)] font-bold">
          {formattedDateTime}
        </span>
      </p>

      {/* LAST DEPLOYED TIME (Vercel) */}
      {formattedDeployTime && (
        <p className="mt-2 text-xs sm:text-sm opacity-70">
          చివరి నవీకరణ (Vercel):{" "}
          <span className="text-[var(--highlight)] font-semibold">
            {formattedDeployTime}
          </span>
        </p>
      )}

      {/* SPIRITUAL MESSAGE */}
      <p className="mt-6 text-xs sm:text-sm italic text-[var(--text-dark)] opacity-80 tracking-wide">
        సంధ్యావందనం చేయండి — చేయించండి
      </p>

      {/* COPYRIGHT */}
      <p className="mt-3 text-[10px] opacity-50">
        © {new Date().getFullYear()} వాజసనేయీ సంధ్యావందనం • ఆధ్యాత్మిక సేవలో
      </p>
    </footer>
  );
}
