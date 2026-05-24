"use client";

/**
 * lib/agents/useSandhyaWeatherA2A.ts
 *
 * A2A Communication — SandhyaAgent ↔ WeatherAgent
 *
 * ── ఎందుకు ఇది real A2A? ──────────────────────────────────────────────────
 *
 * Agent 1 (SandhyaAgent):
 *   Observe: current time + location
 *   Decide:  ఏ సంధ్య సమయం? active గా ఉందా?
 *   Output:  { sandhyaType, minutesLeft, isActive }
 *                    ↓ A2A message
 * Agent 2 (WeatherAgent):
 *   Receive: SandhyaAgent message
 *   Observe: current weather (temperature, rain)
 *   Decide:  SandhyaAgent context తో weather advice మారుతుంది
 *            "వర్షం" alone కాదు — "సంధ్య సమయం లో వర్షం" specific advice
 *   Act:     Combined message generate చేస్తుంది
 *   Propagate: UI కి final combined result వెళ్తుంది
 *
 * ── Human involvement ──────────────────────────────────────────────────────
 *   User: page open చేసాడు మాత్రమే
 *   A2A:  రెండు agents automatically communicate చేసాయి
 */

import { useState, useEffect } from "react";
import { calcForDate } from "@/components/PanchangaCard";

type LocationProp = { lat: number; lng: number; city?: string } | null;

// ── Agent Message type — A2A protocol ────────────────────────────────────────
interface SandhyaMessage {
  from:         "SandhyaAgent";
  to:           "WeatherAgent";
  sandhyaType:  "Pratah" | "Madhyanam" | "Sayam" | null;
  sandhyaLabel: string;
  minutesLeft:  number;
  isActive:     boolean;
  sentAt:       number;
}

// ── Final combined result ─────────────────────────────────────────────────────
export interface A2AResult {
  // From SandhyaAgent
  sandhyaType:    "Pratah" | "Madhyanam" | "Sayam" | null;
  sandhyaLabel:   string;
  minutesLeft:    number;
  isActive:       boolean;

  // From WeatherAgent
  temp:           number;
  weatherIcon:    string;
  weatherLabel:   string;

  // A2A combined — WeatherAgent used SandhyaAgent context
  combinedAdvice: string;   // ← ఇది real A2A output
  alertLevel:     "normal" | "caution" | "warning";

  // Meta
  message:        SandhyaMessage;  // A2A message object
  status:         "idle" | "loading" | "success" | "error";
}

// ── Helper: SandhyaAgent ─────────────────────────────────────────────────────
function runSandhyaAgent(location: LocationProp): SandhyaMessage {
  const now = new Date();
  const p   = calcForDate(now, location?.lat, location?.lng);
  const nowH = now.getHours() + now.getMinutes() / 60;
  const noon = (p.srH + p.ssH) / 2;

  let sandhyaType: SandhyaMessage["sandhyaType"] = null;
  let sandhyaLabel = "";
  let minutesLeft  = 0;
  let isActive     = false;

  if (nowH >= p.srH - 0.75 && nowH < p.srH + 0.25) {
    sandhyaType  = "Pratah";
    sandhyaLabel = "🌅 ప్రాతః సంధ్య";
    minutesLeft  = Math.round((p.srH + 0.25 - nowH) * 60);
    isActive     = true;
  } else if (nowH >= noon - 0.75 && nowH < noon + 0.75) {
    sandhyaType  = "Madhyanam";
    sandhyaLabel = "☀️ మాధ్యాహ్నిక సంధ్య";
    minutesLeft  = Math.round((noon + 0.75 - nowH) * 60);
    isActive     = true;
  } else if (nowH >= p.ssH - 0.75 && nowH < p.ssH + 0.25) {
    sandhyaType  = "Sayam";
    sandhyaLabel = "🌇 సాయంత్ర సంధ్య";
    minutesLeft  = Math.round((p.ssH + 0.25 - nowH) * 60);
    isActive     = true;
  }

  // SandhyaAgent → WeatherAgent కి message పంపుతుంది
  return {
    from:         "SandhyaAgent",
    to:           "WeatherAgent",
    sandhyaType,
    sandhyaLabel,
    minutesLeft,
    isActive,
    sentAt:       Date.now(),
  };
}

