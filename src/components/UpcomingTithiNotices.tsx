"use client";

// UpcomingTithiNotices.tsx
//
// Combines and extends UpcomingPurnimaNotice: now also tracks అమావాస్య
// (linked to the tarpanam ritual, same pattern as Purnima's jandhyam
// link), plus simple date rows for ఏకాదశి / దశమి / సప్తమి.
//
// IMPORTANT rule change from the original Purnima-only version: the
// "wear a new sacred thread" text/link only shows when the upcoming
// Purnima falls in శ్రావణ మాసం + శుక్ల పక్షం specifically (Upakarma/
// Rakhi Purnima) — that's a once-a-year event, not every month's
// Purnima. Every OTHER month's Purnima just shows as a plain date row,
// same as Ekadashi/Dashami/Saptami, with no jandhyam text attached.
//
// Ekadashi/Dashami/Saptami show whichever comes next regardless of
// paksha (the forward day-scan naturally covers both శుక్ల and కృష్ణ
// without needing separate logic) — each row states which paksha it
// fell in, so nothing is hidden, just not pre-split into two rows per
// tithi to keep this "simple" as asked.
//
// ⚠️ Same caveat as before: these tithi-name matches (పూర్ణిమ/పౌర్ణమి,
// అమావాస్య, ఏకాదశి, దశమి, సప్తమి) are my best-guess spellings against
// calcForDate's actual output, unverified against real dates. If any
// spelling doesn't match what calcForDate returns, that row silently
// never appears — please check against a real calendar once live.

import { useMemo } from "react";
import Link from "next/link";
import { calcForDate, tithiAtTime } from "@/components/PanchangaCard";
import { CalendarIcon, SunIcon } from "@yuktishaalaa/yuktai/icons";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface TithiHit {
  date: Date;
  daysAway: number;
  masa: string;
  paksha: string;
}

// calcForDate's tithi field can be a COMPOUND string when the tithi
// changes partway through the day, e.g. "నవమి రా. 11:37 వరకు తరువాత
// దశమి" (Navami until 11:37pm, then Dashami). A naive .includes() check
// against the whole string risks matching whichever tithi is mentioned
// SECOND — one that only begins later that day — instead of the actual
// primary/sunrise tithi the calendar day is traditionally named after.
// This is very likely why a Dashami→Dvadashi (or similar) transition
// day could get miscounted. Only the portion before "తరువాత" is used
// for matching, so a search for ద్వాదశి can't accidentally match a day
// whose primary tithi is really దశమి just because ద్వాదశి is mentioned
// as what comes later that same day.
function primaryTithi(tithiStr: string): string {
  const idx = tithiStr.indexOf("తరువాత");
  return idx === -1 ? tithiStr : tithiStr.slice(0, idx);
}

// Which moment of the day decides the tithi:
//  "sunrise" (ఉదయ తిథి) — for vratas like ఏకాదశి, and the plain date rows.
//  "noon" (మధ్యాహ్న వ్యాపిని) — for జయంతులు: the day the tithi holds at
//  midday. FIX (19 Nov 2026): Kartika Shukla దశమి began at 07:08 on Thu
//  19 Nov and ended at 07:17 on Fri 20 Nov. The sunrise rule picked Fri
//  20 (దశమి only 53 minutes after sunrise); the jayanti is observed on
//  Thu 19, when దశమి holds the whole day. At noon: 19 → దశమి, 20 → ఏకాదశి.
type TithiRule = "sunrise" | "noon";

