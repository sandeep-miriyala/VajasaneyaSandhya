"use client";

import { useState, useMemo } from "react";
import { calcForDate } from "@/components/PanchangaCard";
import { FESTIVALS, Festival } from "@/data/festivals";
import { downloadFestivalPoster } from "@/lib/festivalPoster";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface MonthlyHit {
  date: Date;
  daysAway: number;
  masa?: string;
  paksha?: string;
  festivalInfo?: Festival;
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

// Map Panchanga Masa & Paksha to specific Ekadashi from FESTIVALS array
function getEkadashiFestival(masa?: string, paksha?: string): Festival | undefined {
  if (!masa || !paksha) return undefined;
  
  return FESTIVALS.find(
    (f) =>
      f.tithi === "ఏకాదశి" &&
      f.masa &&
      masa.includes(f.masa) &&
      f.paksha === paksha
  );
}

function findNext24EkadashiOccurrences(location: LocationProp): MonthlyHit[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const results: MonthlyHit[] = [];
  let dayOffset = 0;
  let safetyCounter = 0;

  const getPanchanga = (d: Date) => {
    try {
      const morning = new Date(d);
      morning.setHours(6, 0, 0, 0);
      return calcForDate(morning, location?.lat, location?.lng);
    } catch {
      return null;
    }
  };

  const isEkadashi = (p: any) => {
    if (!p) return false;
    const primary = p.tithi ? primaryTithi(p.tithi) : "";
    return primary.includes("ఏకాదశి");
  };

  // Fetching next 24 Ekadashis (covering ~12 months: 2 per month)
  while (results.length < 24 && safetyCounter < 450) {
    const d = new Date(today);
    d.setDate(d.getDate() + dayOffset);

    if (tithiMatchesOnDate(d, location, isEkadashi)) {
      const p: any = getPanchanga(d);
      const masa = p?.masa || "";
      const paksha = p?.paksha?.includes("శుక్ల")
        ? "శుక్ల"
        : p?.paksha?.includes("కృష్ణ")
        ? "కృష్ణ"
        : "";

      const festival = getEkadashiFestival(masa, paksha);

      results.push({
        date: d,
        daysAway: dayOffset,
        masa,
        paksha,
        festivalInfo: festival,
      });
      // Skip at least 11 days to jump to next fortnight's Ekadashi
      dayOffset += 11;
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

export default function EkadashiSection({
  location,
  selectedMasa = "ALL",
}: {
  location?: LocationProp;
  selectedMasa?: string;
}) {
  const [downloadingIdx, setDownloadingIdx] = useState<number | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const allOccurrences = useMemo(() => findNext24EkadashiOccurrences(location ?? null), [location]);

  // Filter occurrences based on selected Masa dropdown
  const occurrences = useMemo(() => {
    if (selectedMasa === "ALL") return allOccurrences;
    return allOccurrences.filter((hit) => hit.masa?.includes(selectedMasa));
  }, [allOccurrences, selectedMasa]);

  const buildPosterInfo = (hit: MonthlyHit) => ({
    festivalName: hit.festivalInfo?.name || "ఏకాదశి వ్రతం",
    dateLabel: dateLabel(hit.date),
    masaLabel: `${hit.masa ? hit.masa + " మాసం · " : ""}${hit.paksha ? hit.paksha + " పక్షం · " : ""}ఏకాదశి`,
    description: hit.festivalInfo?.description || "శ్రీ మహా విష్ణువును ఆరాధించే పవిత్ర ఏకాదశి వ్రతం",
  });

  const handleDownload = (hit: MonthlyHit, idx: number) => {
    setDownloadingIdx(idx);
    try {
      downloadFestivalPoster(buildPosterInfo(hit), `ekadashi-${idx + 1}-poster`);
    } finally {
      setTimeout(() => setDownloadingIdx(null), 400);
    }
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    for (let i = 0; i < occurrences.length; i++) {
      downloadFestivalPoster(buildPosterInfo(occurrences[i]), `ekadashi-${i + 1}-poster`);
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
        ఏకాదశి వ్రతాలు — రాబోయే వివరాలు
      </h2>
      <p style={{ color: "var(--text-muted)", fontSize: ".82rem", margin: "0 0 1rem" }}>
        నెలకు రెండుసార్లు (శుక్ల/కృష్ణ పక్షం) వచ్చే శ్రీ మహావిష్ణువుకు ప్రీతిపాత్రమైన ఏకాదశి వ్రత తేదీలు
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
        {downloadingAll ? "డౌన్‌లోడ్ అవుతున్నాయి..." : "అన్ని పోస్టర్లు డౌన్‌లోడ్ చేయండి"}
      </button>

      {occurrences.length === 0 ? (
        <div className="text-center py-6" style={{ color: "var(--text-muted)", fontSize: ".88rem" }}>
          ఎంచుకున్న మాసంలో ఏకాదశి వివరాలు లభించలేదు.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {occurrences.map((hit, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 rounded-xl"
              style={{
                padding: ".7rem .9rem",
                background: "var(--bg-subtle)",
                borderLeft: "3px solid var(--nav-active-bg)",
              }}
            >
              <div className="min-w-0">
                <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".9rem" }}>
                  {idx + 1}. {hit.festivalInfo?.name || "ఏకాదశి"} — {dateLabel(hit.date)}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: ".76rem" }}>
                  {hit.masa ? `${hit.masa} మాసం (${hit.paksha || ""} పక్షం) • ` : ""}
                  {whenLabel(hit.daysAway)}
                </div>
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
      )}
    </div>
  );
}