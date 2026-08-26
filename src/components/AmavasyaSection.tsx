"use client";

// AmavasyaSection.tsx
//
// Same treatment as PurnimaSection/MasaShivaratriSection — Amavasya
// recurs every lunar month, so this shows the next 12 occurrences with
// the same dual-check (morning + evening) scanning to guard against
// kshaya tithis. Preserves the pitru tarpanam link from
// UpcomingTithiNotices.tsx on every row, since that ritual applies to
// every Amavasya, not just a special-case month.

import { useState, useMemo } from "react";
import Link from "next/link";
import { calcForDate } from "@/components/PanchangaCard";
import { downloadFestivalPoster } from "@/lib/festivalPoster";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface MonthlyHit {
  date: Date;
  daysAway: number;
  masa: string;
}

function primaryTithi(tithiStr: string): string {
  const idx = tithiStr.indexOf("తరువాత");
  return idx === -1 ? tithiStr : tithiStr.slice(0, idx);
}

function tithiCheckOnDate(
  baseDate: Date,
  location: LocationProp,
  checkFn: (p: any) => boolean
): { matched: boolean; masa?: string } {
  const morning = new Date(baseDate);
  morning.setHours(6, 0, 0, 0);
  const evening = new Date(baseDate);
  evening.setHours(20, 0, 0, 0);

  for (const t of [morning, evening]) {
    try {
      const p: any = calcForDate(t, location?.lat, location?.lng);
      if (checkFn(p)) return { matched: true, masa: p.masa };
    } catch {
      // try the other check time
    }
  }
  return { matched: false };
}

function findNext12MonthlyOccurrences(location: LocationProp): MonthlyHit[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const results: MonthlyHit[] = [];
  let dayOffset = 0;
  let safetyCounter = 0;

  const isAmavasya = (p: any) => {
    const primary = p.tithi ? primaryTithi(p.tithi) : "";
    return primary.includes("అమావాస్య");
  };

  while (results.length < 12 && safetyCounter < 500) {
    const d = new Date(today);
    d.setDate(d.getDate() + dayOffset);

    const result = tithiCheckOnDate(d, location, isAmavasya);
    if (result.matched) {
      results.push({ date: d, daysAway: dayOffset, masa: result.masa || "" });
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

export default function AmavasyaSection({ location }: { location?: LocationProp }) {
  const [downloadingIdx, setDownloadingIdx] = useState<number | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const occurrences = useMemo(() => findNext12MonthlyOccurrences(location ?? null), [location]);

  const buildPosterInfo = (hit: MonthlyHit) => ({
    festivalName: "అమావాస్య",
    dateLabel: dateLabel(hit.date),
    masaLabel: `${hit.masa} మాసం · అమావాస్య`,
    description: "పితృతర్పణం చేయవలసిన రోజు",
    icon: "🌑",
  });

  const handleDownload = (hit: MonthlyHit, idx: number) => {
    setDownloadingIdx(idx);
    try {
      downloadFestivalPoster(buildPosterInfo(hit), `amavasya-${idx + 1}-poster`);
    } finally {
      setTimeout(() => setDownloadingIdx(null), 400);
    }
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    for (let i = 0; i < occurrences.length; i++) {
      downloadFestivalPoster(buildPosterInfo(occurrences[i]), `amavasya-${i + 1}-poster`);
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
        🌑 అమావాస్య — రాబోయే 12 నెలలు
      </h2>
      <p style={{ color: "var(--text-muted)", fontSize: ".82rem", margin: "0 0 1rem" }}>
        ప్రతి నెలా వచ్చే అమావాస్య తిథి — పితృతర్పణం చేయవలసిన రోజు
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
        {occurrences.map((hit, idx) => (
          <div
            key={idx}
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
        ))}
      </div>

      <p style={{ color: "var(--text-main)", fontSize: ".8rem", lineHeight: 1.6, margin: "1rem 0 0" }}>
        అమావాస్య నాడు పితృతర్పణం చేయవలెను. విధానం కోసం{" "}
        <Link
          href="/generalmantras/amavasyamahalayapitrutarpanam"
          style={{ color: "var(--link)", fontWeight: 700, textDecorationLine: "underline" }}
        >
          అమావాస్య పితృతర్పణం
        </Link>{" "}
        చూడండి.
      </p>
    </div>
  );
}