"use client";

// app/panchangam-guide/page.tsx
// పంచాంగం లెక్కింపు — పూర్తి ఇంటరాక్టివ్ గైడ్ (కంబైన్డ్ వెర్షన్)
//
// ఏం కొత్తగా చేర్చాం:
// 1. "నిజమైన యాప్ ఫలితం" — PanchangaCalendar.tsx నుండి అసలు calcForDate()
//    ఫంక్షన్‌నే దిగుమతి చేసుకుని వాడతాం. కాబట్టి "తుది ఫలితం" కార్డు మీ పోస్టర్‌లో
//    కనిపించే ఖచ్చితమైన ఫలితంతో సరిపోతుంది (ఇక ఎలాంటి తేడా ఉండదు).
// 2. స్టెప్ 1-10 ఇంకా సరళీకృత ఫార్ములాలనే వాడతాయి — ఎందుకంటే విద్యార్థి చేతితో
//    లెక్కించడానికి ఇవి అవసరం (JD, రేఖాంశాలు వంటి ముడి సంఖ్యలు అసలు యాప్ బయటకు
//    ఇవ్వదు). ఈ స్టెప్‌ల దగ్గర పసుపు రంగులో "మీ చేతి-లెక్క (సరళీకృతం)" మరియు
//    ఆకుపచ్చ రంగులో "✅ నిజమైన యాప్ ఫలితం" — రెండూ పక్కపక్కనే చూపిస్తాం.
// 3. కొత్త స్టెప్‌లు 11-13: సంవత్సరం/ఉగాది, మాసం (అధిక/నిజ నియమం),
//    దుర్ముహూర్తం/వర్జ్యం/అమృతకాలం — ఇవి టేబుల్-ఆధారితం కాబట్టి భావనను
//    వివరించాం, లైవ్ ఫలితం నిజమైన ఇంజన్ నుండే వస్తుంది.
// 4. 📍 జియోలొకేషన్ బటన్ — బ్రౌజర్ నుండి యూజర్ ప్రస్తుత లొకేషన్ వాడుకోవచ్చు.
//
// ⚠️ దిగుమతి పాత్ మీ ప్రాజెక్ట్ నిర్మాణాన్ని బట్టి మారొచ్చు — PanchangaCalendar.tsx
// మీ ప్రాజెక్ట్‌లో ఎక్కడ ఉందో దాన్ని బట్టి క్రింద ఉన్న import path సరిచేసుకోండి.

import { useMemo, useState } from "react";
import { calcForDate } from "@/components/PanchangaCard";

const COLOR = {
  bg: "var(--bg-main)",
  ink: "var(--text-main)",
  inkMuted: "var(--text-muted)",
  maroon: "var(--nav-bg)",
  // గమనిక: ఇంతకు ముందు ఇక్కడ `var(--link-hover)` ఉండేది — అది dark mode లో ప్రకాశవంతమైన బంగారు
  // accent టోకెన్ (#f6d580), bg టోకెన్ కాదు. దీన్ని header gradient-stop గా వాడితే dark mode లో
  // ఆ చివర తెలుపు/బంగారు అక్షరం (h1, var(--link) ఉపశీర్షికలు) దాదాపు కనిపించకుండా పోయేది
  // (1:1 కాంట్రాస్ట్ దాకా). `var(--nav-border)` కు మార్చాం — రెండు మోడ్‌లలోనూ ముదురు chrome టోకెన్.
  maroonDeep: "var(--nav-border)",
  onMaroon: "var(--text-onNav)",
  gold: "var(--focus-ring)",
  goldSoft: "var(--warning-bg)",
  good: "var(--success)",
  goodBg: "var(--success-bg)",
  bad: "var(--error)",
  badBg: "var(--error-bg)",
  divider: "var(--border-color)",
};

// ══════════════════════════════════════════════
// సరళీకృత లెక్కింపు ఫంక్షన్లు — స్టెప్ 1-10 (చేతి-లెక్క నేర్చుకోవడానికి)
// ══════════════════════════════════════════════
const toRad = (d: number) => (d * Math.PI) / 180;
const mod360 = (x: number) => ((x % 360) + 360) % 360;

