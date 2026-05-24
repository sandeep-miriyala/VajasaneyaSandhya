"use client";

import { useState, useEffect, useCallback } from "react";
import { calcForDate } from "@/components/PanchangaCard";

// ─── Types ────────────────────────────────────────────────────────────────────

export type SandhyaType = "Pratah" | "Madhyanam" | "Sayam";
export type DisplayMode = "sandhya_active" | "waiting" | "countdown";
export type SpecialDay  = "ekadasi" | "pournami" | "amavasya" | "ugadi" | null;

export type LocationProp = { lat: number; lng: number; city?: string } | null;

export interface AgentResult {
  // ── Sandhya window ──────────────────────────────
  sandhyaType:   SandhyaType | null;
  label:         string;
  minutesLeft:   number;
  windowStart:   string;
  windowEnd:     string;
  nextWindow:    string;

  // ── Panchanga angaalu (5 limbs) ─────────────────
  tithi:         string;      // "శు అష్టమి"
  tithiNext:     string;      // "నవమి"
  tithiEnd:      string;      // "ఉ 03:24 వరకు"
  vara:          string;      // "శనివారం"
  nakshatra:     string;      // "మఖ"
  nakNext:       string;      // "పూర్వ ఫల్గుణి"
  nakEnd:        string;
  yoga:          string;      // "వ్యాఘాత"
  yogaNext:      string;
  karana:        string;      // "గర"
  karana2:       string;      // "వణిజ"

  // ── Masa / paksha / kaalamaanam ─────────────────
  masa:          string;      // "జ్యేష్ఠ మాసము"
  paksha:        string;      // "శుక్ల పక్షం"
  pakshaS:       string;      // "శు"
  samvatsara:    string;      // "పరాభవ"
  ritu:          string;      // "గ్రీష్మ"
  ayana:         string;      // "ఉత్తరాయణం"

  // ── Rashis ──────────────────────────────────────
  sunRashi:      string;      // "వృషభం"
  moonRashi:     string;      // "సింహం"

  // ── Sunrise / sunset ────────────────────────────
  sunrise:       string;      // "05:42"
  sunset:        string;      // "18:44"

  // ── Shubha muhurtas ─────────────────────────────
  varjyam:       string;      // "సా 12:57 - సా 02:45 వరకు"
  amritakalam:   string;      // "సా 01:27 - సా 03:03 వరకు"
  durmuhurtam:   string;      // "ఉ 09:42 - ఉ 10:30 వరకు"

  // ── Ashubha kaalaalu ────────────────────────────
  isRahuKaal:    boolean;
  rahuKaal:      string;      // "ఉ 08:57 - ఉ 10:35"
  yamaGanda:     string;      // "సా 01:51 - సా 03:28"
  guliKaal:      string;      // "ఉ 05:42 - ఉ 07:20"

  // ── Display decisions ────────────────────────────
  specialDay:    SpecialDay;
  displayMode:   DisplayMode;
  calendarMonth: number;
  calendarYear:  number;

