"use client";

// src/components/PanchangaCard.tsx
// ✅ Standalone component — import anywhere
// ✅ Zero npm packages | Zero API keys | Zero payment
// ✅ Pure JS astronomy (Jean Meeus algorithms)

import { useState, useEffect } from "react";

// ══════════════════════════════════════════
// TELUGU DATA TABLES
// ══════════════════════════════════════════
const VARA_TE = [
  "ఆదివారం (భాను వాసరే)", "సోమవారం (ఇందు వాసరే)", "మంగళవారం (భౌమ వాసరే)",
  "బుధవారం (సౌమ్య వాసరే)", "గురువారం (గురు వాసరే)", "శుక్రవారం (శుక్ర వాసరే)", "శనివారం (శని వాసరే)",
];
const TITHI_TE = [
  "పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్ఠి","సప్తమి","అష్టమి","నవమి","దశమి",
  "ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","పౌర్ణమి",
  "పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్ఠి","సప్తమి","అష్టమి","నవమి","దశమి",
  "ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","అమావాస్య",
];
const NAK_TE = [
  "అశ్వని","భరణి","కృత్తిక","రోహిణి","మృగశిర","ఆర్ద్ర","పునర్వసు","పుష్యమి","ఆశ్లేష","మఖ",
  "పూర్వ ఫల్గుణి","ఉత్తర ఫల్గుణి","హస్త","చిత్త","స్వాతి","విశాఖ","అనూరాధ","జ్యేష్ఠ",
  "మూల","పూర్వాషాఢ","ఉత్తరాషాఢ","శ్రవణ","ధనిష్ఠ","శతభిష","పూర్వాభాద్ర","ఉత్తరాభాద్ర","రేవతి",
];
const YOGA_TE = [
  "విష్కంభ","ప్రీతి","ఆయుష్మాన్","సౌభాగ్య","శోభన","అతిగండ","సుకర్మ","ధృతి","శూల","గండ",
  "వృద్ధి","ధ్రువ","వ్యాఘాత","హర్షణ","వజ్ర","సిద్ధి","వ్యతీపాత","వరీయాన్","పరిఘ","శివ",
  "సిద్ధ","సాధ్య","శుభ","శుక్ల","బ్రహ్మ","ఇంద్ర","వైధృతి",
];
const KARANA_TE = ["బవ","బాలవ","కౌలవ","తైతిల","గర","వణిజ","విష్టి","శకుని","చతుష్పాద","నాగ","కింస్తుఘ్న"];
const MASA_TE   = ["చైత్ర","వైశాఖ","జ్యేష్ఠ","ఆషాఢ","శ్రావణ","భాద్రపద","ఆశ్వయుజ","కార్తీక","మార్గశిర","పుష్య","మాఘ","ఫాల్గుణ"];
const RASHI_TE  = ["మేషం","వృషభం","మిధునం","కర్కాటకం","సింహం","కన్య","తుల","వృశ్చికం","ధనుస్సు","మకరం","కుంభం","మీనం"];
const RITU_TE   = ["వసంత","వసంత","గ్రీష్మ","గ్రీష్మ","వర్ష","వర్ష","శరద్","శరద్","హేమంత","హేమంత","శిశిర","శిశిర"];
const AYANA_TE  = ["ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం"];
const SAMVATSARA = [
  "ప్రభవ","విభవ","శుక్ల","ప్రమోదూత","ప్రజోత్పత్తి","అంగీరస","శ్రీముఖ","భావ","యువ","ధాత",
  "ఈశ్వర","బహుధాన్య","ప్రమాది","విక్రమ","వృష","చిత్రభాను","స్వభాను","తారణ","పార్థివ","వ్యయ",
  "సర్వజిత్","సర్వధారి","విరోధి","వికృతి","ఖర","నందన","విజయ","జయ","మన్మధ","దుర్ముఖి",
  "హేవిళంబి","విళంబి","వికారి","శార్వరి","ప్లవ","శుభకృత్","శోభకృత్","క్రోధి","విశ్వావసు","పరాభవ",
  "ప్లవంగ","కీలక","సౌమ్య","సాధారణ","విరోధకృత్","పరీధావి","ప్రమాదీచ","ఆనంద","రాక్షస","నల",
  "పింగళ","కాళయుక్తి","సిద్ధార్థి","రౌద్రి","దుర్మతి","దుందుభి","రుధిరోద్గారి","రక్తాక్షి","క్రోధన","అక్షయ",
];
const RAHU_SLOT   = [8,2,7,5,6,4,3];
const YAMA_SLOT   = [5,4,3,2,1,7,6];
const GULIKA_SLOT = [7,6,5,4,3,2,1];

