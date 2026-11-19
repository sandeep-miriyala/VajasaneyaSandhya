"use client";

// MasaTithiFinder.tsx
//
// Lets the user pick a Samvatsara + Telugu month + paksha + tithi and
// find the matching date. Reuses the EXACT scanning approach already
// proven in UpcomingTithiNotices.tsx / MasaShivaratriSection.tsx:
// primaryTithi() extraction for compound tithi strings, and
// calcForDate for the actual panchangam computation.
//
// DIRECTION TOGGLE (రాబోయే / గత): Samvatsara names repeat every 60
// years — "విశ్వావసు" could mean a cycle decades in the future, OR one
// decades in the past. There's no way to know which without asking,
// so this toggle lets the person say which they mean, instead of the
// tool silently guessing "always the next one" (the earlier
// limitation — it could only ever look forward).

import { useState } from "react";
import { calcForDate } from "@/components/PanchangaCard";

type LocationProp = { lat: number; lng: number; city?: string } | null;
type Direction = "future" | "past";

const SAMVATSARA = ["ప్రభవ","విభవ","శుక్ల","ప్రమోదూత","ప్రజోత్పత్తి","అంగీరస","శ్రీముఖ","భావ","యువ","ధాత","ఈశ్వర","బహుధాన్య","ప్రమాది","విక్రమ","వృష","చిత్రభాను","స్వభాను","తారణ","పార్థివ","వ్యయ","సర్వజిత్","సర్వధారి","విరోధి","వికృతి","ఖర","నందన","విజయ","జయ","మన్మధ","దుర్ముఖి","హేవిళంబి","విళంబి","వికారి","శార్వరి","ప్లవ","శుభకృత్","శోభకృత్","క్రోధి","విశ్వావసు","పరాభవ","ప్లవంగ","కీలక","సౌమ్య","సాధారణ","విరోధకృత్","పరీధావి","ప్రమాదీచ","ఆనంద","రాక్షస","నల","పింగళ","కాళయుక్తి","సిద్ధార్థి","రౌద్రి","దుర్మతి","దుందుభి","రుధిరోద్గారి","రక్తాక్షి","క్రోధన","అక్షయ"];

const MASA_OPTIONS = [
  "చైత్ర", "వైశాఖ", "జ్యేష్ఠ", "ఆషాఢ", "శ్రావణ", "భాద్రపద",
  "ఆశ్వయుజ", "కార్తీక", "మార్గశిర", "పుష్య", "మాఘ", "ఫాల్గుణ",
];

const TITHI_OPTIONS = [
  "పాడ్యమి", "విదియ", "తదియ", "చవితి", "పంచమి", "షష్ఠి", "సప్తమి",
  "అష్టమి", "నవమి", "దశమి", "ఏకాదశి", "ద్వాదశి", "త్రయోదశి",
  "చతుర్దశి", "పూర్ణిమ", "అమావాస్య",
];

const NEEDS_PAKSHA = (tithi: string) => tithi !== "పూర్ణిమ" && tithi !== "అమావాస్య";

function primaryTithi(tithiStr: string): string {
  const idx = tithiStr.indexOf("తరువాత");
  return idx === -1 ? tithiStr : tithiStr.slice(0, idx);
}

interface FoundResult {
  date: Date;
  daysAway: number;
  vara: string;
  nak: string;
  sunrise: string;
  sunset: string;
  rahuKaal: string;
  samvatsara: string;
}

function checkDate(d: Date, location: LocationProp): any | null {
  for (const hour of [6, 20]) {
    const t = new Date(d);
    t.setHours(hour, 0, 0, 0);
    try {
      const p: any = calcForDate(t, location?.lat, location?.lng);
      if (p) return p;
    } catch {
      // try the other check time
    }
  }
  return null;
}