  // ── Agent metadata ───────────────────────────────
  status:        "success" | "error" | "loading";
  lastRun:       Date;
  error?:        string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function fmtHHMM(h: number): string {
  const hh = ((Math.floor(h) % 24) + 24) % 24;
  const mm = Math.round((h - Math.floor(h)) * 60) % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function isCurrentlyInSlot(slotStr: string, now: Date): boolean {
  try {
    const nums = slotStr.match(/(\d{2}):(\d{2})/g);
    if (!nums || nums.length < 2) return false;
    const [startH, startM] = nums[0].split(":").map(Number);
    const [endH,   endM  ] = nums[1].split(":").map(Number);
    const nowMins   = now.getHours() * 60 + now.getMinutes();
    const slots     = slotStr.split(" - ");
    const adjustedStart = slots[0].startsWith("సా") && startH < 12
      ? startH * 60 + startM + 720 : startH * 60 + startM;
    const adjustedEnd   = slots[1]?.startsWith("సా") && endH < 12
      ? endH   * 60 + endM   + 720 : endH   * 60 + endM;
    return nowMins >= adjustedStart && nowMins < adjustedEnd;
  } catch { return false; }
}

export function getSandhyaWindow(now: Date, srH: number, ssH: number) {
  const h   = now.getHours();
  const min = now.getMinutes();
  const nowH = h + min / 60;

  const pratahStart  = srH - 0.75;
  const pratahEnd    = srH + 0.25;
  const noon         = (srH + ssH) / 2;
  const madhyamStart = noon - 0.75;
  const madhyamEnd   = noon + 0.75;
  const sayamStart   = ssH - 0.75;
  const sayamEnd     = ssH + 0.25;

  if (nowH >= pratahStart  && nowH < pratahEnd)
    return { type: "Pratah"    as SandhyaType, label: "🌅 ప్రాతః",      start: pratahStart,  end: pratahEnd,   minutesLeft: Math.round((pratahEnd  - nowH) * 60) };
  if (nowH >= madhyamStart && nowH < madhyamEnd)
    return { type: "Madhyanam" as SandhyaType, label: "☀️ మాధ్యాహ్నిక", start: madhyamStart, end: madhyamEnd,  minutesLeft: Math.round((madhyamEnd - nowH) * 60) };
  if (nowH >= sayamStart   && nowH < sayamEnd)
    return { type: "Sayam"     as SandhyaType, label: "🌇 సాయంత్ర",     start: sayamStart,   end: sayamEnd,    minutesLeft: Math.round((sayamEnd   - nowH) * 60) };

  let nextWindow = `ప్రాతః సంధ్య — రేపు ${fmtHHMM(pratahStart)} కి`;
  if (nowH < pratahStart)  nextWindow = `ప్రాతః సంధ్య — ${fmtHHMM(pratahStart)} కి`;
  else if (nowH < madhyamStart) nextWindow = `మాధ్యాహ్నిక సంధ్య — ${fmtHHMM(madhyamStart)} కి`;
  else if (nowH < sayamStart)   nextWindow = `సాయం సంధ్య — ${fmtHHMM(sayamStart)} కి`;

  return { type: null, label: "", start: 0, end: 0, minutesLeft: 0, nextWindow };
}

export function getSpecialDay(tithi: string, isUgadi: boolean): SpecialDay {
  if (isUgadi)                   return "ugadi";
  if (tithi.includes("ఏకాదశి"))  return "ekadasi";
  if (tithi.includes("పౌర్ణమి")) return "pournami";
  if (tithi.includes("అమావాస్య"))return "amavasya";
  return null;
}

export function isUgadiToday(now: Date): boolean {
  const m = now.getMonth();
  const d = now.getDate();
  return (m === 2 && d >= 20) || (m === 3 && d <= 15);
}

// ─── Default empty result ─────────────────────────────────────────────────────

const EMPTY: AgentResult = {
  sandhyaType: null, label: "", minutesLeft: 0,
  windowStart: "", windowEnd: "", nextWindow: "",
  tithi: "", tithiNext: "", tithiEnd: "",
  vara: "", nakshatra: "", nakNext: "", nakEnd: "",
  yoga: "", yogaNext: "", karana: "", karana2: "",
  masa: "", paksha: "", pakshaS: "",
  samvatsara: "", ritu: "", ayana: "",
  sunRashi: "", moonRashi: "",
  sunrise: "", sunset: "",
  varjyam: "", amritakalam: "", durmuhurtam: "",
  isRahuKaal: false, rahuKaal: "", yamaGanda: "", guliKaal: "",
  specialDay: null, displayMode: "waiting" as DisplayMode,
  calendarMonth: new Date().getMonth(),
  calendarYear:  new Date().getFullYear(),
  status: "loading", lastRun: new Date(),
};

// ─── The Agent ────────────────────────────────────────────────────────────────

export function usePanchangaAgent(location: LocationProp): AgentResult {
  const [result, setResult] = useState<AgentResult>(EMPTY);

  const run = useCallback(() => {
    try {
      const now = new Date();
      const p   = calcForDate(now, location?.lat, location?.lng);

      const win     = getSandhyaWindow(now, p.srH, p.ssH);
      const inRahu  = isCurrentlyInSlot(p.rahuKaal, now);
      const special = getSpecialDay(p.tithi, isUgadiToday(now));

      let displayMode: DisplayMode = "waiting";
      if (win.type !== null && win.minutesLeft > 0) displayMode = "sandhya_active";
      else if (win.minutesLeft <= 0)                displayMode = "countdown";

      setResult({
        sandhyaType:  win.type,
        label:        win.label,
        minutesLeft:  win.minutesLeft,
        windowStart:  fmtHHMM(win.start),
        windowEnd:    fmtHHMM(win.end),
        nextWindow:   (win as any).nextWindow ?? "",

        tithi:        `${p.pakshaS} ${p.tithi}`,
        tithiNext:    p.tithiNext,
        tithiEnd:     p.tithiEnd,
        vara:         p.vara,
        nakshatra:    p.nak,
        nakNext:      p.nakNext,
        nakEnd:       p.nakEnd,
        yoga:         p.yoga,
        yogaNext:     p.yogaNext,
        karana:       p.karana,
        karana2:      p.karana2,

        masa:         `${p.masa} మాసము`,
        paksha:       p.paksha,
        pakshaS:      p.pakshaS,
        samvatsara:   `శ్రీ ${p.samvatsara}`,
        ritu:         `${p.ritu} ఋతువు`,
        ayana:        p.ayana,

        sunRashi:     p.sunRashi,
        moonRashi:    p.moonRashi,

        sunrise:      p.sunrise,
        sunset:       p.sunset,

        varjyam:      p.varjyam,
        amritakalam:  p.amritakalam,
        durmuhurtam:  p.durmuhurtam,

        isRahuKaal:   inRahu,
        rahuKaal:     p.rahuKaal,
        yamaGanda:    p.yamaGanda,
        guliKaal:     p.guliKaal,

        specialDay:   special,
        displayMode,
        calendarMonth: now.getMonth(),
        calendarYear:  now.getFullYear(),

        status:  "success",
        lastRun: now,
      });

    } catch (e) {
      setResult(prev => ({ ...prev, status: "error", error: String(e), lastRun: new Date() }));
    }
  }, [location]);

  useEffect(() => {
    run();
    const interval = setInterval(run, 60_000);
    return () => clearInterval(interval);
  }, [run]);

  return result;
}