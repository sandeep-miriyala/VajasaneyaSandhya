'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Sun, Sparkles, ArrowRight } from 'lucide-react';
import { ritualsMantras } from '@/data/ritualsMantras';

type Props = {
  className?: string;
  compact?: boolean;
  label?: string;
  showLogo?: boolean;
};

/* ===== Sandhya Logic ===== */
function getSandhyaLabel(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return '🌅 ప్రాతః సంధ్య';
  if (hour >= 11 && hour < 16) return '☀️ మాధ్యాహ్నిక సంధ్య';
  if (hour >= 16 && hour < 20) return '🌇 సాయంత్ర సంధ్య';
  return null; // 🌙 night → no label
}

export default function StartSandhyavandanamButton({
  className = '',
  compact = false,
  label,
  showLogo = true,
}: Props) {
  const router = useRouter();

  /* ===== Safe ritual key ===== */
  const ritualKeys = Object.keys(ritualsMantras ?? {});
  const firstRitualKey = ritualKeys.length > 0 ? ritualKeys[0] : null;

  /* ===== Mount-safe Time ===== */
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setCurrentTime(new Date());
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, []);

  /* ===== Sandhya Label ===== */
  const sandhyaLabel = useMemo(() => {
    return currentTime ? getSandhyaLabel(currentTime) : null;
  }, [currentTime]);

  /* ===== Button Text ===== */
  const buttonLabel =
    label ??
    (sandhyaLabel
      ? `${sandhyaLabel} సంధ్యావందనం ప్రారంభించండి`
      : 'సంధ్యావందనం ప్రారంభించండి');

  const handleStart = () => {
    if (!firstRitualKey) return;
    router.push(`/ritualsMantras/${firstRitualKey}`);
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>

      {/* ===== LOGO ===== */}
      {showLogo && (
        <Image
          src="/icons/LogoStand.png"   // ✅ file must exist in public/icons/logo.jpg
          alt="సంధ్యావందనం చేయండి — చేయించండి"
          width={160}
          height={160}
          priority
          className="mb-1 opacity-90 w-28 sm:w-36"
        />
      )}

      {/* ===== BUTTON ===== */}
      <button
        type="button"
        onClick={handleStart}
        disabled={!firstRitualKey}
        aria-label={buttonLabel}
        className={`
          group relative flex items-center gap-2
          ${compact ? 'px-6 py-2.5 text-base' : 'px-10 py-4 text-lg'}
          rounded-full
          bg-gradient-to-r from-[#5d4037] via-[#6d4c41] to-[#8d6e63]
          text-white font-semibold tracking-wide
          shadow-md shadow-[#6d4c41]/40
          hover:scale-105 hover:shadow-lg
          transition-all duration-300
          focus:outline-none focus:ring-2 focus:ring-[#d7ccc8]
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {/* Soft glow */}
        <span
          aria-hidden
          className="
            absolute inset-0 rounded-full
            bg-white/10 blur-lg
            opacity-0 group-hover:opacity-80
            transition
          "
        />

        {/* Icons */}
        <Sun className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} text-yellow-300`} />
        {!compact && <Sparkles className="w-5 h-5 text-yellow-200" />}

        {/* Text */}
        <span className="relative z-10 whitespace-nowrap">
          {buttonLabel}
        </span>

        {/* Arrow */}
        <ArrowRight
          className={`
            ${compact ? 'w-5 h-5' : 'w-6 h-6'}
            transition-transform
            group-hover:translate-x-1
          `}
        />
      </button>

      {/* ===== TAGLINE ===== */}
      <span className="text-sm text-[#6d4c41] italic select-none">
        సంధ్యావందనం చేయండి — చేయించండి
      </span>
    </div>
  );
}