function julianDay(dt: Date): number {
  const Y = dt.getFullYear(),
    M = dt.getMonth() + 1;
  const D = dt.getDate() + dt.getHours() / 24 + dt.getMinutes() / 1440;
  const A = Math.floor(Y / 100),
    B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (Y + 4716)) +
    Math.floor(30.6001 * (M + 1)) +
    D +
    B -
    1524.5
  );
}

function sunLonTropical(T: number) {
  const L0 = mod360(280.46646 + 36000.76983 * T);
  const M = mod360(357.52911 + 35999.05029 * T);
  const Mr = toRad(M);
  return {
    lon: mod360(
      L0 +
        (1.914602 - 0.004817 * T) * Math.sin(Mr) +
        0.019993 * Math.sin(2 * Mr) +
        0.000289 * Math.sin(3 * Mr)
    ),
  };
}

function moonLonSimplified(T: number) {
  const D = mod360(297.8502 + 445267.1115 * T);
  const Mp = mod360(134.9634 + 477198.8675 * T);
  const Lp = mod360(218.3164 + 481267.8812 * T);
  const lon = mod360(
    Lp +
      6.2888 * Math.sin(toRad(Mp)) +
      1.274 * Math.sin(toRad(2 * D - Mp)) +
      0.6583 * Math.sin(toRad(2 * D)) +
      0.2136 * Math.sin(toRad(2 * Mp))
  );
  return { lon };
}

function ayanamsaCalc(T: number) {
  return 23.85022 + 0.013643 * T;
}

function getSunriseSunsetSimplified(dt: Date, lat: number, lon: number) {
  const tz = -dt.getTimezoneOffset() / 60;
  const noon = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 12, 0, 0);
  const jd = julianDay(noon);
  const n = jd - 2451545.0;
  const L = mod360(280.46 + 0.9856474 * n);
  const g = mod360(357.528 + 0.9856003 * n);
  const lam = mod360(L + 1.915 * Math.sin(toRad(g)) + 0.02 * Math.sin(toRad(2 * g)));
  const eps = 23.439 - 0.0000004 * n;
  const RA =
    (Math.atan2(Math.cos(toRad(eps)) * Math.sin(toRad(lam)), Math.cos(toRad(lam))) * 180) /
    Math.PI;
  const dec = (Math.asin(Math.sin(toRad(eps)) * Math.sin(toRad(lam))) * 180) / Math.PI;
  const eot = (L - RA) * 4;
  const cosHA =
    (Math.sin(toRad(-0.833)) - Math.sin(toRad(lat)) * Math.sin(toRad(dec))) /
    (Math.cos(toRad(lat)) * Math.cos(toRad(dec)));
  const clamped = Math.max(-1, Math.min(1, cosHA));
  const ha = (Math.acos(clamped) * 180) / Math.PI;
  const solarNoon = 12 - eot / 60 - (lon - tz * 15) / 15;
  return { sr: solarNoon - ha / 15, ss: solarNoon + ha / 15 };
}

function fmtTime(h: number) {
  const hh = ((Math.floor(h) % 24) + 24) % 24;
  const mm = Math.round((h - Math.floor(h)) * 60) % 60;
  const suf = hh >= 12 ? "PM" : "AM";
  const hh12 = hh % 12 || 12;
  return `${String(hh12).padStart(2, "0")}:${String(mm).padStart(2, "0")} ${suf}`;
}

const TITHI_NAMES = ["పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్ఠి","సప్తమి","అష్టమి","నవమి","దశమి","ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","పౌర్ణమి"];
const NAK_NAMES = ["అశ్వని","భరణి","కృత్తిక","రోహిణి","మృగశిర","ఆర్ద్ర","పునర్వసు","పుష్యమి","ఆశ్లేష","మఖ","పూర్వ ఫల్గుణి","ఉత్తర ఫల్గుణి","హస్త","చిత్త","స్వాతి","విశాఖ","అనూరాధ","జ్యేష్ఠ","మూల","పూర్వాషాఢ","ఉత్తరాషాఢ","శ్రవణ","ధనిష్ఠ","శతభిష","పూర్వాభాద్ర","ఉత్తరాభాద్ర","రేవతి"];
const YOGA_NAMES = ["విష్కంభ","ప్రీతి","ఆయుష్మాన్","సౌభాగ్య","శోభన","అతిగండ","సుకర్మ","ధృతి","శూల","గండ","వృద్ధి","ధ్రువ","వ్యాఘాత","హర్షణ","వజ్ర","సిద్ధి","వ్యతీపాత","వరీయాన్","పరిఘ","శివ","సిద్ధ","సాధ్య","శుభ","శుక్ల","బ్రహ్మ","ఇంద్ర","వైధృతి"];
const KARANA_NAMES = ["బవ","బాలవ","కౌలవ","తైతిల","గర","వణిజ","విష్టి"];
const VARA_NAMES = ["ఆదివారం","సోమవారం","మంగళవారం","బుధవారం","గురువారం","శుక్రవారం","శనివారం"];
const RAHU_SLOT = [8, 2, 7, 5, 6, 4, 3];

