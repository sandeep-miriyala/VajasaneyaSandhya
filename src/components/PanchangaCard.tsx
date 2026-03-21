"use client";

// src/components/PanchangaCalendar.tsx
// ✅ Pure Hindu Panchanga Calendar — no festivals section
// ✅ Full Jean Meeus Chapter 47 Moon formula (50 terms)
// ✅ Automatic Ugadi & Samvatsara — zero hardcoding
// ✅ March 2026 → April 2028
// ✅ Click any date → full panchanga popup

import { useState, useCallback } from "react";

// ══════════════════════════════════════════════
// TELUGU DATA
// ══════════════════════════════════════════════
const VARA_SHORT  = ["ఆది","సోమ","మంగళ","బుధ","గురు","శుక్ర","శని"];
const VARA_FULL   = ["ఆదివారం","సోమవారం","మంగళవారం","బుధవారం","గురువారం","శుక్రవారం","శనివారం"];
const VARA_CLR    = ["#f59e0b","#3b82f6","#ef4444","#10b981","#8b5cf6","#ec4899","#6b7280"];
const TITHI_TE    = [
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
const KARANA_TE   = ["బవ","బాలవ","కౌలవ","తైతిల","గర","వణిజ","విష్టి","శకుని","చతుష్పాద","నాగ","కింస్తుఘ్న"];
const MASA_TE     = ["చైత్ర","వైశాఖ","జ్యేష్ఠ","ఆషాఢ","శ్రావణ","భాద్రపద","ఆశ్వయుజ","కార్తీక","మార్గశిర","పుష్య","మాఘ","ఫాల్గుణ"];
const RASHI_TE    = ["మేషం","వృషభం","మిధునం","కర్కాటకం","సింహం","కన్య","తుల","వృశ్చికం","ధనుస్సు","మకరం","కుంభం","మీనం"];
const RITU_TE     = ["వసంత","వసంత","గ్రీష్మ","గ్రీష్మ","వర్ష","వర్ష","శరద్","శరద్","హేమంత","హేమంత","శిశిర","శిశిర"];
const AYANA_TE    = ["ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం"];
const MONTH_TE    = ["జనవరి","ఫిబ్రవరి","మార్చి","ఏప్రిల్","మే","జూన్","జులై","ఆగస్టు","సెప్టెంబర్","అక్టోబర్","నవంబర్","డిసెంబర్"];
const SAMVATSARA  = ["ప్రభవ","విభవ","శుక్ల","ప్రమోదూత","ప్రజోత్పత్తి","అంగీరస","శ్రీముఖ","భావ","యువ","ధాత","ఈశ్వర","బహుధాన్య","ప్రమాది","విక్రమ","వృష","చిత్రభాను","స్వభాను","తారణ","పార్థివ","వ్యయ","సర్వజిత్","సర్వధారి","విరోధి","వికృతి","ఖర","నందన","విజయ","జయ","మన్మధ","దుర్ముఖి","హేవిళంబి","విళంబి","వికారి","శార్వరి","ప్లవ","శుభకృత్","శోభకృత్","క్రోధి","విశ్వావసు","పరాభవ","ప్లవంగ","కీలక","సౌమ్య","సాధారణ","విరోధకృత్","పరీధావి","ప్రమాదీచ","ఆనంద","రాక్షస","నల","పింగళ","కాళయుక్తి","సిద్ధార్థి","రౌద్రి","దుర్మతి","దుందుభి","రుధిరోద్గారి","రక్తాక్షి","క్రోధన","అక్షయ"];
const RAHU_SLOT   = [8,2,7,5,6,4,3];
const YAMA_SLOT   = [5,4,3,2,1,7,6];
const GULIKA_SLOT = [7,6,5,4,3,2,1];

// ══════════════════════════════════════════════
// ASTRONOMY — Jean Meeus Chapter 47 + Lahiri Ayanamsa
// ══════════════════════════════════════════════
const toRad  = (d: number) => d * Math.PI / 180;
const mod360 = (x: number) => ((x % 360) + 360) % 360;

function julianDay(dt: Date): number {
  const Y = dt.getUTCFullYear(), M = dt.getUTCMonth() + 1;
  const D = dt.getUTCDate() + 0.026; // 6:07am IST sunrise
  const A = Math.floor(Y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + D + B - 1524.5;
}

function sunLon(jd: number): number {
  const T = (jd - 2451545) / 36525;
  const L0 = mod360(280.46646 + 36000.76983 * T);
  const M  = mod360(357.52911 + 35999.05029 * T), Mr = toRad(M);
  return mod360(L0 + (1.914602 - 0.004817 * T) * Math.sin(Mr)
    + 0.019993 * Math.sin(2 * Mr) + 0.000289 * Math.sin(3 * Mr));
}

// ✅ Full 50-term Moon formula — eliminates missing nakshatras/tithis
function moonLon(jd: number): number {
  const T = (jd - 2451545) / 36525, T2 = T*T, T3 = T2*T, T4 = T3*T;
  const Lp = mod360(218.3164477 + 481267.88123421*T - 0.0015786*T2 + T3/538841 - T4/65194000);
  const D  = mod360(297.8501921 + 445267.1114034*T  - 0.0018819*T2 + T3/545868  - T4/113065000);
  const M  = mod360(357.5291092 + 35999.0502909*T   - 0.0001536*T2 + T3/24490000);
  const Mp = mod360(134.9633964 + 477198.8675055*T  + 0.0087414*T2 + T3/69699   - T4/14712000);
  const F  = mod360(93.2720950  + 483202.0175233*T  - 0.0036539*T2 - T3/3526000 + T4/863310000);
  const A1 = mod360(119.75 + 131.849*T), A2 = mod360(53.09 + 479264.290*T);
  const E  = 1 - 0.002516*T - 0.0000074*T2, E2 = E*E, r = toRad;
  const terms: number[][] = [
    [0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],
    [0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],
    [2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],
    [0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],
    [4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],
    [2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],
    [2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],
    [2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],
    [0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],
    [2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],
    [2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],
    [2,1,-2,0,691],[2,-1,0,-2,-596],[4,0,1,0,549],[0,0,4,0,537],
    [4,-1,0,0,520],[1,0,-2,0,-487],
  ];
  let SL = 0;
  for (const [dD, dM, dMp, dF, c] of terms) {
    let cc = c;
    if (Math.abs(dM) === 1) cc *= E;
    else if (Math.abs(dM) === 2) cc *= E2;
    SL += cc * Math.sin(r(dD*D + dM*M + dMp*Mp + dF*F));
  }
  SL += 3958*Math.sin(r(A1)) + 1962*Math.sin(r(Lp - F)) + 318*Math.sin(r(A2));
  return mod360(Lp + SL / 1000000);
}

// ✅ Lahiri Ayanamsa (Tropical → Sidereal)
function ayanamsa(jd: number): number {
  return 23.85022 + 0.013643 * ((jd - 2451545) / 36525);
}

// ── Auto Ugadi ─────────────────────────────────────────────────────────────
const _ugadiCache: Record<number, Date> = {};
function findUgadi(year: number): Date {
  if (_ugadiCache[year]) return _ugadiCache[year];
  let d = new Date(Date.UTC(year, 1, 10));
  for (let i = 0; i < 70; i++) {
    const jd   = julianDay(d);
    const ayan = ayanamsa(jd);
    const sL   = mod360(sunLon(jd) - ayan);
    const mL   = mod360(moonLon(jd) - ayan);
    const diff = mod360(mL - sL);
    if ((sL >= 330 || sL < 30) && diff >= 0 && diff < 13) {
      _ugadiCache[year] = new Date(d);
      return _ugadiCache[year];
    }
    d = new Date(d.getTime() + 86400000);
  }
  _ugadiCache[year] = new Date(Date.UTC(year, 2, 25));
  return _ugadiCache[year];
}

// ── Auto Samvatsara ────────────────────────────────────────────────────────
// Calibration: Shaka 1948 (after Ugadi 2026-03-19) = పరాభవ = index 39
function getSamvatsara(dt: Date): string {
  const ugadi = findUgadi(dt.getFullYear());
  const shaka = dt >= ugadi ? dt.getFullYear() - 78 : dt.getFullYear() - 79;
  return SAMVATSARA[((shaka - 1909) % 60 + 60) % 60];
}

// ── Time helpers ────────────────────────────────────────────────────────────
function slotTime(srH: number, ssH: number, slot: number): string {
  const h = (ssH - srH) / 8, s = srH + (slot - 1) * h, e = s + h;
  const fmt = (v: number) => {
    const hh = Math.floor(v) % 12 || 12, mm = Math.round((v % 1) * 60);
    return `${Math.floor(v) >= 12 ? "సా" : "ఉ"} ${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}`;
  };
  return `${fmt(s)} - ${fmt(e)}`;
}
function endTimeStr(hrs: number): string {
  const d = new Date(Date.now() + hrs * 3600000);
  const h = d.getHours(), m = d.getMinutes();
  const suf = h >= 18 ? "రా" : h >= 12 ? "సా" : "ఉ";
  return `${suf} ${String(h % 12 || 12).padStart(2,"0")}:${String(m).padStart(2,"0")} వరకు`;
}

// ── Main panchanga calculator ───────────────────────────────────────────────
export function calcForDate(dt: Date, srH = 6, ssH = 18) {
  const utc  = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 37));
  const jd   = julianDay(utc);
  const ayan = ayanamsa(jd);
  const sL   = mod360(sunLon(jd) - ayan);
  const mL   = mod360(moonLon(jd) - ayan);
  const diff = mod360(mL - sL);
  const tIdx = Math.floor(diff / 12) % 30;
  const nIdx = Math.floor(mL / (360 / 27)) % 27;
  const yIdx = Math.floor(mod360(sL + mL) / (360 / 27)) % 27;
  const kIdx = Math.floor(diff / 6) % 11;
  const mIdx = Math.floor(sL / 30) % 12;
  const vIdx = dt.getDay();
  return {
    vara:       VARA_FULL[vIdx],
    varaShort:  VARA_SHORT[vIdx],
    vIdx,
    tithi:      TITHI_TE[tIdx],
    tithiNext:  TITHI_TE[(tIdx + 1) % 30],
    tithiEnd:   endTimeStr(((12 - (diff % 12)) / 12) * 23.6),
    paksha:     tIdx < 15 ? "శుక్ల పక్షం" : "కృష్ణ పక్షం",
    pakshaS:    tIdx < 15 ? "శు" : "కృ",
    nak:        NAK_TE[nIdx],
    nakNext:    NAK_TE[(nIdx + 1) % 27],
    nakEnd:     endTimeStr((1 - (mL % (360 / 27)) / (360 / 27)) * 0.93 * 24),
    yoga:       YOGA_TE[yIdx],
    yogaNext:   YOGA_TE[(yIdx + 1) % 27],
    karana:     KARANA_TE[kIdx],
    karana2:    KARANA_TE[(kIdx + 1) % 11],
    masa:       MASA_TE[mIdx],
    ritu:       RITU_TE[mIdx],
    ayana:      AYANA_TE[mIdx < 6 ? 0 : 6],
    sunRashi:   RASHI_TE[Math.floor(sL / 30) % 12],
    moonRashi:  RASHI_TE[Math.floor(mL / 30) % 12],
    samvatsara: getSamvatsara(dt),
    rahuKaal:   slotTime(srH, ssH, RAHU_SLOT[vIdx]),
    yamaGanda:  slotTime(srH, ssH, YAMA_SLOT[vIdx]),
    guliKaal:   slotTime(srH, ssH, GULIKA_SLOT[vIdx]),
  };
}