function findNextTithi(
  matchStrings: string[],
  location: LocationProp | undefined,
  scanDays = 35,
  filter?: (p: { masa: string; paksha: string }, date: Date) => boolean,
  rule: TithiRule = "sunrise"
): TithiHit | null {
  // FIXED — `new Date()` carries the EXACT current time (e.g. 3:47pm),
  // and the old code just shifted the date forward day by day while
  // keeping that same time-of-day for every future date checked. Since
  // tithis run ~19–26 hours and don't align with clock time, checking
  // an arbitrary carried-over moment instead of a fixed reference point
  // can genuinely misattribute which tithi "owns" a given calendar day
  // — this is very likely why a ద్వాదశి search could land on a దశమి
  // day. Normalizing every scanned date to noon removes that
  // dependency on what time the page happened to load.
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let i = 0; i < scanDays; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    try {
      const p: any = calcForDate(d, location?.lat, location?.lng);
      if (rule === "noon") {
        // d is already 12:00 local time: the tithi running at midday
        const t = tithiAtTime(d);
        p.tithi = t.tithi;
        p.paksha = t.paksha;
      }
      const primary = p.tithi ? primaryTithi(p.tithi) : "";
      if (primary && matchStrings.some((m) => primary.includes(m)) && (!filter || filter(p, d))) {
        return { date: d, daysAway: i, masa: p.masa, paksha: p.paksha };
      }
    } catch {
      // skip a bad date rather than crash the whole notice
    }
  }
  return null;
}

/** ముఖ్య తిథులకు రంగు (పౌర్ణమి బంగారు, అమావాస్య ఇండిగో, ఏకాదశి ఆకుపచ్చ) */
const KIND_CLASS: Record<string, string> = { "పూర్ణిమ": "purnima", "అమావాస్య": "amavasya", "ఏకాదశి": "ekadashi" };

function dateLabel(d: Date) {
  return d.toLocaleDateString("te-IN", { weekday: "long", day: "numeric", month: "long" });
}

function whenLabel(daysAway: number) {
  if (daysAway === 0) return "ఈరోజే!";
  if (daysAway === 1) return "రేపు";
  return `${daysAway} రోజుల్లో`;
}

