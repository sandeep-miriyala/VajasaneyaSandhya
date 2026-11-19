// ఆబ్దీకం (వార్షిక శ్రాద్ధం) తేదీలు.
// నియమం: మరణించిన మాసం (అమాంత), పక్షం, తిథి — ప్రతి సంవత్సరం ఆ తిథి **అపరాహ్ణ కాలంలో** ఉన్న రోజు.
// అపరాహ్ణం = పగటిని 5 భాగాలు చేస్తే 4వ భాగం (సూర్యోదయం + 3/5 నుంచి 4/5 పగలు వరకు).
// రెండు రోజులూ అపరాహ్ణంలో ఆ తిథి ఉంటే, ఎక్కువ సేపు ఉన్న రోజు. అధిక మాసంలో కాదు, నిజ మాసంలోనే.
// లెక్కలన్నీ calcForDate / tithiAtTime (Rust engine) తోనే, ఈ పరికరంలోనే.
import { calcForDate, tithiAtTime } from "@/components/PanchangaCard";

export const MASAS = ["చైత్ర", "వైశాఖ", "జ్యేష్ఠ", "ఆషాఢ", "శ్రావణ", "భాద్రపద", "ఆశ్వయుజ", "కార్తీక", "మార్గశిర", "పుష్య", "మాఘ", "ఫాల్గుణ"];
export const TITHIS_15 = ["పాడ్యమి", "విదియ", "తదియ", "చవితి", "పంచమి", "షష్ఠి", "సప్తమి", "అష్టమి", "నవమి", "దశమి", "ఏకాదశి", "ద్వాదశి", "త్రయోదశి", "చతుర్దశి"];
export const PAKSHAS = ["శుక్ల", "కృష్ణ"] as const;

/** 15వ తిథి పేరు పక్షాన్ని బట్టి */
export const tithiName = (paksha: number, t: number) =>
  t < 14 ? TITHIS_15[t] : paksha === 0 ? "పౌర్ణమి" : "అమావాస్య";

export type Loc = { lat: number; lng: number; city?: string } | null;

export type AbdikamEntry = {
  id: string;
  name: string;
  masa: number;   // 0 = చైత్ర
  paksha: number; // 0 = శుక్ల, 1 = కృష్ణ
  tithi: number;  // 0–14 (14 = పౌర్ణమి / అమావాస్య)
};

export type AbdikamDate = {
  year: number;
  date: Date | null;
  note?: string; // ఉదా: తిథి క్షయం
};

/** తిథి సూచిక 0–29 (calcForDate / tithiAtTime లాగే) */
const tIdxOf = (e: Pick<AbdikamEntry, "paksha" | "tithi">) => e.paksha * 15 + e.tithi;

/** మాసం label ("అధిక జ్యేష్ఠ", "నిజ జ్యేష్ఠ", "కార్తీక") → సూచిక, అధికమా */
function parseMasa(label: string): { idx: number; adhika: boolean } {
  const adhika = label.startsWith("అధిక");
  const idx = MASAS.findIndex((m) => label.includes(m));
  return { idx, adhika };
}

const atHour = (d: Date, h: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), Math.round((h % 1) * 60), 0);

/** ఆ రోజు అపరాహ్ణంలో ఆ తిథి ఎంత భాగం ఉంది (0–1) */
function aparahnaShare(d: Date, tIdx: number, loc: Loc): { share: number; masa: string } {
  const p = calcForDate(d, loc?.lat, loc?.lng) as { srH: number; ssH: number; masa: string };
  const day = p.ssH - p.srH;
  const a = p.srH + (3 / 5) * day;
  const b = p.srH + (4 / 5) * day;
  const N = 12;
  let hit = 0;
  for (let i = 0; i <= N; i++) if (tithiAtTime(atHour(d, a + ((b - a) * i) / N)).tIdx === tIdx) hit++;
  return { share: hit / (N + 1), masa: p.masa };
}

/**
 * ఒక కాలంలో (ఉదా: 2026–2035) వచ్చే ఆబ్దీకం తేదీలు.
 * పుష్య / మార్గశిర వంటి మాసాలు డిసెంబర్–జనవరి మధ్య పడతాయి, కాబట్టి ఒక calendar సంవత్సరంలో
 * రెండుసార్లు రావచ్చు — అందుకే సంవత్సరాలవారీగా కాక, వరుస రోజుల గుంపులుగా చూస్తాం.
 */
export function abdikamDates(e: AbdikamEntry, fromYear: number, toYear: number, loc: Loc): AbdikamDate[] {
  const tIdx = tIdxOf(e);
  type Hit = { date: Date; share: number };
  const groups: Hit[][] = [];
  let last = -Infinity;

  for (let d = new Date(fromYear, 0, 1); d.getFullYear() <= toYear; d.setDate(d.getDate() + 1)) {
    // చౌక వడపోత: మధ్యాహ్నం 12 నుంచి సా 5 లోపు ఎప్పుడైనా ఆ తిథి ఉందా
    if (![12, 13.5, 15, 16.5].some((h) => tithiAtTime(atHour(d, h)).tIdx === tIdx)) continue;
    const day = new Date(d);
    const { share, masa } = aparahnaShare(day, tIdx, loc);
    const m = parseMasa(masa);
    if (m.idx !== e.masa || m.adhika) continue;
    if (day.getTime() - last > 3 * 864e5) groups.push([]);
    groups[groups.length - 1].push({ date: day, share });
    last = day.getTime();
  }

  return groups.map((g) => {
    const withShare = g.filter((h) => h.share > 0);
    if (withShare.length) {
      // ఎక్కువ అపరాహ్ణ భాగం; సమానమైతే ముందు రోజు
      withShare.sort((x, y) => y.share - x.share || x.date.getTime() - y.date.getTime());
      return { year: withShare[0].date.getFullYear(), date: withShare[0].date };
    }
    return {
      year: g[0].date.getFullYear(),
      date: g[0].date,
      note: "ఈ ఏడాది తిథి అపరాహ్ణంలో రాదు (క్షయం) — పురోహితుని సంప్రదించండి",
    };
  });
}

/** మరణించిన తేదీ (+ తెలిస్తే సమయం) నుంచి మాసం, పక్షం, తిథి */
export function tithiFromDeath(date: Date, hour: number | null, loc: Loc): Omit<AbdikamEntry, "id" | "name"> {
  const p = calcForDate(date, loc?.lat, loc?.lng) as { masa: string };
  const t = tithiAtTime(atHour(date, hour ?? 12)).tIdx;
  const m = parseMasa(p.masa);
  return { masa: Math.max(0, m.idx), paksha: t < 15 ? 0 : 1, tithi: t % 15 };
}

/** సేవ్ చేసిన ప్రాంతం (హోమ్ పేజీ "నా స్థానం") — లేకపోతే హైదరాబాద్ */
export function savedLocation(): Loc {
  try {
    const v = JSON.parse(localStorage.getItem("vsv_location") || "null");
    if (v && typeof v.lat === "number" && typeof v.lng === "number") return v;
  } catch {}
  return null;
}

const KEY = "vs-abdikam";
export function loadEntries(): AbdikamEntry[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function saveEntries(list: AbdikamEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}
