"use client";

// PurnimaSection.tsx
//
// Purnima recurs every lunar month, same as Masa Shivaratri — this
// shows the next 12 occurrences instead of just one. Uses the same
// dual-check (morning + evening) scanning as MasaShivaratriSection to
// guard against kshaya tithis (a real astronomical case where a short
// tithi can fail to appear at a single fixed check-time on any day).
//
// Preserves the Shravana+Shukla special note (జందెము ధారణ) from
// UpcomingTithiNotices.tsx — whichever of the 12 rows happens to be
// Shravana gets that note attached, so this doesn't lose the context
// the single-occurrence version already had.

import { useState, useMemo } from "react";
import Link from "next/link";
import { calcForDate } from "@/components/PanchangaCard";
import { downloadFestivalPoster } from "@/lib/festivalPoster";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface MonthlyHit {
  date: Date;
  daysAway: number;
  masa: string;
  paksha: string;
}

function primaryTithi(tithiStr: string): string {
  const idx = tithiStr.indexOf("తరువాత");
  return idx === -1 ? tithiStr : tithiStr.slice(0, idx);
}

function tithiCheckOnDate(
  baseDate: Date,
  location: LocationProp,
  checkFn: (p: any) => boolean
): { matched: boolean; masa?: string; paksha?: string } {
  const morning = new Date(baseDate);
  morning.setHours(6, 0, 0, 0);
  const evening = new Date(baseDate);
  evening.setHours(20, 0, 0, 0);

  for (const t of [morning, evening]) {
    try {
      const p: any = calcForDate(t, location?.lat, location?.lng);
      if (checkFn(p)) return { matched: true, masa: p.masa, paksha: p.paksha };
    } catch {
      // try the other check time
    }
  }
  return { matched: false };
}

function findNext12MonthlyOccurrences(
  location: LocationProp,
  matchStrings: string[]
): MonthlyHit[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const results: MonthlyHit[] = [];
  let dayOffset = 0;
  let safetyCounter = 0;

  const isMatch = (p: any) => {
    const primary = p.tithi ? primaryTithi(p.tithi) : "";
    return matchStrings.some((m) => primary.includes(m));
  };

  while (results.length < 12 && safetyCounter < 500) {
    const d = new Date(today);
    d.setDate(d.getDate() + dayOffset);

    const result = tithiCheckOnDate(d, location, isMatch);
    if (result.matched) {
      results.push({ date: d, daysAway: dayOffset, masa: result.masa || "", paksha: result.paksha || "" });
      dayOffset += 2;
    } else {
      dayOffset += 1;
    }
    safetyCounter += 1;
  }
  return results;
}

function dateLabel(d: Date) {
  return d.toLocaleDateString("te-IN", { day: "numeric", month: "long", weekday: "short" });
}

function whenLabel(daysAway: number) {
  if (daysAway === 0) return "ఈరోజే!";
  if (daysAway === 1) return "రేపు";
  return `${daysAway} రోజుల్లో`;
}

export default function PurnimaSection({ location }: { location?: LocationProp }) {
  const [downloadingIdx, setDownloadingIdx] = useState<number | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const occurrences = useMemo(
    () => findNext12MonthlyOccurrences(location ?? null, ["పూర్ణిమ", "పౌర్ణమి"]),
    [location]
  );

  const buildPosterInfo = (hit: MonthlyHit) => ({
    festivalName: "పూర్ణిమ",
    dateLabel: dateLabel(hit.date),
    masaLabel: `${hit.masa} మాసం · పూర్ణిమ`,
    description: `${hit.masa} మాస పూర్ణిమ`,
    icon: "🌕",
  });

  const handleDownload = (hit: MonthlyHit, idx: number) => {
    setDownloadingIdx(idx);
    try {
      downloadFestivalPoster(buildPosterInfo(hit), `purnima-${idx + 1}-poster`);
    } finally {
      setTimeout(() => setDownloadingIdx(null), 400);
    }
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    for (let i = 0; i < occurrences.length; i++) {
      downloadFestivalPoster(buildPosterInfo(occurrences[i]), `purnima-${i + 1}-poster`);
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    setDownloadingAll(false);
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
        🌕 పూర్ణిమ — రాబోయే 12 నెలలు
      </h2>
      <p style={{ color: "var(--text-muted)", fontSize: ".82rem", margin: "0 0 1rem" }}>
        ప్రతి నెలా వచ్చే పూర్ణిమ తిథి
      </p>

      <button
        type="button"
        onClick={handleDownloadAll}
        disabled={downloadingAll || occurrences.length === 0}
        className="w-full rounded-2xl mb-3"
        style={{
          padding: ".7rem 1rem",
          background: "var(--nav-bg)",
          color: "var(--text-onNav)",
          border: "none",
          fontWeight: 700,
          fontSize: ".88rem",
          opacity: downloadingAll || occurrences.length === 0 ? 0.6 : 1,
        }}
      >
        {downloadingAll ? "డౌన్‌లోడ్ అవుతున్నాయి..." : "అన్ని 12 పోస్టర్లు డౌన్‌లోడ్ చేయండి"}
      </button>

      <div className="flex flex-col gap-2">
        {occurrences.map((hit, idx) => {
          const isShravanaShukla = hit.masa?.includes("శ్రావణ") && hit.paksha?.includes("శుక్ల");
          return (
            <div key={idx}>
              <div
                className="flex items-center justify-between gap-3 rounded-xl"
                style={{ padding: ".7rem .9rem", background: "var(--bg-subtle)", borderLeft: "3px solid var(--nav-active-bg)" }}
              >
                <div className="min-w-0">
                  <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".9rem" }}>
                    {idx + 1}. {hit.masa} మాసం — {dateLabel(hit.date)}
                  </div>
                  <div style={{ color: "var(--text-muted)", fontSize: ".76rem" }}>{whenLabel(hit.daysAway)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownload(hit, idx)}
                  disabled={downloadingIdx === idx}
                  className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold"
                  style={{ background: "var(--nav-active-bg)", color: "var(--nav-active-fg)", border: "none" }}
                >
                  {downloadingIdx === idx ? "..." : "డౌన్‌లోడ్"}
                </button>
              </div>

              {/* Preserved from UpcomingTithiNotices — Shravana Shukla
                  Purnima's jandhyam-wearing note, attached to whichever
                  row it applies to. */}
              {isShravanaShukla && (
                <p
                  style={{
                    color: "var(--text-main)",
                    fontSize: ".8rem",
                    lineHeight: 1.6,
                    margin: ".4rem 0 0",
                    padding: ".5rem .7rem",
                    background: "var(--warning-bg)",
                    border: "1px solid var(--warning)",
                    borderRadius: 10,
                  }}
                >
                  🙏 శ్రావణ శుక్ల పూర్ణిమ నాడు అందరూ కొత్త జందెము ధరించాలి —{" "}
                  <Link
                    href="/generalmantras/yajnopavitadharanavidhi"
                    style={{ color: "var(--link)", fontWeight: 700, textDecorationLine: "underline" }}
                  >
                    యజ్ఞోపవీతధారణ విధిః
                  </Link>{" "}
                  చూడండి.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}