function findMatch(
  samvatsara: string,
  masa: string,
  paksha: string | null,
  tithi: string,
  location: LocationProp,
  direction: Direction
): FoundResult | null {
  const today = new Date();
  today.setHours(6, 0, 0, 0);

  const currentInfo = checkDate(today, location);
  if (!currentInfo?.samvatsara) return null;

  const currentIdx = SAMVATSARA.findIndex((s) => currentInfo.samvatsara.includes(s));
  const targetIdx = SAMVATSARA.indexOf(samvatsara);
  if (currentIdx === -1 || targetIdx === -1) return null;

  const searchStart = new Date(today);
  let scanWindow: number;

  if (direction === "future") {
    const yearsAhead = (targetIdx - currentIdx + 60) % 60;
    if (yearsAhead === 0) {
      searchStart.setDate(searchStart.getDate() - 400);
      scanWindow = 460;
    } else {
      searchStart.setDate(searchStart.getDate() + Math.round(yearsAhead * 365.25) - 30);
      scanWindow = 450;
    }
  } else {
    let yearsBack = (currentIdx - targetIdx + 60) % 60;
    if (yearsBack === 0) yearsBack = 60;
    searchStart.setDate(searchStart.getDate() - Math.round(yearsBack * 365.25) - 30);
    scanWindow = 450;
  }

  for (let i = 0; i < scanWindow; i++) {
    const d = new Date(searchStart);
    d.setDate(d.getDate() + i);

    const p = checkDate(d, location);
    if (!p) continue;

    const primary = p.tithi ? primaryTithi(p.tithi) : "";
    const samvatsaraMatches = p.samvatsara?.includes(samvatsara);
    const masaMatches = p.masa?.includes(masa);
    const pakshaMatches = !paksha || p.paksha?.includes(paksha);
    const tithiMatches = primary.includes(tithi);

    if (samvatsaraMatches && masaMatches && pakshaMatches && tithiMatches) {
      const daysAway = Math.round((d.getTime() - today.getTime()) / 86400000);
      return {
        date: d,
        daysAway,
        vara: p.vara,
        nak: p.nak,
        sunrise: p.sunrise,
        sunset: p.sunset,
        rahuKaal: p.rahuKaal,
        samvatsara: p.samvatsara,
      };
    }
  }
  return null;
}

