"use client";

import { useState, useMemo } from "react";
import { calcForDate } from "@/components/PanchangaCard";
import { MASA_SHIVARATRI } from "@/data/festivals";
import { downloadFestivalPoster } from "@/lib/festivalPoster";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface MonthlyHit {
  date: Date;
  daysAway: number;
}

function primaryTithi(tithiStr: string): string {
  const idx = tithiStr.indexOf("తరువాత");
  return idx === -1 ? tithiStr : tithiStr.slice(0, idx);
}

// Check at 4 key points across 24h to avoid missing fast-moving/short tithis
function tithiMatchesOnDate(baseDate: Date, location: LocationProp, checkFn: (p: any) => boolean): boolean {
  const hours = [6, 12, 18, 23]; // Morning, Noon, Evening, Night

  for (const h of hours) {
    try {
      const checkTime = new Date(baseDate);
      checkTime.setHours(h, 0, 0, 0);
      const p: any = calcForDate(checkTime, location?.lat, location?.lng);
      if (checkFn(p)) return true;
    } catch {
      // Continue checking next timeframe
    }
  }
  return false;
}

function findNext12MonthlyOccurrences(location: LocationProp): MonthlyHit[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const results: MonthlyHit[] = [];
  let dayOffset = 0;
  let safetyCounter = 0;

  const isChaturdashiKrishna = (p: any) => {
    if (!p) return false;
    const primary = p.tithi ? primaryTithi(p.tithi) : "";
    const paksha = p.paksha || "";
    return primary.includes("చతుర్దశి") && paksha.includes("కృష్ణ");
  };

  while (results.length < 12 && safetyCounter < 450) {
    const d = new Date(today);
    d.setDate(d.getDate() + dayOffset);

    if (tithiMatchesOnDate(d, location, isChaturdashiKrishna)) {
      results.push({ date: d, daysAway: dayOffset });
      // Skip at least 25 days so it moves directly into the next lunar cycle
      dayOffset += 25;
    } else {
      dayOffset += 1;
    }
    safetyCounter += 1;
  }
  return results;
}

function dateLabel(d: Date) {
  return d.toLocaleDateString("te-IN", { day: "numeric", month: "long", weekday: "short", year: "numeric" });
}

function whenLabel(daysAway: number) {
  if (daysAway === 0) return "ఈరోజే!";
  if (daysAway === 1) return "రేపు";
  return `${daysAway} రోజుల్లో`;
}

export default function MasaShivaratriSection({ location }: { location?: LocationProp }) {
  const [downloadingIdx, setDownloadingIdx] = useState<number | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const occurrences = useMemo(() => findNext12MonthlyOccurrences(location ?? null), [location]);

  const buildPosterInfo = (hit: MonthlyHit) => ({
    festivalName: MASA_SHIVARATRI.name,
    dateLabel: dateLabel(hit.date),
    masaLabel: `ప్రతి నెలా · కృష్ణ పక్షం చతుర్దశి`,
    description: MASA_SHIVARATRI.description,
  });

  const handleDownload = (hit: MonthlyHit, idx: number) => {
    setDownloadingIdx(idx);
    try {
      downloadFestivalPoster(buildPosterInfo(hit), `masashivaratri-${idx + 1}-poster`);
    } finally {
      setTimeout(() => setDownloadingIdx(null), 400);
    }
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    for (let i = 0; i < occurrences.length; i++) {
      downloadFestivalPoster(buildPosterInfo(occurrences[i]), `masashivaratri-${i + 1}-poster`);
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
        మాస శివరాత్రి — రాబోయే 12 నెలలు
      </h2>
      <p style={{ color: "var(--text-muted)", fontSize: ".82rem", margin: "0 0 1rem" }}>
        ప్రతి నెలా కృష్ణ పక్ష చతుర్దశి నాడు జరుపుకునే శివారాధన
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
                {idx + 1}. {dateLabel(hit.date)}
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
    </div>
  );
}