// ══════════════════════════════════════════
// ASTRONOMY MATH
// ══════════════════════════════════════════
const toRad = (d: number) => d * Math.PI / 180;
const mod360 = (x: number) => ((x % 360) + 360) % 360;

function julianDay(date: Date) {
  const Y = date.getUTCFullYear(), M = date.getUTCMonth() + 1;
  const D = date.getUTCDate() + (date.getUTCHours() + date.getUTCMinutes() / 60) / 24;
  const A = Math.floor(Y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + D + B - 1524.5;
}
function sunLon(jd: number) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = mod360(280.46646 + 36000.76983 * T);
  const M = mod360(357.52911 + 35999.05029 * T), Mr = toRad(M);
  return mod360(L0 + (1.914602 - 0.004817*T)*Math.sin(Mr) + 0.019993*Math.sin(2*Mr) + 0.000289*Math.sin(3*Mr));
}
function moonLon(jd: number) {
  const T = (jd - 2451545.0) / 36525;
  const L = mod360(218.3165 + 481267.8813*T), M = mod360(134.9634 + 477198.8676*T), Mr = toRad(M);
  const D = mod360(297.8502 + 445267.1115*T), Dr = toRad(D);
  const F = mod360(93.2721 + 483202.0175*T);
  const SM = mod360(357.5291 + 35999.0503*T);
  return mod360(L + 6.2888*Math.sin(Mr) + 1.2740*Math.sin(2*Dr-Mr) + 0.6583*Math.sin(2*Dr)
    + 0.2136*Math.sin(2*Mr) - 0.1851*Math.sin(toRad(SM)) - 0.1143*Math.sin(2*toRad(F))
    + 0.0588*Math.sin(2*Dr-2*Mr) + 0.0533*Math.sin(2*Dr+Mr));
}

function endTime(hoursFromNow: number) {
  const d = new Date(Date.now() + hoursFromNow * 3600000);
  const h = d.getHours(), m = d.getMinutes();
  const suffix = h >= 18 ? "రా" : h >= 12 ? "సా" : "ఉ";
  return `${suffix} ${String(h%12||12).padStart(2,"0")}:${String(m).padStart(2,"0")} వరకు`;
}

