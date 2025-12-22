'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Sun, Sparkles, ArrowRight } from 'lucide-react';
import { ritualsMantras } from '@/data/ritualsMantras';

type Props = {
  className?: string;
  compact?: boolean; // 👈 small button mode
  label?: string;    // 👈 override text if needed
};

export default function StartSandhyavandanamButton({
  className = '',
  compact = false,
  label = 'సంధ్యావందనం ప్రారంభించండి',
}: Props) {
  const router = useRouter();
  const firstRitualKey = Object.keys(ritualsMantras)[0];

  const handleStart = () => {
    if (!firstRitualKey) return;
    router.push(`/ritualsMantras/${firstRitualKey}`);
  };

  return (
    <div className={`flex justify-center ${className}`}>
      <button
        type="button"
        onClick={handleStart}
        disabled={!firstRitualKey}
        aria-label={label}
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
        {/* Soft glow (subtle for compact) */}
        <span
          aria-hidden
          className={`
            absolute inset-0 rounded-full
            bg-white/10 blur-lg
            ${compact ? 'opacity-0 group-hover:opacity-70' : 'opacity-0 group-hover:opacity-100'}
            transition
          `}
        />

        {/* Icons (smaller in compact) */}
        <Sun className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} text-yellow-300`} />
        {!compact && <Sparkles className="w-5 h-5 text-yellow-200" />}

        {/* Text */}
        <span className="relative z-10 whitespace-nowrap">
          {label}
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
    </div>
  );
}