// ── Helper: WeatherAgent — SandhyaAgent message చదివి decision మారుస్తుంది ──
function buildCombinedAdvice(
  message: SandhyaMessage,
  temp: number,
  rain: number,
  wind: number
): { advice: string; alertLevel: A2AResult["alertLevel"] } {

  const isRaining = rain > 50;
  const isHot     = temp > 36;
  const isWindy   = wind > 25;
  const { isActive, sandhyaLabel, minutesLeft } = message;

  // ── A2A Decision: SandhyaAgent context + Weather combined ────────────────
  if (isActive && isRaining) {
    return {
      advice: `${sandhyaLabel} సమయం (${minutesLeft} నిమిషాలు) — వర్షం ఉంది, లోపల చేయండి`,
      alertLevel: "warning",
    };
  }
  if (isActive && isHot) {
    return {
      advice: `${sandhyaLabel} సమయం — ${temp}° వేడి, నీడలో చేయండి`,
      alertLevel: "caution",
    };
  }
  if (isActive && isWindy) {
    return {
      advice: `${sandhyaLabel} సమయం — గాలి ఎక్కువగా ఉంది, శాంతిగా చేయండి`,
      alertLevel: "caution",
    };
  }
  if (isActive) {
    return {
      advice: `${sandhyaLabel} సమయం — వాతావరణం బాగుంది, ఇప్పుడే చేయండి 🙏`,
      alertLevel: "normal",
    };
  }

  // Sandhya active కాదు — weather alone
  if (isRaining) return { advice: "వర్షం పడుతోంది — లోపల ఉండండి", alertLevel: "caution" };
  if (isHot)     return { advice: `${temp}° వేడిగా ఉంది — నీళ్ళు తాగండి`, alertLevel: "caution" };
  return { advice: "వాతావరణం బాగుంది", alertLevel: "normal" };
}

// ── Weather labels ────────────────────────────────────────────────────────────
function getWeatherLabel(temp: number, rain: number): { icon: string; label: string } {
  if (rain > 60) return { icon: "🌧️", label: "వర్షం పడుతోంది" };
  if (rain > 30) return { icon: "⛅", label: "మేఘాలు ఉన్నాయి" };
  if (temp > 38) return { icon: "🌡️", label: "చాలా వేడిగా ఉంది" };
  if (temp > 32) return { icon: "☀️", label: "వేడిగా ఉంది" };
  if (temp < 18) return { icon: "🧥", label: "చల్లగా ఉంది" };
  return { icon: "🌤️", label: "వాతావరణం బాగుంది" };
}

// ── Main hook — A2A orchestrates both agents ──────────────────────────────────
export function useSandhyaWeatherA2A(location: LocationProp): A2AResult {
  const [result, setResult] = useState<A2AResult>({
    sandhyaType: null, sandhyaLabel: "", minutesLeft: 0, isActive: false,
    temp: 0, weatherIcon: "🌤️", weatherLabel: "", combinedAdvice: "",
    alertLevel: "normal",
    message: { from:"SandhyaAgent", to:"WeatherAgent", sandhyaType:null, sandhyaLabel:"", minutesLeft:0, isActive:false, sentAt:0 },
    status: "idle",
  });

  useEffect(() => {
    if (!location) return;
    setResult(p => ({ ...p, status: "loading" }));

    // ── Step 1: SandhyaAgent runs ─────────────────────────────────────────
    const message = runSandhyaAgent(location);

    // ── Step 2: WeatherAgent receives message + fetches weather ──────────
    fetch(
      `https://api.open-meteo.com/v1/forecast?` +
      `latitude=${location.lat}&longitude=${location.lng}` +
      `&current=temperature_2m,precipitation_probability,wind_speed_10m` +
      `&timezone=Asia%2FKolkata&forecast_days=1`
    )
      .then(r => r.json())
      .then(data => {
        const temp = Math.round(data.current.temperature_2m);
        const rain = data.current.precipitation_probability;
        const wind = Math.round(data.current.wind_speed_10m);

        const { icon, label }        = getWeatherLabel(temp, rain);
        const { advice, alertLevel } = buildCombinedAdvice(message, temp, rain, wind);

        // ── Step 3: Combined result propagate to UI ───────────────────────
        setResult({
          sandhyaType:    message.sandhyaType,
          sandhyaLabel:   message.sandhyaLabel,
          minutesLeft:    message.minutesLeft,
          isActive:       message.isActive,
          temp,
          weatherIcon:    icon,
          weatherLabel:   label,
          combinedAdvice: advice,
          alertLevel,
          message,
          status: "success",
        });
      })
      .catch(() => setResult(p => ({ ...p, status: "error" })));

    // 60 seconds refresh
    const interval = setInterval(() => {
      const msg = runSandhyaAgent(location);
      setResult(p => ({ ...p, message: msg, sandhyaType: msg.sandhyaType, sandhyaLabel: msg.sandhyaLabel, minutesLeft: msg.minutesLeft, isActive: msg.isActive }));
    }, 60_000);

    return () => clearInterval(interval);
  }, [location?.lat, location?.lng]);

  return result;
}