function slotTimeStr(srMs: number, slotMs: number, slot: number) {
  const fmt = (t: Date) => {
    const h = t.getHours(), m = t.getMinutes();
    return `${h>=12?"సా":"ఉ"} ${String(h%12||12).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
  };
  const s = new Date(srMs + (slot-1)*slotMs), e = new Date(srMs + slot*slotMs);
  return `${fmt(s)} - ${fmt(e)}`;
}

export function calcPanchanga(srDate?: Date | null, ssDate?: Date | null) {
  const now = new Date();
  const jd = julianDay(now);
  const sL = sunLon(jd), mL = moonLon(jd);
  const diff = mod360(mL - sL);
  const tIdx = Math.floor(diff / 12);
  const nIdx = Math.floor(mod360(mL) / (360/27));
  const yIdx = Math.floor(mod360(sL + mL) / (360/27));
  const kIdx = Math.floor(diff / 6) % 11;
  const mIdx = Math.floor(mod360(sL + 30) / 30) % 12;
  const vIdx = now.getDay();
  const samvIdx = ((now.getFullYear() - 1987) % 60 + 60) % 60;

  const srMs = srDate ? srDate.getTime() : new Date(now).setHours(6,0,0,0);
  const ssMs = ssDate ? ssDate.getTime() : new Date(now).setHours(18,0,0,0);
  const slotMs = (ssMs - srMs) / 8;

  return {
    vara:       VARA_TE[vIdx],
    samvatsara: `శ్రీ ${SAMVATSARA[samvIdx]} నామ సంవత్సరం`,
    ayana:      AYANA_TE[mIdx],
    ritu:       RITU_TE[mIdx],
    masa:       MASA_TE[mIdx],
    paksha:     tIdx < 15 ? "శుక్ల పక్షం" : "కృష్ణ పక్షం",
    tithi:      TITHI_TE[tIdx],
    tithiNext:  TITHI_TE[(tIdx+1)%30],
    tithiEnd:   endTime((12-(diff%12))/12*23.6),
    nak:        NAK_TE[nIdx%27],
    nakNext:    NAK_TE[(nIdx+1)%27],
    nakEnd:     endTime((1-(mL%(360/27))/(360/27))*0.93*24),
    yoga:       YOGA_TE[yIdx%27],
    yogaNext:   YOGA_TE[(yIdx+1)%27],
    karana:     KARANA_TE[kIdx],
    karana2:    KARANA_TE[(kIdx+1)%11],
    sunRashi:   RASHI_TE[Math.floor(sL/30)%12],
    moonRashi:  RASHI_TE[Math.floor(mL/30)%12],
    rahuKaal:   slotTimeStr(srMs, slotMs, RAHU_SLOT[vIdx]),
    yamaGanda:  slotTimeStr(srMs, slotMs, YAMA_SLOT[vIdx]),
    guliKaal:   slotTimeStr(srMs, slotMs, GULIKA_SLOT[vIdx]),
  };
}

// ══════════════════════════════════════════
// PROPS
// ══════════════════════════════════════════
interface PanchangaCardProps {
  /** Pass sunrise Date object from sunrisesunset.io for accurate Rahu Kaal */
  sunriseDate?: Date | null;
  /** Pass sunset Date object for accurate Rahu Kaal */
  sunsetDate?: Date | null;
  /** compact = mini card for navbar dropdown; full = full card for dashboard */
  variant?: "full" | "compact";
  /** show location prompt when no location */
  onRequestLocation?: () => void;
  hasLocation?: boolean;
}

// ══════════════════════════════════════════
// COMPACT VARIANT — for Navbar dropdown
// ══════════════════════════════════════════
function PanchangaCompact({ p }: { p: ReturnType<typeof calcPanchanga> }) {
  return (
    <div className="w-72 p-4 space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs text-amber-500 font-semibold">🙏 శ్రీ గురుభ్యో నమః</p>
          <p className="text-sm font-black text-gray-800">
            {new Date().toLocaleDateString("te-IN", { day:"numeric", month:"short", year:"numeric" })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">{p.samvatsara}</p>
          <p className="text-xs text-amber-600 font-semibold">{p.masa} మాసం</p>
        </div>
      </div>

      {/* Key info grid */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: "తిధి",      value: `${p.paksha === "శుక్ల పక్షం" ? "శు" : "కృ"} ${p.tithi}` },
          { label: "నక్షత్రం",  value: p.nak },
          { label: "యోగం",     value: p.yoga },
          { label: "వారం",     value: p.vara.split(" ")[0] },
        ].map(r => (
          <div key={r.label} className="bg-amber-50 rounded-xl p-2">
            <div className="text-xs text-gray-400">{r.label}</div>
            <div className="text-xs font-bold text-gray-800 truncate">{r.value}</div>
          </div>
        ))}
      </div>

    
    
    </div>
  );
}

// ══════════════════════════════════════════
// FULL VARIANT — for Dashboard
// ══════════════════════════════════════════
function PanchangaFull({
  p, onRequestLocation, hasLocation
}: {
  p: ReturnType<typeof calcPanchanga> | null;
  onRequestLocation?: () => void;
  hasLocation?: boolean;
}) {
  if (!hasLocation || !p) {
    return (
      <div className="rounded-3xl bg-white border border-amber-100 shadow-lg p-6 text-center">
        <div className="text-4xl mb-3">🗓️</div>
        <h2 className="font-bold text-gray-800 text-base mb-1">ఈరోజు పంచాంగం</h2>
        <p className="text-gray-400 text-sm mb-4">📍 స్థానం తెలిపితే పంచాంగం చూపిస్తాం</p>
        {onRequestLocation && (
          <button onClick={onRequestLocation}
            className="rounded-2xl bg-amber-500 text-white text-sm font-semibold px-6 py-2.5 hover:bg-amber-600 transition">
            📍 స్థానం తెలపండి
          </button>
        )}
      </div>
    );
  }

  const dateStr = new Date().toLocaleDateString("te-IN", { day:"2-digit", month:"2-digit", year:"numeric" });

  const rows = [
    { label: "వారం",          value: p.vara },
    { label: "సంవత్సరం",     value: p.samvatsara },
    { label: "అయనం / ఋతువు",  value: `${p.ayana}, ${p.ritu} ఋతువు` },
    { label: "మాసం / పక్షం",  value: `${p.masa} మాసము, ${p.paksha}` },
    { label: "తిధి",          value: `${p.tithi} ${p.tithiEnd}`,  next: `తదుపరి ${p.tithiNext}` },
    { label: "నక్షత్రం",      value: `${p.nak} ${p.nakEnd}`,       next: `తదుపరి ${p.nakNext}` },
    { label: "యోగం",          value: p.yoga,                        next: `తదుపరి ${p.yogaNext}` },
    { label: "కరణం",          value: `${p.karana} → ${p.karana2}` },
    { label: "సూర్యరాశి",     value: p.sunRashi },
    { label: "చంద్రరాశి",     value: p.moonRashi },
  ];

  const kaalas = [
    { icon:"⚠️", label:"రాహుకాలము",  value:p.rahuKaal,  bg:"bg-red-50 border-red-100",    text:"text-red-700" },
    { icon:"⚡", label:"యమగండము",    value:p.yamaGanda, bg:"bg-orange-50 border-orange-100", text:"text-orange-700" },
    { icon:"🌀", label:"గుళికకాలము", value:p.guliKaal,  bg:"bg-yellow-50 border-yellow-100", text:"text-yellow-700" },
  ];

  return (
    <div className="rounded-3xl bg-white border border-amber-100 shadow-lg overflow-hidden">
      {/* Gradient Header */}
      <div className="px-5 pt-5 pb-4"
        style={{ background: "linear-gradient(135deg,#7c2d12 0%,#c2410c 55%,#d97706 100%)" }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-amber-100 text-xs font-semibold tracking-wide">🙏 శ్రీ గురుభ్యో నమః</p>
            <h2 className="text-white font-black text-xl mt-1 tracking-tight">ఈరోజు పంచాంగం</h2>
          </div>
          <div className="text-right">
            <div className="text-amber-200 text-xs font-medium">{dateStr}</div>
            <div className="text-white text-sm font-black mt-0.5">శుభమస్తు 🌅</div>
          </div>
        </div>
      </div>

      {/* Data Rows */}
      <div className="px-5 py-2 divide-y divide-gray-50">
        {rows.map((r, i) => (
          <div key={i} className="flex items-start justify-between py-2">
            <span className="text-xs text-gray-400 w-32 shrink-0 font-medium pt-0.5">{r.label}</span>
            <div className="text-right flex-1 min-w-0">
              <span className="text-sm font-semibold text-gray-800 leading-snug">{r.value}</span>
              {r.next && <div className="text-xs text-amber-600 mt-0.5">{r.next}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// MAIN EXPORT
// ══════════════════════════════════════════
export default function PanchangaCard({
  sunriseDate, sunsetDate, variant = "full", onRequestLocation, hasLocation,
}: PanchangaCardProps) {
  const [p, setP] = useState<ReturnType<typeof calcPanchanga> | null>(null);

  useEffect(() => {
    // Always calculate — shows even without location (for compact/navbar)
    setP(calcPanchanga(sunriseDate, sunsetDate));
  }, [sunriseDate, sunsetDate]);

  if (variant === "compact") {
    return p ? <PanchangaCompact p={p} /> : (
      <div className="w-72 p-6 text-center text-sm text-gray-400">లోడవుతోంది...</div>
    );
  }

  return <PanchangaFull p={p} onRequestLocation={onRequestLocation} hasLocation={hasLocation} />;
}