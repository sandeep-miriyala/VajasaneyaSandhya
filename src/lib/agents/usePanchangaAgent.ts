"use client";

/**
 * usePanchangaAgent.ts
 *
 * PanchangaCalendarAgent — runs automatically on page load.
 * No LLM, no API, no server. Pure JS using your existing
 * calcForDate() + getSunriseSunset() functions.
 *
 * WHAT IT DOES:
 *  1. Observes  → current time + user location
 *  2. Decides   → which sandhya window, rahukaal, special day
 *  3. Returns   → structured AgentResult for your 3 components
 *
 * USAGE in page.tsx:
 *   const agent = usePanchangaAgent(location);
 *   <SandhyaBanner agent={agent} />
 *   <PanchangaCalendar location={location} agent={agent} />
 *   <StartSandhyavandanamButton agent={agent} />
 */

import { useState, useEffect, useCallback } from "react";
import { calcForDate } from "@/components/PanchangaCard"; // actual export location

// ─── Types ────────────────────────────────────────────────────────────────────

export type SandhyaType = "Pratah" | "Madhyanam" | "Sayam";
export type DisplayMode = "sandhya_active" | "waiting" | "countdown";
export type SpecialDay  = "ekadasi" | "pournami" | "amavasya" | "ugadi" | null;

export type LocationProp = {
  lat: number;
  lng: number;
  city?: string;
} | null;

export interface AgentResult {
  // ── Sandhya window ──────────────────────────────
  sandhyaType:   SandhyaType | null;
  label:         string;             // "☀️ మాధ్యాహ్నిక"
  minutesLeft:   number;             // 34  (minutes remaining in window)
  windowStart:   string;             // "11:00"
  windowEnd:     string;             // "12:30"
  nextWindow:    string;             // "సాయం సంధ్య — 16:00 కి"

  // ── Panchanga ───────────────────────────────────
  tithi:         string;             // "శు పంచమి"
  vara:          string;             // "శుక్రవారం"
  nakshatra:     string;             // "విశాఖ"
  yoga:          string;
  sunrise:       string;             // "06:04"
  sunset:        string;             // "18:32"

  // ── Warnings ────────────────────────────────────
  isRahuKaal:    boolean;
  rahuKaal:      string;             // "10:30 - 12:00"
  yamaGanda:     string;
  guliKaal:      string;

  // ── Display decisions ────────────────────────────
  specialDay:    SpecialDay;
  displayMode:   DisplayMode;
  calendarMonth: number;             // today's month → auto-navigate
  calendarYear:  number;