function computeSimplified(dateStr: string, lat: number, lon: number) {
  const dt = new Date(`${dateStr}T12:00:00`);
  const jd = julianDay(dt);
  const T = (jd - 2451545) / 36525;
  const sun = sunLonTropical(T);
  const moon = moonLonSimplified(T);
  const ay = ayanamsaCalc(T);
  const sunSid = mod360(sun.lon - ay);
  const moonSid = mod360(moon.lon - ay);
  const diff = mod360(moonSid - sunSid);

  const tithiNum = Math.floor(diff / 12) + 1;
  const paksha = tithiNum <= 15 ? "శుక్ల పక్షం" : "కృష్ణ పక్షం";
  const tithiName = TITHI_NAMES[(tithiNum - 1) % 15];
  const nakNum = Math.floor(moonSid / 13.3333) + 1;
  const nakName = NAK_NAMES[(nakNum - 1 + 27) % 27];
  const yogaSum = mod360(sunSid + moonSid);
  const yogaNum = Math.floor(yogaSum / 13.3333) + 1;
  const yogaName = YOGA_NAMES[(yogaNum - 1 + 27) % 27];
  const kNum = Math.floor(diff / 6) % 60;
  let karanaName = "";
  if (kNum === 0) karanaName = "కింస్తుఘ్న";
  else if (kNum === 57) karanaName = "శకుని";
  else if (kNum === 58) karanaName = "చతుష్పాద";
  else if (kNum === 59) karanaName = "నాగ";
  else karanaName = KARANA_NAMES[(kNum - 1) % 7];

  const { sr, ss } = getSunriseSunsetSimplified(dt, lat, lon);
  const dayLen = ss - sr;
  const vIdx = dt.getDay();
  const part = dayLen / 8;
  const rahuStart = sr + (RAHU_SLOT[vIdx] - 1) * part;

  return {
    jd, T, sunLon: sun.lon, moonLon: moon.lon, ay, sunSid, moonSid, diff,
    tithiNum, paksha, tithiName, nakNum, nakName, yogaNum, yogaName, kNum, karanaName,
    sr, ss, vara: VARA_NAMES[vIdx], rahuStart, rahuEnd: rahuStart + part,
  };
}

type Step = {
  num: number;
  title: string;
  icon: string;
  formula: string;
  example: string;
  handLive?: (r: ReturnType<typeof computeSimplified>) => string;
  realLive?: (r: ReturnType<typeof calcForDate>) => string;
};

