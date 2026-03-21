"use client";

// src/components/SandhyaDashboard.jsx
// ✅ Zero npm packages | ✅ Zero API keys | ✅ Zero payment
// Panchanga: Pure JavaScript astronomy (Jean Meeus algorithms)
// Matches exact Telugu Panchangam format

import { useState, useEffect, useCallback } from "react";

// ══════════════════════════════════════════════
// CONSTANTS
// ══════════════════════════════════════════════
const STORAGE = { LOG: "vsv_log", LOCATION: "vsv_location" };

const SANDHYAS = [
  { id: "pratah",    label: "ప్రాతః",      icon: "🌄" },
  { id: "madhyahna", label: "మాధ్యాహ్నం", icon: "☀️" },
  { id: "sayam",     label: "సాయం",       icon: "🌅" },
];

const DAYS_TE   = ["ఆది","సోమ","మంగళ","బుధ","గురు","శుక్ర","శని"];
const VARA_TE   = ["ఆదివారం (భాను వాసరే)","సోమవారం (ఇందు వాసరే)","మంగళవారం (భౌమ వాసరే)","బుధవారం (సౌమ్య వాసరే)","గురువారం (గురు వాసరే)","శుక్రవారం (శుక్ర వాసరే)","శనివారం (శని వాసరే)"];

const TITHI_TE = [
  "పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్ఠి","సప్తమి",
  "అష్టమి","నవమి","దశమి","ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","పౌర్ణమి",
  "పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్ఠి","సప్తమి",
  "అష్టమి","నవమి","దశమి","ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","అమావాస్య",
];

const NAKSHATRA_TE = [
  "అశ్వని","భరణి","కృత్తిక","రోహిణి","మృగశిర","ఆర్ద్ర","పునర్వసు","పుష్యమి",
  "ఆశ్లేష","మఖ","పూర్వ ఫల్గుణి","ఉత్తర ఫల్గుణి","హస్త","చిత్త","స్వాతి","విశాఖ",
  "అనూరాధ","జ్యేష్ఠ","మూల","పూర్వాషాఢ","ఉత్తరాషాఢ","శ్రవణ","ధనిష్ఠ","శతభిష",
  "పూర్వాభాద్ర","ఉత్తరాభాద్ర","రేవతి",
];

const NAKSHATRA_NEXT = [
  "భరణి","కృత్తిక","రోహిణి","మృగశిర","ఆర్ద్ర","పునర్వసు","పుష్యమి","ఆశ్లేష",
  "మఖ","పూర్వ ఫల్గుణి","ఉత్తర ఫల్గుణి","హస్త","చిత్త","స్వాతి","విశాఖ","అనూరాధ",
  "జ్యేష్ఠ","మూల","పూర్వాషాఢ","ఉత్తరాషాఢ","శ్రవణ","ధనిష్ఠ","శతభిష","పూర్వాభాద్ర",
  "ఉత్తరాభాద్ర","రేవతి","అశ్వని",
];

const YOGA_TE = [
  "విష్కంభ","ప్రీతి","ఆయుష్మాన్","సౌభాగ్య","శోభన","అతిగండ","సుకర్మ","ధృతి",
  "శూల","గండ","వృద్ధి","ధ్రువ","వ్యాఘాత","హర్షణ","వజ్ర","సిద్ధి","వ్యతీపాత",
  "వరీయాన్","పరిఘ","శివ","సిద్ధ","సాధ్య","శుభ","శుక్ల","బ్రహ్మ","ఇంద్ర","వైధృతి",
];

const YOGA_NEXT = [
  "ప్రీతి","ఆయుష్మాన్","సౌభాగ్య","శోభన","అతిగండ","సుకర్మ","ధృతి","శూల",
  "గండ","వృద్ధి","ధ్రువ","వ్యాఘాత","హర్షణ","వజ్ర","సిద్ధి","వ్యతీపాత","వరీయాన్",
  "పరిఘ","శివ","సిద్ధ","సాధ్య","శుభ","శుక్ల","బ్రహ్మ","ఇంద్ర","వైధృతి","విష్కంభ",
];