  // ── Agent metadata ───────────────────────────────
  status:        "success" | "error" | "loading";
  lastRun:       Date;
  error?:        string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtHHMM(h: number): string {
  const hh = ((Math.floor(h) % 24) + 24) % 24;
  const mm = Math.round((h - Math.floor(h)) * 60) % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/** Parse "ఉ 10:30 - ఉ 12:00" → true/false for current time */
function isCurrentlyInSlot(slotStr: string, now: Date): boolean {
  try {
    // slotStr format: "ఉ 10:30 - ఉ 12:00" or "సా 04:00 - సా 05:30"
    const nums = slotStr.match(/(\d{2}):(\d{2})/g);
    if (!nums || nums.length < 2) return false;

    const [startH, startM] = nums[0].split(":").map(Number);
    const [endH,   endM  ] = nums[1].split(":").map(Number);

    const nowMins   = now.getHours() * 60 + now.getMinutes();
    const startMins = startH * 60 + startM;
    const endMins   = endH   * 60 + endM;

    // Handle PM prefix in Telugu (సా = afternoon/evening)
    // If slot string starts with సా and hour < 12, add 12
    const slots = slotStr.split(" - ");
    const adjustedStart = slots[0].startsWith("సా") && startH < 12
      ? startMins + 720 : startMins;
    const adjustedEnd   = slots[1]?.startsWith("సా") && endH < 12
      ? endMins   + 720 : endMins;

    return nowMins >= adjustedStart && nowMins < adjustedEnd;
  } catch {
    return false;
  }
}

/**
 * Determine sandhya window from current time + sunrise/sunset.
 * Uses your existing getSunriseSunset() indirectly via srH/ssH
 * from calcForDate().
 */
function getSandhyaWindow(now: Date, srH: number, ssH: number) {
  const h   = now.getHours();
  const min = now.getMinutes();
  const nowH = h + min / 60;

  // Pratah: 45 min before sunrise → sunrise
  const pratahStart = srH - 0.75;
  const pratahEnd   = srH + 0.25; // 15 min after sunrise

  // Madhyanam: 45 min before solar noon → 45 min after
  const noon         = (srH + ssH) / 2;
  const madhyamStart = noon - 0.75;
  const madhyamEnd   = noon + 0.75;

  // Sayam: 45 min before sunset → sunset
  const sayamStart = ssH - 0.75;
  const sayamEnd   = ssH + 0.25;

  if (nowH >= pratahStart && nowH < pratahEnd) {
    return {
      type:        "Pratah" as SandhyaType,
      label:       "🌅 ప్రాతః",
      start:       pratahStart,
      end:         pratahEnd,
      minutesLeft: Math.round((pratahEnd - nowH) * 60),
    };
  }
  if (nowH >= madhyamStart && nowH < madhyamEnd) {
    return {
      type:        "Madhyanam" as SandhyaType,
      label:       "☀️ మాధ్యాహ్నిక",
      start:       madhyamStart,
      end:         madhyamEnd,
      minutesLeft: Math.round((madhyamEnd - nowH) * 60),
    };
  }
  if (nowH >= sayamStart && nowH < sayamEnd) {
    return {
      type:        "Sayam" as SandhyaType,
      label:       "🌇 సాయంత్ర",
      start:       sayamStart,
      end:         sayamEnd,
      minutesLeft: Math.round((sayamEnd - nowH) * 60),
    };
  }

  // No active window — find next
  let nextWindow = `ప్రాతః సంధ్య — రేపు ${fmtHHMM(pratahStart)} కి`;
  if (nowH < pratahStart) {
    nextWindow = `ప్రాతః సంధ్య — ${fmtHHMM(pratahStart)} కి`;
  } else if (nowH < madhyamStart) {
    nextWindow = `మాధ్యాహ్నిక సంధ్య — ${fmtHHMM(madhyamStart)} కి`;
  } else if (nowH < sayamStart) {
    nextWindow = `సాయం సంధ్య — ${fmtHHMM(sayamStart)} కి`;
  }

  return { type: null, label: "", start: 0, end: 0, minutesLeft: 0, nextWindow };
}

/** Identify special tithi */
function getSpecialDay(tithi: string, isUgadi: boolean): SpecialDay {
  if (isUgadi)                return "ugadi";
  if (tithi.includes("ఏకాదశి")) return "ekadasi";
  if (tithi.includes("పౌర్ణమి")) return "pournami";
  if (tithi.includes("అమావాస్య")) return "amavasya";
  return null;
}

/** Find Ugadi for a year (simplified — full version in PanchangaCalendar) */
function isUgadiToday(now: Date): boolean {
  // Ugadi is Chaitra Shukla Pratipada — approximate check
  const m = now.getMonth(); // 2=March, 3=April
  const d = now.getDate();
  return (m === 2 || m === 3) && d >= 20 && d <= 15;
}

// ─── The Agent ────────────────────────────────────────────────────────────────

/**
 * usePanchangaAgent — React hook.
 * Call once in page.tsx. Refreshes every 60 seconds.
 * Passes structured AgentResult to all child components.
 */
export function usePanchangaAgent(location: LocationProp): AgentResult {
  const [result, setResult] = useState<AgentResult>({
    sandhyaType:   null,
    label:         "",
    minutesLeft:   0,
    windowStart:   "",
    windowEnd:     "",
    nextWindow:    "",
    tithi:         "",
    vara:          "",
    nakshatra:     "",
    yoga:          "",
    sunrise:       "",
    sunset:        "",
    isRahuKaal:    false,
    rahuKaal:      "",
    yamaGanda:     "",
    guliKaal:      "",
    specialDay:    null,
    displayMode:   "loading" as any,
    calendarMonth: new Date().getMonth(),
    calendarYear:  new Date().getFullYear(),
    status:        "loading",
    lastRun:       new Date(),
  });

  const run = useCallback(() => {
    try {
      const now = new Date();

      // ── Step 1: call your existing calcForDate ───────────────
      const p = calcForDate(
        now,
        location?.lat,
        location?.lng
      );

      // ── Step 2: compute sandhya window ──────────────────────
      const window = getSandhyaWindow(now, p.srH, p.ssH);

      // ── Step 3: check rahukaal ───────────────────────────────
      const inRahu = isCurrentlyInSlot(p.rahuKaal, now);

      // ── Step 4: special day ──────────────────────────────────
      const special = getSpecialDay(p.tithi, isUgadiToday(now));

      // ── Step 5: display mode decision ───────────────────────
      let displayMode: DisplayMode = "waiting";
      if (window.type !== null && window.minutesLeft > 0) {
        displayMode = "sandhya_active";
      } else if (window.minutesLeft <= 0) {
        displayMode = "countdown";
      }

      // ── Step 6: build AgentResult ───────────────────────────
      setResult({
        sandhyaType:   window.type,
        label:         window.label,
        minutesLeft:   window.minutesLeft,
        windowStart:   fmtHHMM(window.start),
        windowEnd:     fmtHHMM(window.end),
        nextWindow:    (window as any).nextWindow ?? "",

        tithi:         `${p.pakshaS} ${p.tithi}`,
        vara:          p.vara,
        nakshatra:     p.nak,
        yoga:          p.yoga,
        sunrise:       p.sunrise,
        sunset:        p.sunset,

        isRahuKaal:    inRahu,
        rahuKaal:      p.rahuKaal,
        yamaGanda:     p.yamaGanda,
        guliKaal:      p.guliKaal,

        specialDay:    special,
        displayMode,
        calendarMonth: now.getMonth(),
        calendarYear:  now.getFullYear(),

        status:  "success",
        lastRun: now,
      });

    } catch (e) {
      // Agent error → graceful fallback
      setResult(prev => ({
        ...prev,
        status: "error",
        error:  String(e),
        lastRun: new Date(),
      }));
    }
  }, [location]);

  // Run immediately on mount + every 60 seconds
  useEffect(() => {
    run();
    const interval = setInterval(run, 60_000);
    return () => clearInterval(interval);
  }, [run]);

  return result;
}