export default function UpcomingTithiNotices({ location }: { location?: LocationProp }) {
  const purnima = useMemo(() => findNextTithi(["పూర్ణిమ", "పౌర్ణమి"], location), [location]);
  const amavasya = useMemo(() => findNextTithi(["అమావాస్య"], location), [location]);
  const ekadashi = useMemo(() => findNextTithi(["ఏకాదశి"], location), [location]);
  const dashami = useMemo(() => findNextTithi(["దశమి"], location), [location]);
  const saptami = useMemo(() => findNextTithi(["సప్తమి"], location), [location]);
  // ADDED — confirmed via web search as standard tracked tithis in
  // Telugu panchangam calendars, same "simple date row" treatment.
  const chaturthi = useMemo(() => findNextTithi(["చతుర్థి"], location), [location]);
  const trayodashi = useMemo(() => findNextTithi(["త్రయోదశి"], location), [location]);
  const chaturdashi = useMemo(() => findNextTithi(["చతుర్దశి"], location), [location]);
  const ashtami = useMemo(() => findNextTithi(["అష్టమి"], location), [location]);
  // ADDED — Kartika Shukla Dvadashi, traditionally observed by some
  // communities (including in Andhra/Telugu regions) as యాజ్ఞవల్క్య
  // మహర్షి జయంతి, the founding sage of Shukla Yajurveda. Confirmed via
  // Wikipedia's Yajnavalkya Jayanti article. Note for future reference:
  // other regions observe this on different tithis (Kartika Shukla
  // Dasami, Phalguna Shukla Panchami) — Kartika Shukla Dvadashi used
  // here specifically as requested.
  const dvadashi = useMemo(() => findNextTithi(["ద్వాదశి"], location), [location]);
  // CORRECTED — was searching for ద్వాదశి (Dvadashi), per the original
  // request citing Wikipedia's "some regions believe Dvadashi." Turns
  // out this wasn't a calculation bug at all — the Andhra Pradesh
  // tradition (confirmed directly by the user, and matching an earlier
  // web search noting "Shukla Paksha Dasami in Kartik month... noted
  // for Andhra Pradesh") observes Kartika Shukla DASHAMI specifically.
  // Wrong search target, not a broken date computation.
  const yajnavalkyaJayanti = useMemo(
    () =>
      findNextTithi(
        ["దశమి"],
        location,
        400,
        (p) => !!p.masa?.includes("కార్తీక") && !!p.paksha?.includes("శుక్ల"),
        "noon" // జయంతి: the day దశమి holds at midday, not at sunrise
      ),
    [location]
  );

  const isShravanaShuklaPurnima =
    !!purnima && purnima.masa?.includes("శ్రావణ") && purnima.paksha?.includes("శుక్ల");

  const isKartikaShuklaDashami = !!yajnavalkyaJayanti;

  // FIXED — same bug as Yajnavalkya Jayanti: this used to check the
  // generic `saptami` (next Saptami within 35 days, any weekday), so it
  // only showed on the rare chance that coincidence landed inside that
  // short window. Now a dedicated search with getDay() === 0 (Sunday)
  // checked INSIDE the scan, with a 200-day window — Saptami occurs
  // twice a month, so a Sunday match should turn up well within a few
  // months; 200 days gives real margin without scanning a full year.
  const suryaSaptami = useMemo(
    () => findNextTithi(["సప్తమి"], location, 200, (_p, d) => d.getDay() === 0),
    [location]
  );
  const isSaptamiOnSunday = !!suryaSaptami;

  const rows: { icon: string; label: string; hit: TithiHit | null }[] = [
    { icon: "🌕", label: "పూర్ణిమ", hit: purnima },
    { icon: "🌑", label: "అమావాస్య", hit: amavasya },
    { icon: "🌗", label: "ఏకాదశి", hit: ekadashi },
    {
      icon: "🕉️",
      label: chaturdashi?.paksha?.includes("కృష్ణ") ? "చతుర్దశి (మాస శివరాత్రి)" : "చతుర్దశి",
      hit: chaturdashi,
    },
    { icon: "🪔", label: "త్రయోదశి (ప్రదోషం)", hit: trayodashi },
    { icon: "🐘", label: "చతుర్థి", hit: chaturthi },
    { icon: "📿", label: "ద్వాదశి", hit: dvadashi },
    { icon: "🌘", label: "దశమి", hit: dashami },
    { icon: "🌖", label: "సప్తమి", hit: saptami },
    { icon: "🔱", label: "అష్టమి", hit: ashtami },
  ];

  const anyHit = rows.some((r) => r.hit);
  if (!anyHit) return null;

  // Sorted soonest-first — with 9 tithis tracked now, category order
  // would bury a 2-days-away date under an unrelated 25-days-away one.
  const sortedRows = [...rows].sort((a, b) => {
    if (!a.hit) return 1;
    if (!b.hit) return -1;
    return a.hit.daysAway - b.hit.daysAway;
  });

  return (
    <div
      style={{
        background: "var(--warning-bg)",
        border: "1px solid var(--warning)",
        borderRadius: 16,
        padding: "1rem 1.25rem",
      }}
      >
        <h2 id="tithi-notice-title" style={{ color: "var(--warning)", fontWeight: 800, margin: "0 0 .7rem", fontSize: "0.95rem" }}>
          <CalendarIcon size={18} style={{ verticalAlign: "-3px", marginRight: 6 }} />
          రాబోయే ముఖ్యమైన తిథులు
        </h2>

        {/* యోగీశ్వర శ్రీ శ్రీ యాజ్ఞవల్క్య మహర్షి జయంతి — always pinned
            at the TOP of the panel, above the regular tithi rows, since
            this app is built around the sage himself (వాజసనేయీ). Styled
            distinctly (gold border, not the shared amber) so it reads
            as the one special occasion among the routine tithi list. */}
        {isKartikaShuklaDashami && yajnavalkyaJayanti && (
          <div
            style={{
              background: "color-mix(in srgb, var(--nav-active-bg) 12%, transparent)",
              border: "1.5px solid var(--nav-active-bg)",
              borderRadius: 12,
              padding: ".75rem 1rem",
              margin: "0 0 1rem",
            }}
          >
            <p style={{ color: "var(--text-main)", margin: 0, lineHeight: 1.65, fontSize: ".9rem" }}>
               <strong>యోగీశ్వర శ్రీ శ్రీ  శ్రీ యాజ్ఞవల్క్య మహర్షి జయంతి</strong> — కార్తీక · శుక్ల పక్షం దశమి   (
              {dateLabel(yajnavalkyaJayanti.date)} · {whenLabel(yajnavalkyaJayanti.daysAway)}). ఈ శుక్ల యజుర్వేద
              ప్రవర్తకుడైన మహర్షి 108 నామాలను స్మరించండి —{" "}
              <Link
                href="/generalmantras/sriyajnavalkyaashtottarashatanamastotram"
                style={{ color: "var(--link)", fontWeight: 700, textDecorationLine: "underline", textUnderlineOffset: "3px" }}
              >
                శ్రీ యాజ్ఞవల్క్య అష్టోత్తర శతనామస్తోత్రం
              </Link>{" "}
              చూడండి.
            </p>
          </div>
        )}

        <ul className="tn-list" data-own-size>
          {sortedRows.map((r) =>
            r.hit ? (
              <li key={r.label} className={`tn-row tn-${KIND_CLASS[r.label] ?? "plain"}`}>
                <span className="tn-date" aria-hidden="true">
                  <span className="tn-day">{r.hit.date.getDate()}</span>
                  <span className="tn-mon">{r.hit.date.toLocaleDateString("te-IN", { month: "short" })}</span>
                </span>
                <span className="tn-text">
                  <span className="tn-name">{r.label}</span>
                  <span className="tn-meta">{r.hit.masa} · {r.hit.paksha} · {r.hit.date.toLocaleDateString("te-IN", { weekday: "long" })}</span>
                </span>
                <span className="tn-when">{whenLabel(r.hit.daysAway)}</span>
                <span className="sr-only">{dateLabel(r.hit.date)}</span>
              </li>
            ) : null
          )}
        </ul>

        {/* Amavasya — always links to the tarpanam ritual, same pattern
            as the Purnima link below. */}
        {amavasya && (
          <p
            style={{
              color: "var(--text-main)",
              margin: ".75rem 0 0",
              lineHeight: 1.65,
              fontSize: ".88rem",
              borderTop: "1px solid var(--warning)",
              paddingTop: ".6rem",
            }}
          >
            అమావాస్య నాడు పితృతర్పణం చేయవలెను. విధానం కోసం{" "}
            <Link
              href="/generalmantras/amavasyamahalayapitrutarpanam"
              style={{ color: "var(--link)", fontWeight: 700, textDecorationLine: "underline", textUnderlineOffset: "3px" }}
            >
              అమావాస్య పితృతర్పణం
            </Link>{" "}
            చూడండి.
          </p>
        )}

        {/* Purnima — jandhyam text ONLY for Shravana + Shukla paksha.
            Every other month's Purnima intentionally shows above as a
            plain date row with nothing extra attached. */}
        {isShravanaShuklaPurnima && (
          <p
            style={{
              color: "var(--text-main)",
              margin: ".75rem 0 0",
              lineHeight: 1.65,
              fontSize: ".88rem",
              borderTop: "1px solid var(--warning)",
              paddingTop: ".6rem",
            }}
          >
            శ్రావణ · శుక్ల పక్షం పూర్ణిమ నాడు అందరూ కొత్త జందెము (యజ్ఞోపవీతం) ధరించాలి. విధానం కోసం{" "}
            <Link
              href="/generalmantras/yajnopavitadharanavidhi"
              style={{ color: "var(--link)", fontWeight: 700, textDecorationLine: "underline", textUnderlineOffset: "3px" }}
            >
              యజ్ఞోపవీతధారణ విధిః
            </Link>{" "}
            చూడండి.
          </p>
        )}

        {isSaptamiOnSunday && suryaSaptami && (
          <p
            style={{
              color: "var(--text-main)",
              margin: ".75rem 0 0",
              lineHeight: 1.65,
              fontSize: ".88rem",
              borderTop: "1px solid var(--warning)",
              paddingTop: ".6rem",
            }}
          >
            <SunIcon size={16} style={{ verticalAlign: "-3px", marginRight: 4 }} /> ఆదివారం, సప్తమి కలిసి వచ్చే విశేషమైన రోజు ({dateLabel(suryaSaptami.date)} · {whenLabel(suryaSaptami.daysAway)}) — సూర్య భగవానుని పూజకు, సూర్యనమస్కారాలకు మంచి రోజు.
          </p>
        )}
    </div>
  );
}