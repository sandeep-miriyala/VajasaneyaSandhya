"use client";

/**
 * SandhyaBanner.tsx
 *
 * The visual output of PanchangaCalendarAgent.
 * Place this at the TOP of your page — above everything.
 * It automatically shows the right UI based on agent's displayMode.
 *
 * USAGE:
 *   const agent = usePanchangaAgent(location);
 *   <SandhyaBanner agent={agent} />
 *
 * NO PROPS other than agent — it decides everything itself.
 */

import React, { useEffect, useState } from "react";
import type { AgentResult } from "@/lib/agents/usePanchangaAgent";

// ─── Special day config ───────────────────────────────────────────────────────
const SPECIAL_DAY_CONFIG = {
  ekadasi:  { bg: "#1b5e20", accent: "#a5d6a7", label: " ఏకాదశి", sub: "ఉపవాసం & విష్ణు పూజ శుభకరం" },
  pournami: { bg: "#0d47a1", accent: "#90caf9", label: "🌕 పౌర్ణమి", sub: "చంద్రుడు పూర్ణంగా ఉన్నాడు" },
  amavasya: { bg: "#212121", accent: "#9e9e9e", label: "🌑 అమావాస్య", sub: "పితృ తర్పణానికి శుభదినం" },
  ugadi:    { bg: "#e65100", accent: "#ffcc80", label: " ఉగాది!", sub: "తెలుగు నూతన సంవత్సర శుభాకాంక్షలు" },
};

// ─── Minute countdown display ────────────────────────────────────────────────
function MinutesLeft({ minutes }: { minutes: number }) {
  const urgent = minutes <= 10;
  return (
    <span
      className="font-mono font-black text-lg tabular-nums"
      style={{ color: urgent ? "#ffb74d" : "#ffffff" }}
    >
      {minutes}
    </span>
  );
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────
function BannerSkeleton() {
  return (
    <div
      className="w-full px-4 py-3 animate-pulse"
      style={{ background: "#3e2723" }}
      aria-hidden="true"
    >
      <div className="max-w-2xl mx-auto flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white/10" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 bg-white/10 rounded w-40" />
          <div className="h-2.5 bg-white/10 rounded w-56" />
        </div>
      </div>
    </div>
  );
}

// ─── Main Banner ─────────────────────────────────────────────────────────────
export default function SandhyaBanner({ agent }: { agent: AgentResult }) {
  const [visible, setVisible] = useState(false);

  // Fade in after mount
  useEffect(() => {
    if (agent.status === "success") {
      const t = setTimeout(() => setVisible(true), 100);
      return () => clearTimeout(t);
    }
  }, [agent.status]);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (agent.status === "loading") return <BannerSkeleton />;

  // ── Error — silent fallback, don't break UI ──────────────────────────────
  if (agent.status === "error") return null;

  const special = agent.specialDay
    ? SPECIAL_DAY_CONFIG[agent.specialDay as keyof typeof SPECIAL_DAY_CONFIG]
    : null;

  return (
    <div
      className="w-full transition-all duration-500"
      style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(-8px)" }}
    >

      {/* ── Special day banner (above everything) ── */}
      {special && (
        <div
          className="w-full px-4 py-2 text-center text-sm font-semibold"
          style={{ background: special.bg, color: special.accent }}
        >
          {special.label} — {special.sub}
        </div>
      )}

      {/* ── Rahukaal warning ── */}
      {agent.isRahuKaal && (
        <div className="w-full px-4 py-2 text-center text-xs font-bold bg-red-900 text-red-200">
           రాహుకాలం నడుస్తుంది ({agent.rahuKaal})
        </div>
      )}

      {/* ── Main sandhya banner ── */}
      {agent.displayMode === "sandhya_active" && (
        <div
          className="w-full px-4 py-3"
          style={{ background: "linear-gradient(135deg, #4e342e, #6d4c41)" }}
        >
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <div className="text-2xl flex-shrink-0" aria-hidden="true"></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-white font-black text-base">{agent.label} సంధ్యావందనం</span>
                <span className="text-amber-300 text-xs font-medium">ఇప్పుడే సమయం</span>
              </div>
              <div className="text-amber-200/70 text-xs mt-0.5">
                {agent.tithi} · {agent.nakshatra} · {agent.sunrise} ↑ {agent.sunset} ↓
              </div>
            </div>
            {/* Minutes countdown */}
            <div className="flex-shrink-0 text-right">
              <div className="flex items-baseline gap-1">
                <MinutesLeft minutes={agent.minutesLeft} />
                <span className="text-amber-200/60 text-xs">నిమిషాలు</span>
              </div>
              <div className="text-amber-200/40 text-xs">{agent.windowEnd} వరకు</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Waiting / countdown mode ── */}
      {(agent.displayMode === "waiting" || agent.displayMode === "countdown") && (
        <div
          className="w-full px-4 py-2.5"
          style={{ background: "#3e2723" }}
        >
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <div className="text-lg flex-shrink-0" aria-hidden="true"></div>
            <div className="flex-1 min-w-0">
              <div className="text-amber-200/80 text-xs font-medium">
                {agent.tithi} · {agent.vara} · {agent.nakshatra}
              </div>
              <div className="text-amber-200/50 text-xs mt-0.5">
                {agent.nextWindow}
              </div>
            </div>
            <div className="text-amber-200/40 text-xs flex-shrink-0">
              ↑ {agent.sunrise} &nbsp; ↓ {agent.sunset}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}