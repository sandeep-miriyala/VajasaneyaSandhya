"use client";

/**
 * lib/agents/useWeatherAgent.ts
 * Open-Meteo — free, no API key
 * Simple output for 50+ age users
 */

import { useState, useEffect } from "react";

type LocationProp = { lat: number; lng: number; city?: string } | null;

export interface WeatherResult {
  temp:      number;
  icon:      string;   // emoji
  label:     string;   // simple Telugu — "వేడిగా ఉంది"
  status:    "idle" | "loading" | "success" | "error";
}

function getLabel(temp: number, rain: number): { icon: string; label: string } {
  if (rain > 60) return { icon: "🌧️", label: "వర్షం పడుతోంది" };
  if (rain > 30) return { icon: "⛅", label: "మేఘాలు ఉన్నాయి" };
  if (temp > 38) return { icon: "🌡️", label: "చాలా వేడిగా ఉంది" };
  if (temp > 32) return { icon: "☀️", label: "వేడిగా ఉంది" };
  if (temp < 18) return { icon: "🧥", label: "చల్లగా ఉంది" };
  return { icon: "🌤️", label: "వాతావరణం బాగుంది" };
}

export function useWeatherAgent(location: LocationProp): WeatherResult {
  const [result, setResult] = useState<WeatherResult>({
    temp: 0, icon: "🌤️", label: "", status: "idle",
  });

  useEffect(() => {
    if (!location) return;
    setResult(p => ({ ...p, status: "loading" }));

    fetch(
      `https://api.open-meteo.com/v1/forecast?` +
      `latitude=${location.lat}&longitude=${location.lng}` +
      `&current=temperature_2m,precipitation_probability` +
      `&timezone=Asia%2FKolkata&forecast_days=1`
    )
      .then(r => r.json())
      .then(data => {
        const temp = Math.round(data.current.temperature_2m);
        const rain = data.current.precipitation_probability;
        const { icon, label } = getLabel(temp, rain);
        setResult({ temp, icon, label, status: "success" });
      })
      .catch(() => setResult(p => ({ ...p, status: "error" })));

  }, [location?.lat, location?.lng]);

  return result;
}