function dateLabel(d: Date) {
  return d.toLocaleDateString("te-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function whenLabel(daysAway: number) {
  if (daysAway === 0) return "ఈరోజే!";
  if (daysAway === 1) return "రేపు";
  if (daysAway === -1) return "నిన్న";
  if (daysAway < 0) return `${Math.abs(daysAway)} రోజుల క్రితం`;
  return `${daysAway} రోజుల్లో`;
}

export default function MasaTithiFinder({ location }: { location?: LocationProp }) {
  const [direction, setDirection] = useState<Direction>("future");
  const [samvatsara, setSamvatsara] = useState(SAMVATSARA[0]);
  const [masa, setMasa] = useState(MASA_OPTIONS[0]);
  const [tithi, setTithi] = useState(TITHI_OPTIONS[0]);
  const [paksha, setPaksha] = useState<"శుక్ల" | "కృష్ణ">("శుక్ల");
  const [result, setResult] = useState<FoundResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [searching, setSearching] = useState(false);

  const handleSearch = () => {
    setSearching(true);
    setNotFound(false);
    setResult(null);
    setTimeout(() => {
      const found = findMatch(samvatsara, masa, NEEDS_PAKSHA(tithi) ? paksha : null, tithi, location ?? null, direction);
      if (found) setResult(found);
      else setNotFound(true);
      setSearching(false);
    }, 50);
  };

  return (
    <div
      className="content-surface"
      style={{
        borderRadius: 20,
        padding: "1.1rem 1.25rem",
        boxShadow: "0 4px 16px var(--shadow)",
        border: "1px solid var(--border-color)",
      }}
    >
      <h2 style={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: "1.05rem", margin: "0 0 .3rem" }}>
        మాసం & తిథి వెతకండి
      </h2>
      <p style={{ color: "var(--text-muted)", fontSize: ".82rem", margin: "0 0 1rem" }}>
        సంవత్సరం, మాసం, పక్షం, తిథి ఎంచుకుని ఆ రోజు పంచాంగం వివరాలు చూడండి
      </p>

      <div
        className="mb-3 rounded-xl"
        style={{ padding: ".8rem 1rem", background: "var(--bg-subtle)", border: "1px solid var(--border-color)" }}
      >
        <p style={{ color: "var(--nav-bg)", fontWeight: 700, fontSize: ".82rem", margin: "0 0 .5rem" }}>
          ఎలా వాడాలి:
        </p>
        <ol style={{ color: "var(--text-main)", fontSize: ".8rem", lineHeight: 1.9, margin: 0, paddingLeft: "1.2rem" }}>
          <li>1. "రాబోయే" లేదా "గత" ఎంచుకోండి — భవిష్యత్తు తేదీ కావాలా, గత తేదీ కావాలా</li>
          <li>2. సంవత్సరం పేరు ఎంచుకోండి (ఉదా: విశ్వావసు)</li>
          <li>3. మాసం ఎంచుకోండి (ఉదా: ఆషాఢ)</li>
          <li>4. పక్షం ఎంచుకోండి — శుక్ల లేదా కృష్ణ (కొన్ని తిథులకు అవసరం లేదు)</li>
          <li>5. తిథి ఎంచుకోండి (ఉదా: తదియ)</li>
          <li>6. "వెతకండి" బటన్ నొక్కండి — ఆ తేదీ వివరాలు కింద కనిపిస్తాయి</li>
        </ol>
      </div>

      <div
        className="mb-3 rounded-xl"
        style={{ padding: ".6rem .8rem", background: "var(--warning-bg)", border: "1px solid var(--warning)" }}
      >
        <p style={{ color: "var(--warning)", fontSize: ".78rem", lineHeight: 1.5, margin: 0 }}>
          ⚠ ఇది AI ద్వారా లెక్కించబడింది — అప్పుడప్పుడు తప్పులు ఉండవచ్చు. అధిక మాసం (లీప్ నెల) వచ్చే
          సంవత్సరాల్లో ఫలితం సరిగ్గా ఉండకపోవచ్చు. "గత" ఫలితాలు చాలా సంవత్సరాల వెనక్కి వెళ్తున్నప్పుడు
          మరింత అనిశ్చితంగా ఉండవచ్చు. ముఖ్యమైన కార్యక్రమాలకు పండితులతో నిర్ధారించుకోండి.
        </p>
      </div>

      <div className="flex gap-2 mb-2.5">
        {([
          { key: "future" as const, label: "రాబోయే" },
          { key: "past" as const, label: "గత" },
        ]).map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => setDirection(d.key)}
            className="flex-1 rounded-xl"
            style={{
              padding: ".55rem",
              fontSize: ".85rem",
              fontWeight: 700,
              border: direction === d.key ? "2px solid var(--nav-bg)" : "1.5px solid var(--border-color)",
              background: direction === d.key ? "var(--nav-bg)" : "var(--bg-subtle)",
              color: direction === d.key ? "var(--text-onNav)" : "var(--text-main)",
            }}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5 mb-3">
        <select
          aria-label="సంవత్సరం"
          value={samvatsara}
          onChange={(e) => setSamvatsara(e.target.value)}
          style={{
            background: "var(--input-bg)",
            color: "var(--text-main)",
            border: "1.5px solid var(--border-color)",
            borderRadius: 10,
            padding: ".6rem .8rem",
            fontSize: ".9rem",
            fontWeight: 600,
          }}
        >
          {SAMVATSARA.map((s) => (
            <option key={s} value={s}>{s} నామ సంవత్సరం</option>
          ))}
        </select>

        <select
          aria-label="మాసం"
          value={masa}
          onChange={(e) => setMasa(e.target.value)}
          style={{
            background: "var(--input-bg)",
            color: "var(--text-main)",
            border: "1.5px solid var(--border-color)",
            borderRadius: 10,
            padding: ".6rem .8rem",
            fontSize: ".9rem",
            fontWeight: 600,
          }}
        >
          {MASA_OPTIONS.map((m) => (
            <option key={m} value={m}>{m} మాసం</option>
          ))}
        </select>

        {NEEDS_PAKSHA(tithi) && (
          <div className="flex gap-2">
            {(["శుక్ల", "కృష్ణ"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPaksha(p)}
                className="flex-1 rounded-xl"
                style={{
                  padding: ".55rem",
                  fontSize: ".85rem",
                  fontWeight: 700,
                  border: paksha === p ? "2px solid var(--nav-active-bg)" : "1.5px solid var(--border-color)",
                  background: paksha === p ? "color-mix(in srgb, var(--nav-active-bg) 15%, transparent)" : "var(--bg-subtle)",
                  color: "var(--text-main)",
                }}
              >
                {p} పక్షం
              </button>
            ))}
          </div>
        )}

        <select
          aria-label="తిథి"
          value={tithi}
          onChange={(e) => setTithi(e.target.value)}
          style={{
            background: "var(--input-bg)",
            color: "var(--text-main)",
            border: "1.5px solid var(--border-color)",
            borderRadius: 10,
            padding: ".6rem .8rem",
            fontSize: ".9rem",
            fontWeight: 600,
          }}
        >
          {TITHI_OPTIONS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={handleSearch}
        disabled={searching}
        className="w-full rounded-2xl"
        style={{
          padding: ".7rem 1rem",
          background: "var(--nav-bg)",
          color: "var(--text-onNav)",
          border: "none",
          fontWeight: 700,
          fontSize: ".9rem",
          opacity: searching ? 0.6 : 1,
        }}
      >
        {searching ? "వెతుకుతోంది..." : "వెతకండి"}
      </button>

      {result && (
        <div className="mt-3 rounded-xl" style={{ padding: ".9rem 1rem", background: "var(--bg-subtle)", borderLeft: "3px solid var(--nav-active-bg)" }}>
          <div style={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: ".95rem" }}>
            {samvatsara} నామ సంవత్సరం, {masa} మాసం, {NEEDS_PAKSHA(tithi) ? `${paksha} పక్షం, ` : ""}{tithi}
          </div>
          <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".9rem", marginTop: 4 }}>
            {dateLabel(result.date)} · {whenLabel(result.daysAway)}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div style={{ background: "var(--card-bg)", borderRadius: 10, padding: ".5rem .6rem" }}>
              <div style={{ color: "var(--text-muted)", fontSize: ".7rem", fontWeight: 700 }}>నక్షత్రం</div>
              <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".85rem" }}>{result.nak}</div>
            </div>
            <div style={{ background: "var(--card-bg)", borderRadius: 10, padding: ".5rem .6rem" }}>
              <div style={{ color: "var(--text-muted)", fontSize: ".7rem", fontWeight: 700 }}>వారం</div>
              <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".85rem" }}>{result.vara}</div>
            </div>
            <div style={{ background: "var(--card-bg)", borderRadius: 10, padding: ".5rem .6rem" }}>
              <div style={{ color: "var(--text-muted)", fontSize: ".7rem", fontWeight: 700 }}>🌅 సూర్యోదయం</div>
              <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".85rem" }}>{result.sunrise}</div>
            </div>
            <div style={{ background: "var(--card-bg)", borderRadius: 10, padding: ".5rem .6rem" }}>
              <div style={{ color: "var(--text-muted)", fontSize: ".7rem", fontWeight: 700 }}>🌇 సూర్యాస్తమయం</div>
              <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".85rem" }}>{result.sunset}</div>
            </div>
          </div>
          <div className="mt-2 rounded-lg" style={{ padding: ".5rem .7rem", background: "var(--error-bg)", border: "1px solid var(--error)" }}>
            <span style={{ color: "var(--error)", fontWeight: 700, fontSize: ".8rem" }}>⚠ రాహుకాలము: {result.rahuKaal}</span>
          </div>
        </div>
      )}

      {notFound && (
        <p className="mt-3" style={{ color: "var(--error)", fontSize: ".85rem" }}>
          ఈ కాంబినేషన్ కనుగొనబడలేదు — బహుశా ఎంచుకున్న సంవత్సర గణన సరిపోలలేదు, లేదా ఆ సంవత్సరంలో ఈ మాసం/తిథి
          కలయిక రాలేదు. మళ్ళీ వేరే ఎంపికతో ప్రయత్నించండి.
        </p>
      )}
    </div>
  );
}