const KARANA_TE = ["బవ","బాలవ","కౌలవ","తైతిల","గర","వణిజ","విష్టి","శకుని","చతుష్పాద","నాగ","కింస్తుఘ్న"];

const MASA_TE   = ["చైత్ర","వైశాఖ","జ్యేష్ఠ","ఆషాఢ","శ్రావణ","భాద్రపద","ఆశ్వయుజ","కార్తీక","మార్గశిర","పుష్య","మాఘ","ఫాల్గుణ"];
const RASHI_TE  = ["మేషం","వృషభం","మిధునం","కర్కాటకం","సింహం","కన్య","తుల","వృశ్చికం","ధనుస్సు","మకరం","కుంభం","మీనం"];
const RITU_TE   = ["వసంత","వసంత","గ్రీష్మ","గ్రీష్మ","వర్ష","వర్ష","శరద్","శరద్","హేమంత","హేమంత","శిశిర","శిశిర"];
const AYANA_TE  = ["ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం"];

// Rahu Kaal slot per weekday (Sun=0..Sat=6), 1-indexed out of 8 day-slots
const RAHU_SLOT     = [8, 2, 7, 5, 6, 4, 3];
const YAMA_SLOT     = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SLOT   = [7, 6, 5, 4, 3, 2, 1];

// Samvatsara names (60-year cycle)
const SAMVATSARA = [
  "ప్రభవ","విభవ","శుక్ల","ప్రమోదూత","ప్రజోత్పత్తి","అంగీరస","శ్రీముఖ","భావ","యువ","ధాత",
  "ఈశ్వర","బహుధాన్య","ప్రమాది","విక్రమ","వృష","చిత్రభాను","స్వభాను","తారణ","పార్థివ","వ్యయ",
  "సర్వజిత్","సర్వధారి","విరోధి","వికృతి","ఖర","నందన","విజయ","జయ","మన్మధ","దుర్ముఖి",
  "హేవిళంబి","విళంబి","వికారి","శార్వరి","ప్లవ","శుభకృత్","శోభకృత్","క్రోధి","విశ్వావసు","పరాభవ",
  "ప్లవంగ","కీలక","సౌమ్య","సాధారణ","విరోధకృత్","పరీధావి","ప్రమాదీచ","ఆనంద","రాక్షస","నల",
  "పింగళ","కాళయుక్తి","సిద్ధార్థి","రౌద్రి","దుర్మతి","దుందుభి","రుధిరోద్గారి","రక్తాక్షి","క్రోధన","అక్షయ",
];

// ══════════════════════════════════════════════
// PURE JS ASTRONOMY
// ══════════════════════════════════════════════
function toRad(d) { return d * Math.PI / 180; }
function mod360(x) { return ((x % 360) + 360) % 360; }

