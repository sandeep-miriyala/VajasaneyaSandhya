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
import { calcForDate } from "@/components/PanchangaCard";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface TithiHit {
  date: Date;
  daysAway: number;
  masa: string;
  paksha: string;
}

function findNextTithi(matchStrings: string[], location: LocationProp | undefined, scanDays = 35): TithiHit | null {
  const today = new Date();
  for (let i = 0; i < scanDays; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    try {
      const p: any = calcForDate(d, location?.lat, location?.lng);
      if (p.tithi && matchStrings.some((m) => p.tithi.includes(m))) {
        return { date: d, daysAway: i, masa: p.masa, paksha: p.paksha };
      }
    } catch {
      // skip a bad date rather than crash the whole notice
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
  return `${daysAway} రోజుల్లో`;
}

export default function UpcomingTithiNotices({ location }: { location?: LocationProp }) {
  const purnima = useMemo(() => findNextTithi(["పూర్ణిమ", "పౌర్ణమి"], location), [location]);
  const amavasya = useMemo(() => findNextTithi(["అమావాస్య"], location), [location]);
  const ekadashi = useMemo(() => findNextTithi(["ఏకాదశి"], location), [location]);
  const dashami = useMemo(() => findNextTithi(["దశమి"], location), [location]);
  const saptami = useMemo(() => findNextTithi(["సప్తమి"], location), [location]);

  const isShravanaShuklaPurnima =
    !!purnima && purnima.masa?.includes("శ్రావణ") && purnima.paksha?.includes("శుక్ల");

  // Saptami is traditionally Surya's tithi, and Sunday (ఆదివారం) is
  // Surya's day — when the two coincide it's considered especially
  // auspicious for sun worship. getDay() === 0 is Sunday in JS.
  const isSaptamiOnSunday = !!saptami && saptami.date.getDay() === 0;

  const rows: { icon: string; label: string; hit: TithiHit | null }[] = [
    { icon: "🌕", label: "పూర్ణిమ", hit: purnima },
    { icon: "🌑", label: "అమావాస్య", hit: amavasya },
    { icon: "🌗", label: "ఏకాదశి", hit: ekadashi },
    { icon: "🌘", label: "దశమి", hit: dashami },
    { icon: "🌖", label: "సప్తమి", hit: saptami },
  ];

  const anyHit = rows.some((r) => r.hit);
  if (!anyHit) return null;

  return (
    <section aria-labelledby="tithi-notice-title" className="mb-6">
      <div
        style={{
          background: "var(--warning-bg)",
          border: "1px solid var(--warning)",
          borderRadius: 16,
          padding: "1rem 1.25rem",
        }}
      >
        <h2 id="tithi-notice-title" style={{ color: "var(--warning)", fontWeight: 800, margin: "0 0 .7rem", fontSize: "0.95rem" }}>
          📅 రాబోయే ముఖ్యమైన తిథులు
        </h2>

        <div className="flex flex-col gap-2">
          {rows.map((r) =>
            r.hit ? (
              <div key={r.label} className="flex items-center justify-between" style={{ fontSize: ".88rem" }}>
                <span style={{ color: "var(--text-main)" }}>
                  {r.icon} {r.label} ({r.hit.paksha})
                </span>
                <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>
                  {dateLabel(r.hit.date)} · {whenLabel(r.hit.daysAway)}
                </span>
              </div>
            ) : null
          )}
        </div>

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

        {/* ఆదివారం + సప్తమి కలిసివచ్చే రోజు — సూర్య పూజకు విశేషమైన రోజు. */}
        {isSaptamiOnSunday && (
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
            ☀️ ఆదివారం, సప్తమి కలిసి వచ్చే విశేషమైన రోజు — సూర్య భగవానుని పూజకు, సూర్యనమస్కారాలకు మంచి రోజు.
          </p>
        )}
      </div>
    </section>
  );
}