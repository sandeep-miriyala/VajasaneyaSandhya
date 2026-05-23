"use client";

/**
 * StartSandhyavandanamButton — UPDATED to use AgentResult
 *
 * CHANGES from your existing version:
 *  1. Accept agent prop (AgentResult) — optional, backward compatible
 *  2. Use agent.label instead of getSandhyaLabel() — more accurate
 *  3. Dim button if agent.isRahuKaal === true
 *  4. Show minutesLeft badge when sandhya is active
 *
 * Everything else stays EXACTLY the same.
 */

import React, { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { User, Sun, Sparkles, ArrowRight, Brain, BookOpen } from "lucide-react";
import { ritualsMantras } from "@/data/ritualsMantras";
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";
import type { AgentResult } from "@/lib/agents/usePanchangaAgent";

type Props = {
  className?: string;
  compact?: boolean;
  label?: string;
  showLogo?: boolean;
  agent?: AgentResult;           
};

// Keep your existing getSandhyaLabel as fallback
function getSandhyaLabel(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 6)   return "🌅 ప్రాతః";
  if (hour >= 11 && hour < 12) return "☀️ మాధ్యాహ్నిక";
  if (hour >= 16 && hour < 19) return "🌇 సాయంత్ర";
  return null;
}

export default function StartSandhyavandanamButton({
  className = "",
  compact = false,
  label,
  showLogo = true,
  agent,                         // ← NEW
}: Props) {
  const router = useRouter();

  const ritualKeys     = Object.keys(ritualsMantras ?? {});
  const firstRitualKey = ritualKeys.length > 0 ? ritualKeys[0] : null;

  const generalKeys     = Object.keys(shuklaYajurveda ?? {});
  const firstGeneralKey = generalKeys.length > 0 ? generalKeys[0] : null;

  // ── Fallback time state (used when agent is not provided) ─────────────────
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  useEffect(() => {
    if (agent) return; // agent handles time — skip interval
    const update = () => setCurrentTime(new Date());
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, [agent]);

  // ── Primary label ─────────────────────────────────────────────────────────
  const primaryLabel = useMemo(() => {
    if (label) return label;

    // Prefer agent label (more accurate — uses sunrise/sunset)
    if (agent?.status === "success" && agent.sandhyaType) {
      return `${agent.label} సంధ్యావందనం`;
    }

    // Fallback: your original getSandhyaLabel
    const fallback = currentTime ? getSandhyaLabel(currentTime) : null;
    return fallback ? `${fallback} సంధ్యావందనం` : "సంధ్యావందనం ప్రారంభించండి";
  }, [label, agent, currentTime]);

  // ── Rahukaal check ────────────────────────────────────────────────────────
  const isRahuKaal   = agent?.isRahuKaal ?? false;
  const sandhyaActive = agent?.displayMode === "sandhya_active";

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>

      {/* LOGO */}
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

      {/* PRIMARY BUTTON — same as before + agent enhancements */}
      <div className="relative">
        <button
          type="button"
          onClick={() => firstRitualKey && router.push(`/ritualsMantras/${firstRitualKey}`)}
          disabled={!firstRitualKey}
          className={`
            group flex items-center justify-center gap-2
            ${compact ? "px-6 py-3 text-base" : "px-8 sm:px-10 py-4 text-lg"}
            rounded-full
            ${isRahuKaal
              ? "bg-[#4e342e]/50 cursor-not-allowed"   // dim during rahukaal
              : "bg-[#4e342e] hover:bg-[#3e2723]"
            }
            text-white font-semibold shadow-md transition
          `}
        >
          <Sun className="w-6 h-6 text-yellow-300" />
          {!compact && <Sparkles className="w-5 h-5 text-yellow-200 hidden sm:block" />}
          <span>{primaryLabel}</span>
          <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Minutes left badge — shows only when sandhya is active */}
        {sandhyaActive && agent && agent.minutesLeft > 0 && (
          <div
            className="absolute -top-2 -right-2 text-xs font-black rounded-full px-2 py-0.5"
            style={{
              background: agent.minutesLeft <= 10 ? "#e65100" : "#2e7d32",
              color: "#ffffff",
              fontSize: "10px",
            }}
          >
            {agent.minutesLeft}మి
          </div>
        )}
      </div>

      {/* Rahukaal notice — only shows when agent detects it */}
      {isRahuKaal && (
        <p className="text-xs text-red-700 font-semibold text-center px-4">
           రాహుకాలం ({agent?.rahuKaal}) 
        </p>
      )}

      {/* ── All your existing buttons unchanged ── */}

      <button
        type="button"
        onClick={() => firstGeneralKey && router.push(`/generalmantras/${firstGeneralKey}`)}
        disabled={!firstGeneralKey}
        className={`
          group flex items-center justify-center gap-2
          ${compact ? "px-6 py-3 text-base" : "px-8 sm:px-10 py-4 text-lg"}
          rounded-full bg-[#1b5e20] hover:bg-[#2e7d32]
          text-white font-semibold shadow-md transition
        `}
      >
        <BookOpen className="w-6 h-6 text-green-200" />
        {!compact && <Sparkles className="w-5 h-5 text-green-100 hidden sm:block" />}
        <span>సాధారణ మంత్రాలు</span>
        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
      </button>

      <button
        type="button"
        onClick={() => router.push("/quiz")}
        className="group flex items-center gap-2 px-6 py-3 rounded-full bg-[#1a237e] hover:bg-[#0d154f] text-white transition"
      >
        <Brain className="w-5 h-5 text-indigo-200" />
        <span>మహర్షి పై క్విజ్</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </button>

      <button
        type="button"
        onClick={() => router.push("/pravarform")}
        className="group flex items-center gap-2 px-6 py-3 rounded-full bg-[#00695c] hover:bg-[#004d40] text-white transition"
      >
        <User className="w-5 h-5 text-emerald-200" />
        <span>మీ ప్రవర తెలుసుకోండి</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </button>

      <button
        type="button"
        onClick={() => router.push("/satakam")}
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