function julianDay(date) {
  const Y = date.getUTCFullYear(), M = date.getUTCMonth() + 1;
  const D = date.getUTCDate() + (date.getUTCHours() + date.getUTCMinutes() / 60) / 24;
  const A = Math.floor(Y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + D + B - 1524.5;
}

function sunLongitude(jd) {
  const T  = (jd - 2451545.0) / 36525;
  const L0 = mod360(280.46646 + 36000.76983 * T);
  const M  = mod360(357.52911 + 35999.05029 * T);
  const Mr = toRad(M);
  const C  = (1.914602 - 0.004817 * T) * Math.sin(Mr) + 0.019993 * Math.sin(2 * Mr) + 0.000289 * Math.sin(3 * Mr);
  return mod360(L0 + C);
}

function moonLongitude(jd) {
  const T  = (jd - 2451545.0) / 36525;
  const L  = mod360(218.3165 + 481267.8813 * T);
  const M  = mod360(134.9634 + 477198.8676 * T);
  const Mr = toRad(M);
  const D  = mod360(297.8502 + 445267.1115 * T);
  const Dr = toRad(D);
  const F  = mod360(93.2721 + 483202.0175 * T);
  const Fr = toRad(F);
  const SM = mod360(357.5291 + 35999.0503 * T);
  return mod360(L
    + 6.2888 * Math.sin(Mr)
    + 1.2740 * Math.sin(2 * Dr - Mr)
    + 0.6583 * Math.sin(2 * Dr)
    + 0.2136 * Math.sin(2 * Mr)
    - 0.1851 * Math.sin(toRad(SM))
    - 0.1143 * Math.sin(2 * Fr)
    + 0.0588 * Math.sin(2 * Dr - 2 * Mr)
    + 0.0533 * Math.sin(2 * Dr + Mr));
}

// Format minutes-of-day → "HH:MM AM/PM"
function minsToTime(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = Math.floor(mins % 60);
  const ampm = h >= 12 ? "సా" : "ఉ";
  const hh = h % 12 || 12;
  return `${ampm} ${String(hh).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
}

// Approx end time of tithi (hours from now, simplified)
function tithiEndTime(diff, jd) {
  // Each tithi ≈ 23.6 hours; fraction remaining = (12 - diff%12)/12
  const fracRemaining = (12 - (diff % 12)) / 12;
  const hoursRemaining = fracRemaining * 23.6;
  const endDate = new Date(Date.now() + hoursRemaining * 3600000);
  const h = endDate.getHours(), m = endDate.getMinutes();
  const ampm = h >= 12 ? "సా" : "ఉ";
  const hh = h % 12 || 12;
  return `${ampm} ${String(hh).padStart(2,"0")}:${String(m).padStart(2,"0")} వరకు`;
}

function nakEndTime(moonL) {
  const fracInNak = (moonL % (360/27)) / (360/27);
  const fracRemaining = 1 - fracInNak;
  const hoursRemaining = fracRemaining * 24 * 0.93; // nak ≈ 0.93 days
  const endDate = new Date(Date.now() + hoursRemaining * 3600000);
  const h = endDate.getHours(), m = endDate.getMinutes();
  const ampm = h >= 12 ? "సా" : h >= 0 ? "ఉ" : "రా";
  const hh = h % 12 || 12;
  return `${ampm} ${String(hh).padStart(2,"0")}:${String(m).padStart(2,"0")} వరకు`;
}

function calcPanchangaJS(date, sunriseDate, sunsetDate) {
  const jd    = julianDay(date);
  const sunL  = sunLongitude(jd);
  const moonL = moonLongitude(jd);
  const diff  = mod360(moonL - sunL);

  // Tithi
  const tithiIndex = Math.floor(diff / 12);
  const tithiTE    = TITHI_TE[tithiIndex] ?? "పాడ్యమి";
  const tithiNext  = TITHI_TE[(tithiIndex + 1) % 30] ?? "";
  const paksha     = tithiIndex < 15 ? "శుక్ల పక్షం" : "కృష్ణ పక్షం";
  const tithiEnd   = tithiEndTime(diff, jd);

  // Nakshatra
  const nakIndex   = Math.floor(mod360(moonL) / (360 / 27));
  const nakTE      = NAKSHATRA_TE[nakIndex % 27];
  const nakNext    = NAKSHATRA_NEXT[nakIndex % 27];
  const nakEnd     = nakEndTime(moonL);

  // Yoga
  const yogaIndex  = Math.floor(mod360(sunL + moonL) / (360 / 27));
  const yogaTE     = YOGA_TE[yogaIndex % 27];
  const yogaNext   = YOGA_NEXT[yogaIndex % 27];

  // Karana
  const karanaIndex = Math.floor(diff / 6) % 11;
  const karanaTE    = KARANA_TE[karanaIndex];
  const karana2TE   = KARANA_TE[(karanaIndex + 1) % 11];

  // Vara
  const varaIndex  = date.getDay();
  const varaTE     = VARA_TE[varaIndex];

  // Masa
  const masaIndex  = Math.floor(mod360(sunL + 30) / 30) % 12;
  const masaTE     = MASA_TE[masaIndex];

  // Rashi
  const sunRashi   = RASHI_TE[Math.floor(sunL / 30) % 12];
  const moonRashi  = RASHI_TE[Math.floor(moonL / 30) % 12];

  // Ritu & Ayana
  const rituTE     = RITU_TE[masaIndex];
  const ayanaTE    = AYANA_TE[masaIndex];

  // Samvatsara (Telugu year starts Chaitra; 2026 = Parabha)
  const year       = date.getFullYear();
  const samvIdx    = (year - 1987) % 60; // calibrated
  const samvatsara = SAMVATSARA[((samvIdx % 60) + 60) % 60];

  // Rahu / Yama / Gulika — based on actual sunrise/sunset
  const srMs = sunriseDate ? sunriseDate.getTime() : new Date(date).setHours(6,0,0,0);
  const ssMs = sunsetDate  ? sunsetDate.getTime()  : new Date(date).setHours(18,0,0,0);
  const slotMs = (ssMs - srMs) / 8;

  const slotTime = (slot1based) => {
    const start = new Date(srMs + (slot1based - 1) * slotMs);
    const end   = new Date(srMs + slot1based * slotMs);
    const fmt = t => {
      const h = t.getHours(), m = t.getMinutes();
      const ampm = h >= 12 ? "సా" : "ఉ";
      return `${ampm} ${String(h%12||12).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
    };
    return `${fmt(start)} - ${fmt(end)}`;
  };

  return {
    samvatsara, ayanaTE, rituTE, masaTE, paksha,
    tithiTE, tithiNext, tithiEnd,
    nakTE, nakNext, nakEnd,
    yogaTE, yogaNext,
    karanaTE, karana2TE, tithiEnd,
    varaTE, sunRashi, moonRashi,
    rahuKaal:  slotTime(RAHU_SLOT[varaIndex]),
    yamaGanda: slotTime(YAMA_SLOT[varaIndex]),
    guliKaal:  slotTime(GULIKA_SLOT[varaIndex]),
  };
}