export default function PanchangamGuidePage() {
  const [dateStr, setDateStr] = useState("2026-07-04");
  const [lat, setLat] = useState(28.6139);
  const [lon, setLon] = useState(77.209);
  const [city, setCity] = useState("న్యూ ఢిల్లీ");
  const [geoStatus, setGeoStatus] = useState<"idle" | "loading" | "done" | "denied">("idle");

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) {
      setGeoStatus("denied");
      return;
    }
    setGeoStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLon(pos.coords.longitude);
        setCity("మీ ప్రస్తుత ప్రదేశం");
        setGeoStatus("done");
      },
      () => setGeoStatus("denied"),
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const presets = [
    { label: "న్యూ ఢిల్లీ", lat: 28.6139, lon: 77.209 },
    { label: "హైదరాబాద్", lat: 17.385, lon: 78.4867 },
    { label: "విజయవాడ", lat: 16.5062, lon: 80.648 },
    { label: "చెన్నై", lat: 13.0827, lon: 80.2707 },
  ];

  const handResult = useMemo(() => {
    try {
      return computeSimplified(dateStr, lat, lon);
    } catch {
      return null;
    }
  }, [dateStr, lat, lon]);

  // ✅ నిజమైన యాప్ ఇంజన్ — PanchangaCalendar.tsx నుండి దిగుమతి చేసుకున్నది.
  // ఇది మీ పోస్టర్‌లో కనిపించే ఖచ్చితమైన ఫలితమే.
  const realResult = useMemo(() => {
    try {
      const dt = new Date(`${dateStr}T12:00:00`);
      return calcForDate(dt, lat, lon);
    } catch {
      return null;
    }
  }, [dateStr, lat, lon]);

  const steps: Step[] = useMemo<Step[]>(
    () => [
      {
        num: 1,
        title: "తేదీని జూలియన్ డే (JD) గా మార్చడం",
        icon: "📅",
        formula: `Y = సంవత్సరం, M = నెల, D = రోజు + (గంట/24)
A = floor(Y/100),  B = 2 − A + floor(A/4)
JD = floor(365.25×(Y+4716)) + floor(30.6001×(M+1)) + D + B − 1524.5`,
        example: `4 జులై 2026, మధ్యాహ్నం 12:00 → JD ≈ 2,461,179`,
        handLive: (r) => `JD ≈ ${r.jd.toFixed(1)}`,
      },
      {
        num: 2,
        title: "సూర్యుని రేఖాంశం (Tropical)",
        icon: "☀️",
        formula: `T = (JD−2451545)/36525
సూర్య రేఖాంశం = L0 + 1.9146×sin(M) + 0.02×sin(2M) + 0.0003×sin(3M)`,
        example: `T≈0.2638 → సూర్య రేఖాంశం ≈ 275.44°`,
        handLive: (r) => `సూర్య రేఖాంశం ≈ ${r.sunLon.toFixed(2)}°`,
      },
      {
        num: 3,
        title: "చంద్రుని రేఖాంశం (సరళీకృతం — 4 టర్మ్‌లు)",
        icon: "🌙",
        formula: `చంద్ర రేఖాంశం ≈ Lp + 6.29×sin(Mp) + 1.27×sin(2D−Mp) + 0.66×sin(2D) + 0.21×sin(2Mp)
(నిజమైన యాప్ 50 టర్మ్‌లు వాడుతుంది — ఖచ్చితత్వం కోసం)`,
        example: `≈ 128.1° (సరళీకృతం)`,
        handLive: (r) => `చంద్ర రేఖాంశం (సరళీకృతం) ≈ ${r.moonLon.toFixed(2)}°`,
      },
      {
        num: 4,
        title: "అయనాంశ (Sidereal సవరణ)",
        icon: "🧭",
        formula: `అయనాంశ = 23.85022 + 0.013643×T
నిరయన రేఖాంశం = ట్రాపికల్ − అయనాంశ`,
        example: `అయనాంశ ≈ 23.854°`,
        handLive: (r) =>
          `అయనాంశ ≈ ${r.ay.toFixed(3)}° | సూర్యుడు నిరయన ≈ ${r.sunSid.toFixed(2)}° | చంద్రుడు నిరయన ≈ ${r.moonSid.toFixed(2)}°`,
      },
      {
        num: 5,
        title: "తిథి",
        icon: "🌗",
        formula: `వ్యత్యాసం = (చంద్రుడు−సూర్యుడు) mod 360
తిథి సంఖ్య = floor(వ్యత్యాసం/12)+1  |  1-15 శుక్ల, 16-30 కృష్ణ`,
        example: `వ్యత్యాసం≈212.6° → తిథి 18 → కృష్ణ చవితి`,
        handLive: (r) => `మీ చేతి-లెక్క: ${r.paksha} ${r.tithiName}`,
        realLive: (r) => `${r.pakshaFull} ${r.tithi} — ${r.tithiEnd}`,
      },
      {
        num: 6,
        title: "నక్షత్రం",
        icon: "⭐",
        formula: `నక్షత్ర సంఖ్య = floor(చంద్రుడు నిరయన / 13.333) + 1`,
        example: `≈ 8వ నక్షత్రం = పుష్యమి`,
        handLive: (r) => `మీ చేతి-లెక్క: ${r.nakName}`,
        realLive: (r) => `${r.nak} — ${r.nakEnd}`,
      },
      {
        num: 7,
        title: "యోగం",
        icon: "✨",
        formula: `యోగ సంఖ్య = floor((సూర్యుడు+చంద్రుడు) mod 360 / 13.333) + 1`,
        example: `మొత్తం≈355.8° → 27వ యోగం = వైధృతి`,
        handLive: (r) => `మీ చేతి-లెక్క: ${r.yogaName}`,
        realLive: (r) => r.yoga,
      },
      {
        num: 8,
        title: "కరణం",
        icon: "🔁",
        formula: `kNum = floor(వ్యత్యాసం/6) mod 60
0,57,58,59 ఫిక్స్‌డ్; మిగతావి (kNum−1) mod 7 → 7 పేర్ల చక్రం`,
        example: `kNum=35 → విష్టి`,
        handLive: (r) => `మీ చేతి-లెక్క: ${r.karanaName}`,
        realLive: (r) => r.karana,
      },
      {
        num: 9,
        title: "సూర్యోదయం & సూర్యాస్తమయం",
        icon: "🌅",
        formula: `Hour Angle పద్ధతి ద్వారా — డెక్లినేషన్, ఈక్వేషన్ ఆఫ్ టైమ్ లెక్కించి సూర్యోదయం/అస్తమయం`,
        example: `న్యూ ఢిల్లీ, 4 జులై 2026 → సూర్యోదయం≈5:28AM, అస్తమయం≈7:23PM`,
        handLive: (r) => `మీ చేతి-లెక్క: ${fmtTime(r.sr)} – ${fmtTime(r.ss)}`,
        realLive: (r) => `${r.sunrise} – ${r.sunset}`,
      },
      {
        num: 10,
        title: "రాహుకాలం, యమగండం, గుళికకాలం",
        icon: "🚫",
        formula: `పగటి నిడివి÷8 = ఒక భాగం; వార స్లాట్ నంబర్ ప్రకారం మొదలు/ముగింపు`,
        example: `శనివారం → రాహుకాలం ≈ 8:57–10:41 AM`,
        handLive: (r) => `మీ చేతి-లెక్క రాహుకాలం: ${fmtTime(r.rahuStart)} – ${fmtTime(r.rahuEnd)}`,
        realLive: (r) => `రాహు ${r.rahuKaal} | యమ ${r.yamaGanda} | గుళిక ${r.guliKaal}`,
      },
      {
        num: 11,
        title: "సంవత్సరం & ఉగాది",
        icon: "🎉",
        formula: `ఉగాది = చైత్ర శుక్ల పాడ్యమి (సూర్యుడు మీన రాశిలో ఉండి, అమావాస్య తర్వాత
తిథి 13లోపు ఉండే మొదటి రోజు — ఫిబ్రవరి మధ్య నుండి రోజుకో రోజు వెతుకుతూ కనుక్కుంటారు).
శక సంవత్సరం = సంవత్సరం − 78 (ఉగాది తర్వాత) లేదా −79 (ఉగాదికి ముందు అయితే).
60 సంవత్సరాల చక్రంలో (ప్రభవ మొదలు) ఏ పేరో లెక్కించడం.`,
        example: `2026లో ఉగాది తర్వాత → శ్రీ పరాభవ నామ సంవత్సరం`,
        realLive: (r) => `${r.samvatsara} నామ సంవత్సరం | ${r.ayana} | ${r.ritu} ఋతువు`,
      },
      {
        num: 12,
        title: "మాసం (అధిక/నిజ నియమం)",
        icon: "🌕",
        formula: `మాసం పేరు సూర్యుడు ఏ రాశిలో ఉన్నాడో దానిపై ఆధారపడుతుంది.
అమావాస్య-నుండి-అమావాస్య బ్రాకెట్‌లో సూర్యుడు రాశి మారకపోతే (అదే రాశిలో
రెండు అమావాస్యలు వస్తే) → ఆ నెల "అధిక మాసం" (extra month), తర్వాతిది "నిజ మాసం".
ఇది చేతితో లెక్కించడం కష్టం — నెలవారీ అమావాస్యల జాబితా అవసరం.`,
        example: `ఉదా: 24 జూన్ 2026 = నిజ జ్యేష్ఠ మాసం`,
        realLive: (r) => `${r.masa} మాసము, ${r.paksha}`,
      },
      {
        num: 13,
        title: "దుర్ముహూర్తం, వర్జ్యం, అమృతకాలం",
        icon: "⏳",
        formula: `ఇవి మూడూ టేబుల్-ఆధారితం (ఫార్ములా కాదు):
• వర్జ్యం/అమృతకాలం: నక్షత్రాన్ని బట్టి సూర్యోదయం నుండి గంటల ఆఫ్‌సెట్ (27 నక్షత్రాలకూ ఒక్కో సంఖ్య)
• దుర్ముహూర్తం: వారాన్ని బట్టి ఆఫ్‌సెట్ (శనివారం మాత్రం సూర్యోదయం నుండే మొదలవుతుంది)
ఉదా. వారం ఆఫ్‌సెట్ పట్టిక నుండి రెండు నమూనాలు:
  ఆదివారం → సూర్యోదయం+10.24గం, 48 నిమిషాలు
  శనివారం → సూర్యోదయం నుండే, 1.36గం (వరుసగా)`,
        example: `శనివారం దుర్ముహూర్తం సూర్యోదయం నుండే మొదలవుతుంది`,
        realLive: (r) => `వర్జ్యం ${r.varjyam} | అమృతకాలం ${r.amritakalam} | దుర్ముహూర్తం ${r.durmuhurtam}`,
      },
    ],
    []
  );

  return (
    <div style={{ background: COLOR.bg, minHeight: "100vh" }} className="px-4 py-8 sm:px-8" lang="te">
      <div className="max-w-3xl mx-auto">
        <header
          className="text-center mb-8 rounded-3xl p-8 sm:p-10"
          style={{ background: `linear-gradient(135deg, ${COLOR.maroon}, ${COLOR.maroonDeep})` }}
        >
          <p className="text-sm" style={{ color: "var(--link)" }}>వాజసనేయీ సంధ్యావందనం</p>
          <h1 className="text-3xl sm:text-5xl font-black mt-2 text-white">పంచాంగం లెక్కింపు</h1>
          <p className="text-base sm:text-lg mt-2" style={{ color: "var(--link)" }}>
            కాగితం మీద మీరే లెక్కించండి — నిజమైన యాప్ ఫలితంతో సరిపోల్చండి
          </p>
        </header>

        {/* ── INPUT PANEL ── */}
        <div className="rounded-2xl border p-5 sm:p-6 mb-8" style={{ background: "var(--card-bg)", borderColor: COLOR.divider }}>
          <h2 className="font-bold text-lg mb-4" style={{ color: COLOR.maroon }}>🧮 మీ తేదీ & ప్రదేశం</h2>

          <button
            onClick={useMyLocation}
            disabled={geoStatus === "loading"}
            className="mb-3 px-4 py-2 rounded-full text-sm font-bold text-white disabled:opacity-60"
            style={{ background: COLOR.good }}
          >
            {geoStatus === "loading" ? "📍 కనుక్కుంటోంది..." : "📍 నా ప్రస్తుత ప్రదేశం వాడండి"}
          </button>
          {geoStatus === "denied" && (
            <p className="text-xs mb-3" style={{ color: COLOR.bad }}>
              లొకేషన్ అందుబాటులో లేదు / అనుమతి నిరాకరించారు — దిగువ ప్రీసెట్‌లు లేదా మాన్యువల్ ఇన్‌పుట్ వాడండి.
            </p>
          )}
          {geoStatus === "done" && (
            <p className="text-xs mb-3" style={{ color: COLOR.good }}>✅ మీ ప్రస్తుత ప్రదేశం వాడబడింది</p>
          )}

          <div className="flex flex-wrap gap-2 mb-4">
            {presets.map((p) => (
              <button
                key={p.label}
                onClick={() => { setCity(p.label); setLat(p.lat); setLon(p.lon); setGeoStatus("idle"); }}
                className="px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-colors"
                style={{
                  borderColor: COLOR.maroon,
                  color: city === p.label ? "#fff" : COLOR.maroon,
                  background: city === p.label ? COLOR.maroon : "transparent",
                }}
              >
                📍 {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="text-sm">
              <span className="block font-bold mb-1" style={{ color: COLOR.inkMuted }}>తేదీ</span>
              <input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)}
                className="w-full rounded-lg border px-3 py-2" style={{ borderColor: COLOR.divider }} />
            </label>
            <label className="text-sm">
              <span className="block font-bold mb-1" style={{ color: COLOR.inkMuted }}>అక్షాంశం (Latitude)</span>
              <input type="number" step="0.0001" value={lat}
                onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                className="w-full rounded-lg border px-3 py-2" style={{ borderColor: COLOR.divider }} />
            </label>
            <label className="text-sm">
              <span className="block font-bold mb-1" style={{ color: COLOR.inkMuted }}>రేఖాంశం (Longitude)</span>
              <input type="number" step="0.0001" value={lon}
                onChange={(e) => setLon(parseFloat(e.target.value) || 0)}
                className="w-full rounded-lg border px-3 py-2" style={{ borderColor: COLOR.divider }} />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border p-4 sm:p-6 mb-8 text-sm leading-relaxed"
          style={{ background: COLOR.goldSoft, borderColor: COLOR.gold, color: COLOR.ink }}>
          <strong>ఎలా వాడాలి:</strong> ప్రతి స్టెప్‌లో ఫార్ములా + స్థిర ఉదాహరణ ఉంటుంది.
          స్టెప్ 1-10లో పసుపు రంగు బాక్స్ మీ చేతి-లెక్కను సరిచూసుకోవడానికి (సరళీకృత
          ఫార్ములా), ఆకుపచ్చ బాక్స్ <strong>నిజమైన యాప్ ఫలితం</strong> (PanchangaCalendar.tsx
          నుండి నేరుగా) — ఇది మీ పోస్టర్‌లో కనిపించే ఖచ్చితమైన సమాధానం.
        </div>

        <ol className="space-y-6">
          {steps.map((s) => (
            <li key={s.num} className="rounded-2xl border overflow-hidden" style={{ borderColor: COLOR.divider, background: "#ffffff" }}>
              <div className="flex items-center gap-3 px-5 py-3" style={{ background: COLOR.maroon }}>
                <span className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                  style={{ background: "#ffffff", color: COLOR.maroon }}>{s.num}</span>
                <span className="text-xl">{s.icon}</span>
                <h2 className="text-white font-bold text-base sm:text-lg">{s.title}</h2>
              </div>
              <div className="p-5 space-y-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: COLOR.inkMuted }}>ఫార్ములా / భావన</p>
                  <pre className="text-xs sm:text-sm whitespace-pre-wrap rounded-lg p-3 overflow-x-auto"
                    style={{ background: COLOR.bg, color: COLOR.ink, border: `1px solid ${COLOR.divider}` }}>{s.formula}</pre>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: COLOR.maroon }}>సూచన ఉదాహరణ (స్థిరం)</p>
                  <pre className="text-xs sm:text-sm whitespace-pre-wrap rounded-lg p-3 overflow-x-auto"
                    style={{ background: COLOR.goldSoft, color: COLOR.ink, border: `1px solid ${COLOR.gold}` }}>{s.example}</pre>
                </div>
                {s.handLive && handResult && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: "var(--warning)" }}>🟡 మీ చేతి-లెక్క (సరళీకృతం)</p>
                    <div className="text-xs sm:text-sm rounded-lg p-3"
                      style={{ background: "var(--warning-bg)", color: "var(--warning)", border: "1px solid var(--focus-ring)" }}>{s.handLive(handResult)}</div>
                  </div>
                )}
                {s.realLive && realResult && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: COLOR.good }}>✅ నిజమైన యాప్ ఫలితం</p>
                    <div className="text-xs sm:text-sm rounded-lg p-3"
                      style={{ background: COLOR.goodBg, color: COLOR.good, border: `1px solid ${COLOR.good}` }}>{s.realLive(realResult)}</div>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>

        {/* ── తుది ఫలితం — నిజమైన ఇంజన్ నుండి పూర్తి పోస్టర్-తుల్య సారాంశం ── */}
        {realResult && (
          <div className="rounded-2xl border-2 p-6 sm:p-8 mt-10" style={{ borderColor: COLOR.gold, background: COLOR.goldSoft }}>
            <h2 className="text-center font-black text-2xl mb-1" style={{ color: COLOR.maroon }}>🏁 తుది ఫలితం</h2>
            <p className="text-center text-sm mb-6" style={{ color: COLOR.inkMuted }}>
              {city} — {dateStr} ({realResult.vara})
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "తిథి", value: `${realResult.pakshaFull} ${realResult.tithi}` },
                { label: "నక్షత్రం", value: realResult.nak },
                { label: "యోగం", value: realResult.yoga },
                { label: "కరణం", value: realResult.karana },
                { label: "మాసం", value: `${realResult.masa} మాసము` },
                { label: "సంవత్సరం", value: `శ్రీ ${realResult.samvatsara}` },
                { label: "సూర్యోదయం", value: realResult.sunrise },
                { label: "సూర్యాస్తమయం", value: realResult.sunset },
                { label: "సూర్యరాశి / చంద్రరాశి", value: `${realResult.sunRashi} / ${realResult.moonRashi}` },
              ].map((item) => (
                <div key={item.label} className="rounded-xl p-3 text-center" style={{ background: "#ffffff", border: `1px solid ${COLOR.divider}` }}>
                  <p className="text-xs font-bold" style={{ color: COLOR.inkMuted }}>{item.label}</p>
                  <p className="text-sm font-black mt-0.5" style={{ color: COLOR.ink }}>{item.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
              {[
                { label: "రాహుకాలం", value: realResult.rahuKaal },
                { label: "యమగండం", value: realResult.yamaGanda },
                { label: "గుళికకాలం", value: realResult.guliKaal },
              ].map((item) => (
                <div key={item.label} className="rounded-xl p-3 text-center" style={{ background: COLOR.badBg, border: `1px solid ${COLOR.bad}` }}>
                  <p className="text-xs font-bold" style={{ color: COLOR.bad }}>{item.label}</p>
                  <p className="text-sm font-black mt-0.5" style={{ color: COLOR.bad }}>{item.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
              {[
                { label: "వర్జ్యం", value: realResult.varjyam },
                { label: "అమృతకాలం", value: realResult.amritakalam },
                { label: "దుర్ముహూర్తం", value: realResult.durmuhurtam },
              ].map((item) => (
                <div key={item.label} className="rounded-xl p-3 text-center" style={{ background: COLOR.goodBg, border: `1px solid ${COLOR.good}` }}>
                  <p className="text-xs font-bold" style={{ color: COLOR.good }}>{item.label}</p>
                  <p className="text-sm font-black mt-0.5" style={{ color: COLOR.good }}>{item.value}</p>
                </div>
              ))}
            </div>

            <p className="text-center text-xs mt-6" style={{ color: COLOR.inkMuted }}>
              ✅ ఇది PanchangaCalendar.tsx నుండి నేరుగా వచ్చిన ఖచ్చితమైన ఫలితం — మీ
              పోస్టర్‌లో కనిపించేదే. ఇంకా ఖచ్చితత్వం కోసం DrikPanchang తో పోల్చుకోండి.
            </p>
          </div>
        )}

        <div className="rounded-2xl border p-5 mt-8 text-sm leading-relaxed" style={{ borderColor: COLOR.divider, background: COLOR.goldSoft, color: COLOR.ink }}>
          <p className="font-bold mb-2" style={{ color: COLOR.maroon }}>💡 సాధన సూచన</p>
          <p>
            పైన మీ తేదీ, ప్రదేశం మార్చండి (లేదా 📍 బటన్ నొక్కండి). స్టెప్ 1-10లో
            పసుపు బాక్స్‌తో మీ చేతి లెక్క సరిచూసుకోండి, ఆకుపచ్చ బాక్స్‌తో నిజమైన
            యాప్ సమాధానం చూడండి. స్టెప్ 11-13 (సంవత్సరం, మాసం, దుర్ముహూర్తం వంటివి)
            టేబుల్-ఆధారితం కాబట్టి భావన అర్థం చేసుకుని, లైవ్ ఫలితాన్ని నమ్మండి.
          </p>
        </div>

        <footer className="text-center text-xs mt-8 mb-4" style={{ color: COLOR.inkMuted }}>
          శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః &nbsp;|&nbsp; * DrikPanchang తో వెరిఫై చేయండి
        </footer>
      </div>
    </div>
  );
}