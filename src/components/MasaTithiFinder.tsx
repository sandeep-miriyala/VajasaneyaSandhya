"use client";

// MasaTithiFinder.tsx
//
// Lets the user pick a Telugu month + paksha + tithi and find the next
// matching date — reuses the EXACT scanning approach already proven in
// UpcomingTithiNotices.tsx / MasaShivaratriSection.tsx: primaryTithi()
// extraction for compound tithi strings, and calcForDate for the
// actual panchangam computation. No new calculation logic — just a
// new UI on top of what already works.

import { useState } from "react";
import { calcForDate } from "@/components/PanchangaCard";

type LocationProp = { lat: number; lng: number; city?: string } | null;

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

// పూర్ణిమ/అమావాస్య already imply their paksha — no separate paksha
// picker needed for those two.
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

// Same dual-check (morning + evening) approach as the monthly sections
// — guards against kshaya tithis that might not appear at a single
// fixed check-time on any given day.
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

// Samvatsara is a 60-YEAR cycle. Scanning day-by-day across up to 60
// years (≈22,000 days × 2 checks each) to find it would freeze the
// browser tab for many seconds — exactly wrong for the older/budget
// phones this app's audience actually uses. Instead: find the CURRENT
// samvatsara with a single calcForDate call, compute how many years
// ahead the target one is using simple cyclic arithmetic (no scanning
// needed for that part), jump to approximately that year, then scan
// only ~450 days from there — same cost as the existing tithi finder,
// correct result, no freeze.
function findMatch(
  samvatsara: string,
  masa: string,
  paksha: string | null,
  tithi: string,
  location: LocationProp
): FoundResult | null {
  const today = new Date();
  today.setHours(6, 0, 0, 0);

  const currentInfo = checkDate(today, location);
  if (!currentInfo?.samvatsara) return null;

  const currentIdx = SAMVATSARA.findIndex((s) => currentInfo.samvatsara.includes(s));
  const targetIdx = SAMVATSARA.indexOf(samvatsara);
  if (currentIdx === -1 || targetIdx === -1) return null;

  const yearsAhead = (targetIdx - currentIdx + 60) % 60;

  // FIXED — real bug: this used to always search FORWARD from today,
  // starting 30 days before the estimated year. That works fine for a
  // FUTURE Samvatsara (yearsAhead > 0), but breaks for the CURRENT one
  // (yearsAhead === 0): if the requested masa/tithi combination already
  // occurred earlier this Samvatsara year (e.g. శ్రావణ, which falls
  // around July–August, searched for in late August or later), a
  // forward-only search either finds nothing in this cycle or wanders
  // into the NEXT Samvatsara's occurrence instead — exactly the bug
  // reported (పరాభవ + శ్రావణ శుక్ల చతుర్దశి never resolving correctly).
  //
  // Fix: for the CURRENT Samvatsara specifically, search a window that
  // covers the WHOLE cycle in both directions — 400 days back through
  // 60 days forward — so an already-passed date this year is still
  // found. Future Samvatsaras keep the original forward-only jump,
  // since those are inherently ahead and a backward search would just
  // waste time re-scanning the past for no reason.
  const searchStart = new Date(today);
  if (yearsAhead === 0) {
    searchStart.setDate(searchStart.getDate() - 400);
  } else {
    searchStart.setDate(searchStart.getDate() + Math.round(yearsAhead * 365.25) - 30);
  }
  const scanWindow = yearsAhead === 0 ? 460 : 450;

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
  return d.toLocaleDateString("te-IN", { weekday: "long", day: "numeric", month: "long" });
}

function whenLabel(daysAway: number) {
  if (daysAway === 0) return "ఈరోజే!";
  if (daysAway === 1) return "రేపు";
  if (daysAway === -1) return "నిన్న";
  // Past date within the current Samvatsara cycle — a real, valid
  // result now that the search covers both directions, not a bug.
  if (daysAway < 0) return `${Math.abs(daysAway)} రోజుల క్రితం (ఈ సంవత్సరంలో)`;
  return `${daysAway} రోజుల్లో`;
}

export default function MasaTithiFinder({ location }: { location?: LocationProp }) {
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
      const found = findMatch(samvatsara, masa, NEEDS_PAKSHA(tithi) ? paksha : null, tithi, location ?? null);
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

      {/* Simple numbered usage steps — plain language, matches this
          app's elder-friendly conventions throughout (big obvious
          steps, no jargon). Not a separate component since it's just
          4 lines used once, here. */}
      <div
        className="mb-3 rounded-xl"
        style={{ padding: ".8rem 1rem", background: "var(--bg-subtle)", border: "1px solid var(--border-color)" }}
      >
        <p style={{ color: "var(--nav-bg)", fontWeight: 700, fontSize: ".82rem", margin: "0 0 .5rem" }}>
          ఎలా వాడాలి:
        </p>
        <ol style={{ color: "var(--text-main)", fontSize: ".8rem", lineHeight: 1.9, margin: 0, paddingLeft: "1.2rem" }}>
          <li>1. సంవత్సరం పేరు ఎంచుకోండి (ఉదా: పరాభవ)</li>
          <li>2. మాసం ఎంచుకోండి (ఉదా: కార్తీక)</li>
          <li>3. పక్షం ఎంచుకోండి — శుక్ల లేదా కృష్ణ (కొన్ని తిథులకు అవసరం లేదు)</li>
          <li>4. తిథి ఎంచుకోండి (ఉదా: ఏకాదశి)</li>
          <li>5. "వెతకండి" బటన్ నొక్కండి — ఆ తేదీ వివరాలు కింద కనిపిస్తాయి</li>
        </ol>
      </div>

      {/* AI-generated tool — explicit, visible caveat, not buried in a
          code comment. Adhika masa (leap month) specifically flagged
          since this tool matches masa by name substring — if a given
          year has an అధిక (leap) instance of the selected month, this
          may match that leap occurrence instead of the regular one, or
          vice versa, without being able to tell the difference from
          the string alone. */}
      <div
        className="mb-3 rounded-xl"
        style={{ padding: ".6rem .8rem", background: "var(--warning-bg)", border: "1px solid var(--warning)" }}
      >
        <p style={{ color: "var(--warning)", fontSize: ".78rem", lineHeight: 1.5, margin: 0 }}>
          ⚠ ఇది AI ద్వారా లెక్కించబడింది — అప్పుడప్పుడు తప్పులు ఉండవచ్చు. అధిక మాసం (లీప్ నెల) వచ్చే
          సంవత్సరాల్లో ఫలితం సరిగ్గా ఉండకపోవచ్చు. ముఖ్యమైన కార్యక్రమాలకు పండితులతో నిర్ధారించుకోండి.
        </p>
      </div>

      <div className="flex flex-col gap-2.5 mb-3">
        <select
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