// ══════════════════════════════════════════════
// STORAGE HELPERS
// ══════════════════════════════════════════════
const ls = {
  get: (k, fb = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const toKey = d => d.toISOString().slice(0, 10);
const today = () => new Date();

function getStreak(log) {
  let streak = 0, d = new Date();
  while (log[toKey(d)]) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}

function getLast84Days() {
  const days = [], d = new Date();
  for (let i = 83; i >= 0; i--) { const dd = new Date(d); dd.setDate(d.getDate() - i); days.push(dd); }
  return days;
}

// ══════════════════════════════════════════════
// SUNRISE API
// ══════════════════════════════════════════════
async function fetchSunTimes(lat, lng) {
  const res  = await fetch(`https://api.sunrisesunset.io/json?lat=${lat}&lng=${lng}&formatted=0`);
  const data = await res.json();
  if (data.status !== "OK") throw new Error("API error");
  return { sunrise: data.results.sunrise, sunset: data.results.sunset, solar_noon: data.results.solar_noon, day_length: data.results.day_length };
}

function formatTime12(isoTime) {
  if (!isoTime) return "--:--";
  return new Date(isoTime).toLocaleTimeString("te-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

// ══════════════════════════════════════════════
// NOTIFICATION HELPERS
// ══════════════════════════════════════════════
async function requestNotifPermission() {
  if (!("Notification" in window)) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  return await Notification.requestPermission();
}
function sendNotif(title, body) {
  if (Notification.permission !== "granted") return;
  new Notification(title, { body, icon: "/icons/LogoStand.png", badge: "/icons/LogoStand.png" });
}
function scheduleNotif(label, timeStr, minutesBefore) {
  if (!timeStr || Notification.permission !== "granted") return;
  const d = new Date(timeStr);
  d.setMinutes(d.getMinutes() - minutesBefore);
  const delay = d - new Date();
  if (delay <= 0) return;
  setTimeout(() => sendNotif(`🙏 ${label} సంధ్యావందనం`, `${minutesBefore} నిమిషాల్లో సమయం!`), delay);
}

// ══════════════════════════════════════════════
// PANCHANGA CARD — exact format
// ══════════════════════════════════════════════
function PanchangaCard({ p, date }) {
  if (!p) return (
    <div className="rounded-3xl bg-white border border-amber-100 shadow-lg p-5 text-center">
      <h2 className="font-bold text-gray-800 text-base mb-2">🗓️ ఈరోజు పంచాంగం</h2>
      <p className="text-gray-400 text-sm">📍 స్థానం తెలిపితే పంచాంగం చూపిస్తాం</p>
    </div>
  );

  const dateStr = date.toLocaleDateString("te-IN", { day: "2-digit", month: "2-digit", year: "numeric" });

  const rows = [
    { label: "వారం",         value: p.varaTE },
    { label: "సంవత్సరం",    value: `శ్రీ ${p.samvatsara} నామ సంవత్సరం` },
    { label: "అయనం / ఋతువు", value: `${p.ayanaTE}, ${p.rituTE} ఋతువు` },
    { label: "మాసం / పక్షం", value: `${p.masaTE} మాసము, ${p.paksha}` },
    { label: "తిధి",         value: `${p.tithiTE} ${p.tithiEnd}`, next: `తదుపరి ${p.tithiNext}` },
    { label: "నక్షత్రం",     value: `${p.nakTE} ${p.nakEnd}`,     next: `తదుపరి ${p.nakNext}` },
    { label: "యోగం",         value: p.yogaTE,                     next: `తదుపరి ${p.yogaNext}` },
    { label: "కరణం",         value: `${p.karanaTE} → ${p.karana2TE}` },
    { label: "సూర్యరాశి",    value: p.sunRashi },
    { label: "చంద్రరాశి",    value: p.moonRashi },
  ];

  const muhurtas = [
    { icon: "⚠️", label: "రాహుకాలము",  value: p.rahuKaal,  color: "bg-red-50 border-red-100 text-red-700" },
    { icon: "⚡", label: "యమగండము",    value: p.yamaGanda, color: "bg-orange-50 border-orange-100 text-orange-700" },
    { icon: "🌀", label: "గుళికకాలము", value: p.guliKaal,  color: "bg-yellow-50 border-yellow-100 text-yellow-700" },
  ];

  return (
    <div className="rounded-3xl bg-white border border-amber-100 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-3"
        style={{ background: "linear-gradient(135deg,#7c2d12 0%,#c2410c 60%,#d97706 100%)" }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-amber-100 text-xs font-medium">🙏 శ్రీ గురుభ్యో నమః</p>
            <h2 className="text-white font-black text-lg mt-0.5">ఈరోజు పంచాంగం</h2>
          </div>
          <div className="text-right">
            <div className="text-amber-200 text-xs">{dateStr}</div>
            <div className="text-white text-xs font-semibold mt-0.5">శుభమస్తు 🌅</div>
          </div>
        </div>
      </div>

      {/* Main rows */}
      <div className="px-5 py-3 space-y-2">
        {rows.map((r, i) => (
          <div key={i} className={`flex items-start justify-between py-1.5 ${i < rows.length - 1 ? "border-b border-gray-50" : ""}`}>
            <span className="text-xs text-gray-400 w-28 shrink-0 font-medium pt-0.5">{r.label}</span>
            <div className="text-right flex-1">
              <span className="text-sm font-semibold text-gray-800">{r.value}</span>
              {r.next && <div className="text-xs text-amber-600 mt-0.5">{r.next}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* Muhurta boxes */}
      <div className="px-5 pb-5 space-y-2">
        <p className="text-xs text-gray-400 font-semibold mb-2">⏰ కాల నిషేధాలు — సంధ్య చేయకండి</p>
        {muhurtas.map(m => (
          <div key={m.label} className={`rounded-2xl border px-4 py-2.5 flex items-center justify-between ${m.color}`}>
            <div className="flex items-center gap-2">
              <span>{m.icon}</span>
              <span className="text-xs font-bold">{m.label}</span>
            </div>
            <span className="text-xs font-bold">{m.value}</span>
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-gray-300 pb-3">
        * Astronomical calculation — DrikPanchang తో verify చేయండి
      </p>
    </div>
  );
}

// ── Sun Card ────────────────────────────────────
function SunCard({ sunTimes, location, onLocate, loading }) {
  return (
    <div className="rounded-3xl overflow-hidden shadow-xl"
      style={{ background: "linear-gradient(135deg,#1a0533 0%,#3d1c6e 40%,#c2410c 100%)" }}>
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-white font-bold text-lg">సంధ్యా సమయాలు</h2>
            {location && <p className="text-purple-200 text-xs mt-0.5">📍 {location.city || `${location.lat.toFixed(2)}°, ${location.lng.toFixed(2)}°`}</p>}
          </div>
          <button onClick={onLocate} disabled={loading}
            className="rounded-2xl bg-white/20 hover:bg-white/30 px-4 py-2 text-white text-xs font-semibold transition">
            {loading ? "⏳" : "📍 నా స్థానం"}
          </button>
        </div>
        {sunTimes ? (
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: "🌄", label: "ప్రాతః",      time: formatTime12(sunTimes.sunrise),    sub: "సూర్యోదయం" },
              { icon: "☀️", label: "మాధ్యాహ్నం", time: formatTime12(sunTimes.solar_noon), sub: "మధ్యాహ్నం" },
              { icon: "🌅", label: "సాయం",       time: formatTime12(sunTimes.sunset),     sub: "సూర్యాస్తమయం" },
            ].map(s => (
              <div key={s.label} className="rounded-2xl bg-white/10 backdrop-blur p-3 text-center">
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className="text-white font-bold text-sm">{s.time}</div>
                <div className="text-purple-200 text-xs">{s.sub}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-purple-200 text-sm">📍 స్థానం తెలిపితే సమయాలు చూపిస్తాం</div>
        )}
      </div>
      {sunTimes?.day_length && (
        <div className="px-6 pb-5">
          <div className="flex justify-between text-purple-200 text-xs mb-1">
            <span>పగలు నిడివి</span><span>{sunTimes.day_length}</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/20">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400" style={{ width: "60%" }} />
          </div>
        </div>
      )}
    </div>
  );
}

// ── Streak Card ─────────────────────────────────
function StreakCard({ streak, todayDone, sandhyasDone, onMark }) {
  const milestones = [7, 21, 30, 51, 108];
  const next = milestones.find(m => m > streak) || 108;
  const pct  = Math.min((streak / next) * 100, 100);
  return (
    <div className="rounded-3xl bg-white border border-orange-100 shadow-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-bold text-gray-800 text-base">సాధన Streak</h2>
          <p className="text-gray-400 text-xs">వరుసగా చేసిన రోజులు</p>
        </div>
        <div className="text-right">
          <div className="text-4xl font-black text-orange-500">{streak}</div>
          <div className="text-xs text-gray-400">రోజులు 🔥</div>
        </div>
      </div>
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>లక్ష్యం: {next} రోజులు</span><span>{streak}/{next}</span>
        </div>
        <div className="h-2 rounded-full bg-orange-100">
          <div className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-400 transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {SANDHYAS.map(s => (
          <button key={s.id} onClick={() => onMark(s.id)}
            className={`rounded-2xl py-3 text-center transition-all ${sandhyasDone[s.id] ? "bg-green-500 text-white shadow-md" : "bg-gray-50 text-gray-400 hover:bg-orange-50"}`}>
            <div className="text-xl">{s.icon}</div>
            <div className="text-xs font-semibold mt-0.5">{s.label}</div>
            {sandhyasDone[s.id] && <div className="text-xs">✓</div>}
          </button>
        ))}
      </div>
      {todayDone && (
        <div className="rounded-2xl bg-green-50 border border-green-200 p-3 text-center">
          <span className="text-green-700 text-sm font-semibold">🙏 ఈరోజు సంధ్యావందనం పూర్తయింది!</span>
        </div>
      )}
    </div>
  );
}

// ── Heatmap Card ────────────────────────────────
function HeatmapCard({ log }) {
  const days = getLast84Days();
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const getColor = d => {
    const entry = log[toKey(d)];
    if (!entry) return "#f3f4f6";
    const count = Object.values(entry).filter(Boolean).length;
    return count >= 3 ? "#16a34a" : count === 2 ? "#4ade80" : count === 1 ? "#bbf7d0" : "#f3f4f6";
  };
  const t = toKey(today());
  return (
    <div className="rounded-3xl bg-white border border-gray-100 shadow-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-bold text-gray-800 text-base">సాధన Calendar</h2>
          <p className="text-gray-400 text-xs">గత 12 వారాలు</p>
        </div>
        <div className="flex gap-1 items-center text-xs text-gray-400">
          <span>తక్కువ</span>
          {["#f3f4f6","#bbf7d0","#4ade80","#16a34a"].map(c => <div key={c} className="w-3 h-3 rounded-sm" style={{ background: c }} />)}
          <span>ఎక్కువ</span>
        </div>
      </div>
      <div className="flex gap-1">
        <div className="grid grid-rows-7 gap-1 mr-1">
          {DAYS_TE.map(d => <div key={d} className="text-xs text-gray-300 w-4 text-right h-3 leading-3">{d[0]}</div>)}
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((d, di) => (
                <div key={di} title={toKey(d)} className="w-3 h-3 rounded-sm hover:scale-125 transition-transform cursor-default"
                  style={{ background: getColor(d), outline: toKey(d) === t ? "2px solid #f97316" : "none", outlineOffset: "1px" }} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-4 mt-3 text-xs text-gray-400">
        <span>🟩 మూడూ</span><span>🟨 రెండు</span><span>⬜ ఒకటి/లేదు</span>
      </div>
    </div>
  );
}

// ── Notif Card ──────────────────────────────────
function NotifCard({ sunTimes, permission, onRequestPermission }) {
  const [remind,    setRemind]    = useState({ pratah: 15, madhyahna: 15, sayam: 15 });
  const [scheduled, setScheduled] = useState(false);
  const handleSchedule = () => {
    if (!sunTimes) return;
    scheduleNotif("ప్రాతః",     sunTimes.sunrise,    remind.pratah);
    scheduleNotif("మాధ్యాహ్నం", sunTimes.solar_noon, remind.madhyahna);
    scheduleNotif("సాయం",       sunTimes.sunset,     remind.sayam);
    setScheduled(true);
    setTimeout(() => setScheduled(false), 3000);
  };
  return (
    <div className="rounded-3xl bg-white border border-violet-100 shadow-lg p-5">
      <h2 className="font-bold text-gray-800 text-base mb-1">🔔 నోటిఫికేషన్లు</h2>
      <p className="text-gray-400 text-xs mb-4">సంధ్యాకు ముందే హెచ్చరిక పొందండి</p>
      {permission !== "granted" ? (
        <button onClick={onRequestPermission}
          className="w-full rounded-2xl py-3 bg-violet-600 text-white font-semibold text-sm hover:bg-violet-700 transition">
          🔔 అనుమతి ఇవ్వండి
        </button>
      ) : (
        <div className="space-y-3">
          {[
            { id: "pratah",    label: "🌄 ప్రాతః",      time: formatTime12(sunTimes?.sunrise) },
            { id: "madhyahna", label: "☀️ మాధ్యాహ్నం", time: formatTime12(sunTimes?.solar_noon) },
            { id: "sayam",     label: "🌅 సాయం",       time: formatTime12(sunTimes?.sunset) },
          ].map(s => (
            <div key={s.id} className="flex items-center justify-between bg-gray-50 rounded-2xl px-4 py-2.5">
              <div>
                <span className="text-sm font-semibold text-gray-700">{s.label}</span>
                <span className="ml-2 text-xs text-gray-400">{s.time}</span>
              </div>
              <select value={remind[s.id]} onChange={e => setRemind(p => ({ ...p, [s.id]: Number(e.target.value) }))}
                className="text-xs rounded-xl border border-gray-200 px-2 py-1 text-gray-600 focus:outline-none">
                {[5,10,15,30].map(v => <option key={v} value={v}>{v} నిమి ముందు</option>)}
              </select>
            </div>
          ))}
          <button onClick={handleSchedule} disabled={!sunTimes}
            className="w-full rounded-2xl py-3 font-semibold text-sm text-white hover:opacity-90 disabled:opacity-40 transition"
            style={{ background: "linear-gradient(135deg,#7c3aed,#c2410c)" }}>
            {scheduled ? "✅ సెట్ చేశాం!" : "🙏 రిమైండర్లు సెట్ చేయండి"}
          </button>
          <button onClick={() => sendNotif("🙏 Test", "సంధ్యావందనం Test నోటిఫికేషన్")}
            className="w-full rounded-2xl py-2 text-xs text-violet-600 border border-violet-200 hover:bg-violet-50 transition">
            Test Notification పంపు
          </button>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════
// MAIN DASHBOARD
// ══════════════════════════════════════════════
export default function SandhyaDashboard() {
  const [sunTimes,   setSunTimes]   = useState(null);
  const [location,   setLocation]   = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [log,        setLog]        = useState({});
  const [permission, setPermission] = useState("default");
  const [panchanga,  setPanchanga]  = useState(null);

  useEffect(() => {
    setLocation(ls.get(STORAGE.LOCATION));
    setLog(ls.get(STORAGE.LOG, {}));
    if ("Notification" in window) setPermission(Notification.permission);
  }, []);

  useEffect(() => {
    if (!location) return;
    fetchSunTimes(location.lat, location.lng).then(st => {
      setSunTimes(st);
      // Panchanga with actual sunrise/sunset
      const srDate = st?.sunrise ? new Date(st.sunrise) : null;
      const ssDate = st?.sunset  ? new Date(st.sunset)  : null;
      setPanchanga(calcPanchangaJS(new Date(), srDate, ssDate));
    }).catch(() => {
      setPanchanga(calcPanchangaJS(new Date(), null, null));
    });
  }, [location]);

  const todayKey     = toKey(today());
  const todayLog     = log[todayKey] || {};
  const sandhyasDone = { pratah: !!todayLog.pratah, madhyahna: !!todayLog.madhyahna, sayam: !!todayLog.sayam };
  const todayDone    = Object.values(sandhyasDone).every(Boolean);
  const streak       = getStreak(log);
  const totalDays    = Object.keys(log).length;
  const completeDays = Object.values(log).filter(e => e.pratah && e.madhyahna && e.sayam).length;

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async pos => {
      const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json`);
        const d = await r.json();
        loc.city = d.address?.city || d.address?.town || d.address?.village || "";
      } catch {}
      setLocation(loc);
      ls.set(STORAGE.LOCATION, loc);
      setLoading(false);
    }, () => setLoading(false));
  }, []);

  const handleMark = useCallback(id => {
    setLog(prev => {
      const updated = { ...prev, [todayKey]: { ...(prev[todayKey] || {}), [id]: !prev[todayKey]?.[id] } };
      ls.set(STORAGE.LOG, updated);
      return updated;
    });
  }, [todayKey]);

  return (
    <div className="min-h-screen py-6 px-4"
      style={{ background: "linear-gradient(160deg,#fdf4ff 0%,#fff7ed 50%,#f0fdf4 100%)" }}>
      <div className="max-w-md mx-auto space-y-4">

        <div className="text-center py-2">
          <div className="text-4xl mb-2">🕉️</div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">వాజసనేయీ సంధ్యావందనం</h1>
          <p className="text-gray-400 text-sm mt-1">సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Streak",  value: streak,      unit: "🔥", color: "text-orange-500" },
            { label: "మొత్తం", value: totalDays,    unit: "📅", color: "text-blue-500"   },
            { label: "పూర్తి", value: completeDays, unit: "✅", color: "text-green-500"  },
          ].map(s => (
            <div key={s.label} className="rounded-2xl bg-white shadow-sm border border-gray-100 p-3 text-center">
              <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-400 mt-0.5">{s.unit} {s.label}</div>
            </div>
          ))}
        </div>

        {/* 🗓️ Panchanga */}
        <PanchangaCard p={panchanga} date={new Date()} />

        {/* 🌅 Sun Times */}
        <SunCard sunTimes={sunTimes} location={location} onLocate={handleLocate} loading={loading} />

        {/* 🔥 Streak */}
        <StreakCard streak={streak} todayDone={todayDone} sandhyasDone={sandhyasDone} onMark={handleMark} />

        {/* 📅 Heatmap */}
        <HeatmapCard log={log} />

        {/* 🔔 Notifications */}
        <NotifCard sunTimes={sunTimes} permission={permission}
          onRequestPermission={async () => setPermission(await requestNotifPermission())} />

    
      </div>
    </div>
  );
}