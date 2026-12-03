// ─────────────────────────────────────────────────────────────────────────────
// ఒక నెల పంచాంగం + పండుగలు (/panchangam). Engine: components/PanchangaCard
// (calcForDate — Rust/WASM సిద్ధమైతే అదే). పండుగల జాబితా: data/festivals.ts.
// మాసం + పక్షం + సూర్యోదయ తిథి కలిస్తే ఆ రోజు పండుగ; వృద్ధి తిథి అయితే మొదటి రోజే.
// ─────────────────────────────────────────────────────────────────────────────
import { calcForDate, sunSiderealNoon, type DayPanchang } from "@/components/PanchangaCard";
import { FESTIVALS, type Festival } from "@/data/festivals";

export type Mark = { name: string; kind: "festival" | "ekadashi" | "purnima" | "amavasya" | "shivaratri" | "sankranti"; note?: string };
export type CalDay = { date: Date; p: DayPanchang; marks: Mark[] };

const SANKRAMANA = ["మేష", "వృషభ", "మిథున", "కర్కాటక", "సింహ", "కన్యా", "తులా", "వృశ్చిక", "ధనుర్", "మకర", "కుంభ", "మీన"];
const norm = (s: string) => s.replace("పూర్ణిమ", "పౌర్ణమి");

function festivalsOn(p: DayPanchang): Festival[] {
  const adhika = p.masa.startsWith("అధిక");
  return FESTIVALS.filter((f) => {
    if (norm(f.tithi) !== p.tithi) return false;
    if (f.paksha && !p.paksha.startsWith(f.paksha)) return false;
    if (f.masa === "అధిక") return adhika;
    return !adhika && !!f.masa && p.masa.replace("నిజ ", "") === f.masa;
  });
}

function marksOf(p: DayPanchang, prev: DayPanchang | null, date: Date): Mark[] {
  const out: Mark[] = [];
  // వృద్ధి తిథి (రెండు సూర్యోదయాలు ఒకే తిథి): పండుగ మొదటి రోజే
  const sameAsPrev = !!prev && prev.tithi === p.tithi && prev.paksha === p.paksha;
  if (!sameAsPrev) {
    for (const f of festivalsOn(p)) out.push({ name: f.name, kind: f.tithi === "ఏకాదశి" ? "ekadashi" : "festival", note: f.description });
    if (p.tithi === "ఏకాదశి" && !out.some((m) => m.kind === "ekadashi")) out.push({ name: `${p.pakshaFull} ఏకాదశి`, kind: "ekadashi" });
    if (p.tithi === "పౌర్ణమి" && !out.length) out.push({ name: "పౌర్ణమి", kind: "purnima" });
    if (p.tithi === "అమావాస్య" && !out.length) out.push({ name: "అమావాస్య", kind: "amavasya" });
    if (p.tithi === "చతుర్దశి" && p.pakshaFull === "కృష్ణ" && !out.length) out.push({ name: "మాస శివరాత్రి", kind: "shivaratri" });
  }
  // సంక్రమణం: ఈ రోజు మధ్యాహ్నానికి సూర్యుడు కొత్త రాశిలోకి వచ్చాడా
  const y = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  const r0 = Math.floor(sunSiderealNoon(y) / 30), r1 = Math.floor(sunSiderealNoon(date) / 30);
  if (r0 !== r1) out.push(r1 === 9 ? { name: "మకర సంక్రాంతి", kind: "sankranti" } : { name: `${SANKRAMANA[r1]} సంక్రమణం`, kind: "sankranti" });
  return out;
}

const _months = new Map<string, CalDay[]>();
/** ఒక నెల రోజులన్నీ: పంచాంగం + పండుగలు */
export function monthDays(year: number, month: number, lat?: number, lng?: number): CalDay[] {
  const key = `${year}-${month}-${lat ?? ""}-${lng ?? ""}`;
  const hit = _months.get(key);
  if (hit) return hit;
  const n = new Date(year, month + 1, 0).getDate();
  let prev: DayPanchang | null = calcForDate(new Date(year, month, 0), lat, lng);
  const out: CalDay[] = [];
  for (let d = 1; d <= n; d++) {
    const date = new Date(year, month, d);
    const p = calcForDate(date, lat, lng);
    out.push({ date, p, marks: marksOf(p, prev, date) });
    prev = p;
  }
  if (_months.size > 40) _months.clear();
  _months.set(key, out);
  return out;
}
