"use client";

/**
 * components/SandhyaWeatherPill.tsx
 *
 * A2A combined output UI — SandhyaAgent + WeatherAgent result చూపిస్తుంది.
 * Location button దగ్గర small pill గా.
 */

import React from "react";
import { useSandhyaWeatherA2A } from "@/lib/agents/Usesandhyaweathera2a";
type LocationProp = { lat: number; lng: number; city?: string } | null;

export default function SandhyaWeatherPill({ location }: { location: LocationProp }) {
  const a2a = useSandhyaWeatherA2A(location);

  if (!location || a2a.status === "idle") return null;

  if (a2a.status === "loading") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 border border-gray-100 px-3 py-1.5 text-xs text-gray-400">
        ⏳ లోడ్ అవుతోంది...
      </span>
    );
  }

  if (a2a.status === "error") return null;

  // Alert level colors
  const colors = {
    normal:  { bg: "bg-sky-50",    border: "border-sky-200",  text: "text-sky-800"  },
    caution: { bg: "bg-amber-50",  border: "border-amber-200",text: "text-amber-800"},
    warning: { bg: "bg-red-50",    border: "border-red-200",  text: "text-red-800"  },
  };
  const c = colors[a2a.alertLevel];

  return (
    <div className="flex flex-col items-center gap-1.5 mt-1">

      {/* Weather pill — temp + label */}
      <span
        aria-label={`వాతావరణం: ${a2a.weatherLabel}, ${a2a.temp} డిగ్రీలు`}
        className={`inline-flex items-center gap-1.5 rounded-full ${c.bg} border ${c.border} px-3 py-1.5 text-sm font-semibold ${c.text}`}
      >
        <span aria-hidden="true">{a2a.weatherIcon}</span>
        {a2a.temp}° · {a2a.weatherLabel}
      </span>

      {/* A2A combined advice — సంధ్య + weather together */}
      <span
        aria-live="polite"
        aria-atomic="true"
        className={`text-xs font-medium text-center px-3 ${c.text}`}
      >
        {a2a.combinedAdvice}
      </span>

    </div>
  );
}