// useVedhaMantraRadioAgent.ts
//
// A small "agent" for the radio module, following the same shape as
// usePanchangaAgent — it doesn't control playback itself (I don't have
// VedhaMantraRadio's internal API), it just computes a time-aware
// suggestion the UI can display, and optionally hand to the radio
// component as a prop once you tell me what prop it expects.
//
// Sandhya windows below are simple clock-time heuristics (not tied to
// actual sunrise/sunset for the user's location). PanchangaCard.tsx
// already computes real sunrise/sunset via getSunriseSunset() — if you
// want this agent to use the REAL local sunrise/sunset instead of fixed
// clock windows, that function needs to be exported from PanchangaCard
// (same export-it situation as downloadPoster earlier) and passed in
// here, or duplicated. Left as fixed windows for now since that's the
// only thing I can build without guessing at that file's internals.

import { useMemo } from "react";

type LocationProp = { lat: number; lng: number; city?: string } | null;

export type SandhyaWindow = "brahma-muhurtam" | "morning" | "midday" | "evening" | "night";

export interface RadioSuggestion {
  window: SandhyaWindow;
  label: string;          // Telugu label to show the user
  categoryHint: string;   // suggested mantra category — wire to your
                           // radio's actual category/playlist prop
  icon: string;
}

const WINDOWS: { window: SandhyaWindow; from: number; to: number; label: string; categoryHint: string; icon: string }[] = [
  { window: "brahma-muhurtam", from: 4.0,  to: 5.5,  label: "బ్రహ్మ ముహూర్తం — గాయత్రీ జపానికి ఉత్తమ సమయం", categoryHint: "gayatri",   icon: "🌌" },
  { window: "morning",         from: 5.5,  to: 9.0,  label: "ఉదయ సంధ్య — నిత్య మంత్రాలు వినండి",             categoryHint: "sandhya",   icon: "🌅" },
  { window: "midday",          from: 11.0, to: 13.5, label: "మధ్యాహ్నిక సంధ్య సమయం",                          categoryHint: "sandhya",   icon: "☀️" },
  { window: "evening",         from: 17.0, to: 19.5, label: "సాయం సంధ్య — దీపారాధన మంత్రాలు",                categoryHint: "sandhya",   icon: "🌇" },
];

function classify(hour: number): typeof WINDOWS[number] | null {
  return WINDOWS.find((w) => hour >= w.from && hour < w.to) ?? null;
}

/**
 * useVedhaMantraRadioAgent
 * Returns a time-appropriate suggestion for what to play right now.
 * `location` is accepted (and typed) for forward-compatibility with
 * real sunrise/sunset-based windows, but isn't used yet — see note above.
 */
export function useVedhaMantraRadioAgent(location?: LocationProp): RadioSuggestion {
  return useMemo(() => {
    const now = new Date();
    const hour = now.getHours() + now.getMinutes() / 60;
    const match = classify(hour);

    if (match) {
      return {
        window: match.window,
        label: match.label,
        categoryHint: match.categoryHint,
        icon: match.icon,
      };
    }

    return {
      window: "night",
      label: "శాంతమైన మంత్రాలు వినండి",
      categoryHint: "general",
      icon: "🌙",
    };
  }, [location]);
}

export default useVedhaMantraRadioAgent;