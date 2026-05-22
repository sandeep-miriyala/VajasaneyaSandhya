'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { User, Sun, Sparkles, ArrowRight, Brain, BookOpen } from 'lucide-react';
import { ritualsMantras } from '@/data/ritualsMantras';
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";

type Props = {
  className?: string;
  compact?: boolean;
  label?: string;
  showLogo?: boolean;
};

/* ===== Sandhya Logic ===== */
function getSandhyaLabel(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 6) return '🌅 ప్రాతః';
  if (hour >= 11 && hour < 12) return '☀️ మాధ్యాహ్నిక';
  if (hour >= 16 && hour < 19) return '🌇 సాయంత్ర';
  return null;
}

export default function StartSandhyavandanamButton({
  className = '',
  compact = false,
  label,
  showLogo = true,
}: Props) {

  const router = useRouter();

  /* ===== Ritual Keys ===== */
  const ritualKeys = Object.keys(ritualsMantras ?? {});
  const firstRitualKey = ritualKeys.length > 0 ? ritualKeys[0] : null;

  /* ===== General Mantra Keys ===== */
  const generalKeys = Object.keys(shuklaYajurveda ?? {});
  const firstGeneralKey = generalKeys.length > 0 ? generalKeys[0] : null;

  /* ===== Mount-safe Time ===== */
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setCurrentTime(new Date());
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, []);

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

      {/* ===== LOGO ===== */}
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
          firstRitualKey &&
          router.push(`/ritualsMantras/${firstRitualKey}`)
        }
        disabled={!firstRitualKey}
        className={`
          group flex items-center justify-center gap-2
          ${compact ? 'px-6 py-3 text-base' : 'px-8 sm:px-10 py-4 text-lg'}
          rounded-full
          bg-[#4e342e] hover:bg-[#3e2723]
          text-white font-semibold
          shadow-md transition
        `}
      >
        <Sun className="w-6 h-6 text-yellow-300" />
        {!compact && (
          <Sparkles className="w-5 h-5 text-yellow-200 hidden sm:block" />
        )}
        <span>{primaryLabel}</span>
        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
      </button>

      {/* ================= GENERAL MANTRAS BUTTON ================= */}
      <button
        type="button"
        onClick={() =>
          firstGeneralKey &&
          router.push(`/generalmantras/${firstGeneralKey}`)
        }
        disabled={!firstGeneralKey}
        className={`
          group flex items-center justify-center gap-2
          ${compact ? 'px-6 py-3 text-base' : 'px-8 sm:px-10 py-4 text-lg'}
          rounded-full
          bg-[#1b5e20] hover:bg-[#2e7d32]
          text-white font-semibold
          shadow-md transition
        `}
      >
        <BookOpen className="w-6 h-6 text-green-200" />
        {!compact && (
          <Sparkles className="w-5 h-5 text-green-100 hidden sm:block" />
        )}
        <span>సాధారణ మంత్రాలు</span>
        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
      </button>

      {/* ================= QUIZ BUTTON ================= */}
      <button
        type="button"
        onClick={() => router.push('/quiz')}
        className="group flex items-center gap-2 px-6 py-3 rounded-full bg-[#1a237e] hover:bg-[#0d154f] text-white transition"
      >
        <Brain className="w-5 h-5 text-indigo-200" />
        <span>మహర్షి పై క్విజ్</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </button>

      {/* ================= PRAVAR BUTTON ================= */}
      <button
        type="button"
        onClick={() => router.push('/pravarform')}
        className="group flex items-center gap-2 px-6 py-3 rounded-full bg-[#00695c] hover:bg-[#004d40] text-white transition"
      >
        <User className="w-5 h-5 text-emerald-200" />
        <span>మీ ప్రవర తెలుసుకోండి</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </button>

        <button
        type="button"
        onClick={() => router.push('/satakam')}
        className="group flex items-center gap-2 px-6 py-3 rounded-full bg-[#00695c] hover:bg-[#004d40] text-white transition"
      >
        <User className="w-5 h-5 text-emerald-200" />
        <span>శతక పద్యాలు</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </button>

      <span className="text-sm text-[#5d4037] italic">
        సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
      </span>
    </div>
  );
}