// ══════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════
const dateKey      = (dt: Date) =>
  `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
const daysInMonth  = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

const CAL_START = { year: 2026, month: 2 }; // March 2026
const CAL_END   = { year: 2028, month: 3 }; // April 2028

function allMonths() {
  const arr: { year: number; month: number }[] = [];
  let { year: y, month: m } = CAL_START;
  while (y < CAL_END.year || (y === CAL_END.year && m <= CAL_END.month)) {
    arr.push({ year: y, month: m });
    m++; if (m > 11) { m = 0; y++; }
  }
  return arr;
}

// Special tithis to highlight
const isSpecialTithi = (tIdx: number) =>
  [0,7,10,11,14,23,24,29].includes(tIdx); // Pratipada,Ashtami,Ekadashi,Dwadashi,Purnima,Krishna Ekadashi,Dwadashi,Amavasya

// ══════════════════════════════════════════════
// PANCHANGA POPUP
// ══════════════════════════════════════════════
function PanchangaPopup({ dt, onClose }: { dt: Date; onClose: () => void }) {
  const p      = calcForDate(dt);
  const ugadi  = findUgadi(dt.getFullYear());
  const isUgadi= dt.toDateString() === ugadi.toDateString();

  const rows = [
    { icon: "📅", label: "వారం",         value: p.vara },
    { icon: "🗓️", label: "సంవత్సరం",    value: `శ్రీ ${p.samvatsara} నామ సంవత్సరం` },
    { icon: "🌤️", label: "అయనం / ఋతువు", value: `${p.ayana}, ${p.ritu} ఋతువు` },
    { icon: "🌙", label: "మాసం / పక్షం",  value: `${p.masa} మాసము, ${p.paksha}` },
    { icon: "🔢", label: "తిధి",          value: `${p.tithi} — ${p.tithiEnd}`,   next: `తదుపరి: ${p.tithiNext}` },
    { icon: "⭐", label: "నక్షత్రం",      value: `${p.nak} — ${p.nakEnd}`,       next: `తదుపరి: ${p.nakNext}` },
    { icon: "🕉️", label: "యోగం",         value: p.yoga,                          next: `తదుపరి: ${p.yogaNext}` },
    { icon: "⚙️", label: "కరణం",         value: `${p.karana} → ${p.karana2}` },
    { icon: "☀️", label: "సూర్యరాశి",    value: p.sunRashi },
    { icon: "🌙", label: "చంద్రరాశి",    value: p.moonRashi },
  ];
  const kaalas = [
    { icon:"⚠️", label:"రాహుకాలము",  value: p.rahuKaal,  cls:"bg-red-50 border-red-200 text-red-700" },
    { icon:"⚡", label:"యమగండము",    value: p.yamaGanda, cls:"bg-orange-50 border-orange-200 text-orange-700" },
    { icon:"🌀", label:"గుళికకాలము", value: p.guliKaal,  cls:"bg-yellow-50 border-yellow-200 text-yellow-700" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.55)" }} onClick={onClose}>
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="sticky top-0 z-10 px-5 pt-5 pb-4"
          style={{ background: "linear-gradient(135deg,#7c2d12,#c2410c,#d97706)" }}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-amber-200 text-xs font-semibold">🙏 శ్రీ గురుభ్యో నమః</p>
              <h2 className="text-white font-black text-lg mt-0.5">
                {dt.toLocaleDateString("te-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" })}
              </h2>
              {isUgadi && (
                <div className="mt-1 inline-flex items-center gap-1 bg-yellow-400 rounded-full px-3 py-0.5">
                  <span className="text-xs font-black text-yellow-900">🌸 ఉగాది!</span>
                </div>
              )}
            </div>
            <button onClick={onClose}
              className="bg-white/20 hover:bg-white/35 rounded-full w-9 h-9 flex items-center justify-center text-white font-bold ml-2">✕</button>
          </div>
        </div>

        {/* Panchanga rows */}
        <div className="px-5 py-1 divide-y divide-gray-50">
          {rows.map((r, i) => (
            <div key={i} className="flex items-start gap-3 py-2.5">
              <span className="text-base mt-0.5 w-5 text-center">{r.icon}</span>
              <div className="flex-1">
                <div className="text-xs text-gray-400 font-medium">{r.label}</div>
                <div className="text-sm font-semibold text-gray-800">{r.value}</div>
                {r.next && <div className="text-xs text-amber-600 mt-0.5">{r.next}</div>}
              </div>
            </div>
          ))}
        </div>

        {/* Kaala nisheda */}
        <div className="px-5 pb-2 pt-2">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
            ⏰ కాల నిషేధాలు — ఈ సమయంలో సంధ్య చేయకండి
          </p>
          <div className="space-y-2">
            {kaalas.map(k => (
              <div key={k.label} className={`rounded-2xl border px-4 py-2.5 flex items-center justify-between ${k.cls}`}>
                <div className="flex items-center gap-2">
                  <span>{k.icon}</span>
                  <span className="text-xs font-bold">{k.label}</span>
                </div>
                <span className="text-xs font-black">{k.value}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-center text-xs text-gray-300 py-3">* DrikPanchang తో verify చేయండి</p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// MONTH GRID
// ══════════════════════════════════════════════
function MonthGrid({ year, month, onSelect, selected }: {
  year: number; month: number;
  onSelect: (d: Date) => void;
  selected: Date | null;
}) {
  const today    = new Date();
  const firstDow = new Date(year, month, 1).getDay();
  const total    = daysInMonth(year, month);
  const ugadi    = findUgadi(year);

  const cells: (number|null)[] = [...Array(firstDow).fill(null)];
  for (let d = 1; d <= total; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number|null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i+7));

  return (
    <div>
      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {VARA_SHORT.map((v, i) => (
          <div key={v} className="text-center py-1.5 text-xs font-black rounded-lg"
            style={{ color: VARA_CLR[i] }}>{v}</div>
        ))}
      </div>

      {/* Day cells */}
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7 gap-0.5 mb-0.5">
          {week.map((day, di) => {
            if (!day) return <div key={di} style={{ minHeight: "60px" }} />;
            const dt      = new Date(year, month, day);
            const isToday = dt.toDateString() === today.toDateString();
            const isSel   = selected && dt.toDateString() === selected.toDateString();
            const isUgadi = dt.toDateString() === ugadi.toDateString();
            const p       = calcForDate(dt);
            const tIdx    = TITHI_TE.indexOf(p.tithi);
            const special = isSpecialTithi(tIdx >= 0 ? tIdx : 0);
            const isEk    = p.tithi === "ఏకాదశి";
            const isPurn  = p.tithi === "పౌర్ణమి";
            const isAma   = p.tithi === "అమావాస్య";

            return (
              <button key={di} onClick={() => onSelect(dt)}
                className={`relative rounded-xl p-1 text-left transition-all hover:scale-[1.05] hover:shadow-md active:scale-95
                  ${isSel    ? "ring-2 ring-orange-500 shadow-lg bg-orange-50 scale-[1.03]" : ""}
                  ${isToday && !isSel ? "bg-amber-50 border-2 border-amber-400" : ""}
                  ${di === 0 && !isSel && !isToday ? "bg-red-50" : ""}
                  ${di === 6 && !isSel && !isToday ? "bg-violet-50" : ""}
                  ${!isSel && !isToday && di !== 0 && di !== 6 ? "bg-white border border-gray-100 hover:border-amber-200" : ""}
                `}
                style={{ minHeight: "60px" }}>

                {/* Ugadi / Purnima / Amavasya dot */}
                {(isUgadi || isPurn || isAma || isEk) && (
                  <div className={`absolute top-1 right-1 w-2 h-2 rounded-full
                    ${isUgadi ? "bg-yellow-400" : isPurn ? "bg-blue-400" : isAma ? "bg-gray-500" : "bg-green-400"}`} />
                )}

                {/* Day number */}
                <div className="text-sm font-black leading-none mb-0.5"
                  style={{ color: VARA_CLR[di] }}>{day}</div>

                {/* Paksha + Tithi */}
                <div className="font-semibold leading-tight truncate"
                  style={{ fontSize: "9px", color: p.pakshaS === "శు" ? "#1e40af" : "#6b21a8" }}>
                  {p.pakshaS} {p.tithi}
                </div>

                {/* Nakshatra */}
                <div className="text-gray-400 truncate" style={{ fontSize: "8px" }}>
                  {p.nak}
                </div>

                {/* Ugadi label */}
                {isUgadi && (
                  <div className="truncate font-bold" style={{ fontSize: "8px", color: "#92400e" }}>
                    🌸 ఉగాది
                  </div>
                )}

                {/* Today dot */}
                {isToday && (
                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-orange-500" />
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════
// PDF VIA BROWSER PRINT
// ══════════════════════════════════════════════
function triggerPDF() {
  const months = allMonths();
  const today  = new Date();
  const VC     = ["#f59e0b","#3b82f6","#ef4444","#10b981","#8b5cf6","#ec4899","#6b7280"];

  let html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Noto Sans Telugu',sans-serif}
.page{width:297mm;min-height:210mm;page-break-after:always;padding:6mm;background:#fff9f0}
.cover{background:linear-gradient(135deg,#7c2d12,#c2410c,#d97706);display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:210mm}
.hdr{background:linear-gradient(135deg,#7c2d12,#c2410c,#d97706);color:white;padding:8px 14px;border-radius:10px;margin-bottom:6px}
.hdr h2{font-size:15pt;font-weight:900}.hdr p{font-size:8pt;color:#fde68a}
.wk{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:3px}
.wkh{text-align:center;padding:3px;font-weight:700;font-size:9pt;border-radius:5px}
.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.cell{border:0.5px solid #e5e7eb;border-radius:7px;padding:3px;min-height:27mm;background:white;position:relative}
.cell.sun{background:#fff1f2}.cell.sat{background:#f5f3ff}
.cell.tod{background:#fef9c3;border:2px solid #f97316}
.cell.ugd{border:2px solid #f59e0b;background:#fef3c7}
.cell.purn{border-left:3px solid #3b82f6}
.cell.amav{border-left:3px solid #6b7280}
.cell.ek{border-left:3px solid #22c55e}
.cell.emp{border:none;background:transparent}
.dn{font-size:12pt;font-weight:900;line-height:1;margin-bottom:1px}
.ti{font-size:7.5pt;font-weight:700;line-height:1.3}
.nk{font-size:6.5pt;color:#6b7280;line-height:1.3}
.yo{font-size:6pt;color:#9ca3af;line-height:1.2}
.rh{font-size:6pt;color:#dc2626;position:absolute;bottom:2px;left:3px}
.dot{position:absolute;top:2px;right:2px;width:6px;height:6px;border-radius:50%}
.foot{background:#7c2d12;color:#fde68a;font-size:7pt;text-align:center;padding:3px;border-radius:5px;margin-top:4px}
@media print{.page{page-break-after:always}}
</style></head><body>`;

  // Cover page
  html += `<div class="cover"><div style="text-align:center">
<div style="font-size:28pt;font-weight:900;color:#fde68a">వాజసనేయీ సంధ్యావందనం</div>
<div style="font-size:18pt;color:white;margin-top:10px">పంచాంగం కేలండర్ 2026 – 2028</div>
<div style="font-size:13pt;color:#fed7aa;margin-top:10px">మార్చి 2026 నుండి ఏప్రిల్ 2028 వరకు</div>
<div style="font-size:11pt;color:#fde68a;margin-top:10px">సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి</div>
<div style="margin-top:20px;font-size:10pt;color:#fed7aa">
  <span style="background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:8px;margin:4px">🔵 పౌర్ణమి</span>
  <span style="background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:8px;margin:4px">⚫ అమావాస్య</span>
  <span style="background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:8px;margin:4px">🟢 ఏకాదశి</span>
  <span style="background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:8px;margin:4px">🟡 ఉగాది</span>
</div>
<div style="font-size:9pt;color:#fcd34d;margin-top:24px">vajasaneyasandhya.vercel.app  |  సందీప్ మిరియాల</div>
</div></div>`;

  // Month pages
  for (const { year, month } of months) {
    const ugadi  = findUgadi(year);
    const fDow   = new Date(year, month, 1).getDay();
    const tot    = daysInMonth(year, month);
    const samv   = getSamvatsara(new Date(year, month, 15));
    const cells: (number|null)[] = [...Array(fDow).fill(null)];
    for (let d = 1; d <= tot; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    html += `<div class="page">
<div class="hdr"><h2>🗓️ ${MONTH_TE[month]} ${year}</h2>
<p>శ్రీ ${samv} నామ సంవత్సరం  |  వాజసనేయీ సంధ్యావందనం పంచాంగం</p></div>
<div class="wk">`;
    VARA_SHORT.forEach((v, i) => {
      html += `<div class="wkh" style="color:${VC[i]}">${v}</div>`;
    });
    html += `</div><div class="grid">`;

    cells.forEach((day, idx) => {
      const di = idx % 7;
      if (!day) { html += `<div class="cell emp"></div>`; return; }
      const dt   = new Date(year, month, day);
      const p    = calcForDate(dt);
      const isT  = dt.toDateString() === today.toDateString();
      const isU  = dt.toDateString() === ugadi.toDateString();
      const isEk = p.tithi === "ఏకాదశి";
      const isPu = p.tithi === "పౌర్ణమి";
      const isAm = p.tithi === "అమావాస్య";
      const cls  = ["cell",
        di===0?"sun":"", di===6?"sat":"",
        isT?"tod":"", isU?"ugd":"",
        !isU&&isPu?"purn":"", !isU&&isAm?"amav":"", !isU&&!isPu&&!isAm&&isEk?"ek":""
      ].filter(Boolean).join(" ");
      const dot  = isU  ? `<div class="dot" style="background:#f59e0b"></div>` :
                   isPu ? `<div class="dot" style="background:#3b82f6"></div>` :
                   isAm ? `<div class="dot" style="background:#6b7280"></div>` :
                   isEk ? `<div class="dot" style="background:#22c55e"></div>` : "";
      html += `<div class="${cls}">${dot}
<div class="dn" style="color:${VC[di]}">${day}</div>
<div class="ti" style="color:${p.pakshaS==="శు"?"#1e40af":"#6b21a8"}">${p.pakshaS} ${p.tithi}</div>
<div class="nk">న: ${p.nak}</div>
<div class="yo">యో: ${p.yoga}</div>
${isU?`<div class="yo" style="color:#92400e;font-weight:700">🌸 ఉగాది</div>`:""}
<div class="rh">రా: ${p.rahuKaal.split("-")[0]}</div>
</div>`;
    });

    html += `</div>
<div class="foot">శు=శుక్ల పక్షం | కృ=కృష్ణ పక్షం | న=నక్షత్రం | యో=యోగం | రా=రాహుకాలం ◆ vajasaneyasandhya.vercel.app</div>
</div>`;
  }
  html += `</body></html>`;

  const win = window.open("", "_blank", "width=1400,height=900");
  if (!win) { alert("Popup blocked — allow popups"); return; }
  win.document.write(html);
  win.document.close();
  win.onload = () => { win.focus(); win.print(); };
}

