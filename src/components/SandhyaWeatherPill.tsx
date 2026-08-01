"use client";

/**
 * components/SandhyaWeatherPill.tsx
 *
 * A2A combined output UI — SandhyaAgent + WeatherAgent result చూపిస్తుంది.
 *
 * Layout note: this renders as its OWN card/row, not as a same-height item
 * meant to sit inline inside a flex-wrap alongside single-line pills (e.g.
 * the "నా స్థానం" button + city text in page.tsx's header). It carries two
 * lines of content (weather + advice), so give it its own row there.
 */

import React from "react";
import { useSandhyaWeatherA2A } from "@/lib/agents/Usesandhyaweathera2a";
type LocationProp = { lat: number; lng: number; city?: string } | null;

export default function SandhyaWeatherPill({ location }: { location: LocationProp }) {
  const a2a = useSandhyaWeatherA2A(location);

  if (!location || a2a.status === "idle") return null;

  if (a2a.status === "loading") {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 border border-gray-100 px-3 py-1.5 text-xs text-gray-400 mx-auto">
        ⏳ లోడ్ అవుతోంది...
      </div>
    );
  }

  if (a2a.status === "error") return null;

  const colors = {
    normal:  { bg: "bg-sky-50",   border: "border-sky-200",   text: "text-sky-800"  },
    caution: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-800"},
    warning: { bg: "bg-red-50",   border: "border-red-200",   text: "text-red-800"  },
  };
  const c = colors[a2a.alertLevel];

  return (
    <div
      className={`mx-auto w-fit max-w-full rounded-2xl border ${c.bg} ${c.border} px-4 py-2 flex items-center gap-2.5`}
    >
      {/* Weather chip — icon + temp + label, single line */}
      <span
        aria-label={`వాతావరణం: ${a2a.weatherLabel}, ${a2a.temp} డిగ్రీలు`}
        className={`inline-flex items-center gap-1 shrink-0 text-sm font-bold ${c.text}`}
      >
        <span aria-hidden="true">{a2a.weatherIcon}</span>
        {a2a.temp}° · {a2a.weatherLabel}
      </span>

      {/* Divider */}
      <span className={`h-4 w-px shrink-0 ${c.border} border-l`} aria-hidden="true" />

      {/* A2A combined advice */}
      <span
        aria-live="polite"
        aria-atomic="true"
        className={`text-xs font-medium truncate ${c.text}`}
      >
        {a2a.combinedAdvice}
      </span>
    </div>
  );
}