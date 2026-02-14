'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { User,Sun, Sparkles, ArrowRight, Brain } from 'lucide-react';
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
  if (hour >= 4 && hour < 11) return '🌅 ప్రాతః';
  if (hour >= 11 && hour < 16) return '☀️ మాధ్యాహ్నిక';
  if (hour >= 16 && hour < 20) return '🌇 సాయంత్ర';
  return null;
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

  const primaryLabel =
    label ??
    (sandhyaLabel
      ? `${sandhyaLabel} సంధ్యావందనం`
      : 'సంధ్యావందనం ప్రారంభించండి');

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      {/* ===== LOGO (decorative) ===== */}
      {showLogo && (
        <Image
          src="/icons/LogoStand.png"
          alt=""
          aria-hidden="true"
          width={160}
          height={160}
          priority
          className="opacity-90 w-28 sm:w-36"
        />
      )}

      {/* ================= PRIMARY BUTTON ================= */}
      <button
        type="button"
        onClick={() =>
          firstRitualKey && router.push(`/ritualsMantras/${firstRitualKey}`)
        }
        disabled={!firstRitualKey}
        aria-disabled={!firstRitualKey}
        aria-label={primaryLabel}
        aria-describedby="sandhya-help"
        className={`
          group relative flex items-center justify-center gap-2
          ${compact ? 'px-6 py-3 text-base' : 'px-8 sm:px-10 py-4 text-lg'}
          rounded-full
          bg-[#4e342e]
          hover:bg-[#3e2723]
          text-white font-semibold tracking-wide
          shadow-md
          motion-safe:hover:scale-[1.03]
          transition
          focus-visible:outline-none
          focus-visible:ring-4
          focus-visible:ring-[#bcaaa4]
          focus-visible:ring-offset-2
          focus-visible:ring-offset-white
          disabled:opacity-50 disabled:cursor-not-allowed
          min-h-[52px]
          whitespace-nowrap
        `}
      >
        <Sun aria-hidden className="w-6 h-6 text-yellow-300" />
        {!compact && (
          <Sparkles
            aria-hidden
            className="w-5 h-5 text-yellow-200 hidden sm:block"
          />
        )}
        <span className="drop-shadow-sm">{primaryLabel}</span>
        <ArrowRight
          aria-hidden
          className="w-6 h-6 motion-safe:group-hover:translate-x-1 transition-transform"
        />
      </button>

      {/* ================= SECONDARY QUIZ BUTTON ================= */}
      <button
        type="button"
        onClick={() => router.push('/quiz')}
        aria-label="మహర్షి పై క్విజ్"
        className={`
          group flex items-center justify-center gap-2
          px-6 py-3 text-base
          rounded-full
          bg-[#1a237e]
          hover:bg-[#0d154f]
          text-white font-medium
          shadow-sm
          motion-safe:hover:scale-[1.02]
          transition
          focus-visible:outline-none
          focus-visible:ring-4
          focus-visible:ring-[#9fa8da]
          focus-visible:ring-offset-2
          focus-visible:ring-offset-white
          min-h-[48px]
          whitespace-nowrap
        `}
      >
        <Brain aria-hidden className="w-5 h-5 text-indigo-200" />
        <span> మహర్షి పై క్విజ్.</span>
        <ArrowRight
          aria-hidden
          className="w-5 h-5 motion-safe:group-hover:translate-x-1 transition-transform"
        />
      </button>

{/* ================= PRAVAR BUTTON ================= */}
<button
  type="button"
  onClick={() => router.push('/pravarform')}
  aria-label="మీ ప్రవర వివరాలు చూడండి"
  className={`
    group flex items-center justify-center gap-2
    px-6 py-3 text-base
    rounded-full
    bg-[#00695c]
    hover:bg-[#004d40]
    text-white font-medium
    shadow-sm
    motion-safe:hover:scale-[1.02]
    transition
    focus-visible:outline-none
    focus-visible:ring-4
    focus-visible:ring-[#80cbc4]
    focus-visible:ring-offset-2
    focus-visible:ring-offset-white
    min-h-[48px]
    whitespace-nowrap
  `}
>
  <User aria-hidden className="w-5 h-5 text-emerald-200" />
  <span>మీ ప్రవర తెలుసుకోండి</span>
  <ArrowRight
    aria-hidden
    className="w-5 h-5 motion-safe:group-hover:translate-x-1 transition-transform"
  />
</button>

      {/* ===== Screen reader helper ===== */}
      <span id="sandhya-help" className="sr-only">
        ఈ బటన్ సంధ్యావందనం మంత్రాలను క్రమంగా ప్రారంభిస్తుంది
      </span>

      {/* ===== Visible tagline ===== */}
      <span
        className="text-sm text-[#5d4037] italic select-none"
        aria-hidden="true"
      >
        సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
      </span>
    </div>
  );
}