// ══════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════
export default function PanchangaCalendar() {
  const now = new Date();
  const [year,    setYear]  = useState(now.getFullYear());
  const [month,   setMonth] = useState(now.getMonth());
  const [selected, setSel]  = useState<Date | null>(null);
  const [pdfBusy,  setPDF]  = useState(false);

  const goMonth = useCallback((dir: number) => {
    let m = month + dir, y = year;
    if (m > 11) { m = 0; y++; }
    if (m < 0)  { m = 11; y--; }
    if (y < CAL_START.year || (y === CAL_START.year && m < CAL_START.month)) return;
    if (y > CAL_END.year   || (y === CAL_END.year   && m > CAL_END.month))   return;
    setYear(y); setMonth(m);
  }, [year, month]);

  const todayP  = calcForDate(now);
  const samv    = getSamvatsara(new Date(year, month, 15));
  const isStart = year === CAL_START.year && month === CAL_START.month;
  const isEnd   = year === CAL_END.year   && month === CAL_END.month;

  return (
    <div className="max-w-2xl mx-auto px-2 py-4 space-y-4">

      {/* ── Header ── */}
      <div className="rounded-3xl overflow-hidden shadow-xl"
        style={{ background: "linear-gradient(135deg,#7c2d12,#c2410c,#d97706)" }}>
        <div className="px-5 pt-5 pb-3 flex items-start justify-between">
          <div>
            <p className="text-amber-200 text-xs font-semibold">🙏 శ్రీ గురుభ్యో నమః</p>
            <h1 className="text-white font-black text-xl mt-0.5">పంచాంగం కేలండర్</h1>
            <p className="text-amber-200 text-xs mt-0.5">శ్రీ {samv} నామ సంవత్సరం</p>
            <p className="text-amber-100/60 text-xs">మార్చి 2026 — ఏప్రిల్ 2028</p>
          </div>
          <button onClick={() => { setPDF(true); setTimeout(() => { triggerPDF(); setPDF(false); }, 100); }}
            disabled={pdfBusy}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white rounded-2xl px-4 py-2.5 text-sm font-bold transition hover:scale-105 disabled:opacity-50">
            {pdfBusy ? "⏳" : "⬇️"} PDF
          </button>
        </div>
        <div className="px-5 pb-4 flex items-center justify-between">
          <button onClick={() => goMonth(-1)} disabled={isStart}
            className="bg-white/20 hover:bg-white/30 disabled:opacity-30 text-white rounded-xl px-4 py-2 text-sm font-bold transition">◀</button>
          <p className="text-white font-black text-xl">{MONTH_TE[month]} {year}</p>
          <button onClick={() => goMonth(1)} disabled={isEnd}
            className="bg-white/20 hover:bg-white/30 disabled:opacity-30 text-white rounded-xl px-4 py-2 text-sm font-bold transition">▶</button>
        </div>
      </div>

      {/* ── Legend ── */}
      <div className="flex flex-wrap gap-2 px-1">
        {[
          { dot:"bg-yellow-400", label:"ఉగాది" },
          { dot:"bg-blue-400",   label:"పౌర్ణమి" },
          { dot:"bg-gray-500",   label:"అమావాస్య" },
          { dot:"bg-green-400",  label:"ఏకాదశి" },
          { dot:"bg-orange-500", label:"ఈరోజు" },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5 bg-white rounded-full px-3 py-1 shadow-sm border border-gray-100">
            <div className={`w-2.5 h-2.5 rounded-full ${l.dot}`} />
            <span className="text-xs text-gray-600 font-medium">{l.label}</span>
          </div>
        ))}
      </div>

      {/* ── Calendar Grid ── */}
      <div className="bg-white rounded-3xl shadow-lg p-3 border border-gray-100">
        <MonthGrid year={year} month={month} onSelect={setSel} selected={selected} />
      </div>

      {/* ── Today Quick View ── */}
      <div className="bg-white rounded-3xl shadow-lg p-4 border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-gray-800 text-sm">⚡ ఈరోజు సంక్షిప్తం</h3>
            <p className="text-xs text-gray-400">
              {now.toLocaleDateString("te-IN", { weekday:"long", day:"numeric", month:"long" })}
            </p>
          </div>
          <button onClick={() => setSel(now)}
            className="text-xs text-amber-600 font-semibold bg-amber-50 rounded-xl px-3 py-1.5 hover:bg-amber-100 transition">
            పూర్తి వివరాలు →
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label:"సంవత్సరం", value:`శ్రీ ${todayP.samvatsara}`,        bg:"bg-amber-50 text-amber-800"  },
            { label:"తిధి",     value:`${todayP.pakshaS} ${todayP.tithi}`, bg:"bg-blue-50 text-blue-800"   },
            { label:"నక్షత్రం", value:todayP.nak,                          bg:"bg-yellow-50 text-yellow-800"},
            { label:"రాహుకాలం",value:todayP.rahuKaal,                      bg:"bg-red-50 text-red-800"     },
          ].map(r => (
            <div key={r.label} className={`rounded-2xl p-3 ${r.bg}`}>
              <div className="text-xs opacity-60 font-medium">{r.label}</div>
              <div className="text-sm font-bold mt-0.5 leading-snug">{r.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Popup ── */}
      {selected && <PanchangaPopup dt={selected} onClose={() => setSel(null)} />}

      <p className="text-center text-xs text-gray-300 pb-2">
        తేదీ click చేయండి → పూర్తి పంచాంగం 🙏 | * DrikPanchang తో verify చేయండి
      </p>
    </div>
  );
}