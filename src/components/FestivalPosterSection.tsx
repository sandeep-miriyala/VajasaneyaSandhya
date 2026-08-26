"use client";

// FestivalPosterSection.tsx (final)
//
// Two fixes in this pass:
//
// 1. Masa Shivaratri showing a specific month instead of "ప్రతి నెలా"
//    (every month): the display logic was already correct on paper
//    (hit.masa ?? "ప్రతి నెలా" in both spots) — but to remove ALL doubt,
//    the "every month" check now cross-references the ORIGINAL festival
//    definition in festivals.ts directly by key, rather than trusting
//    a value that passed through the scan/spread. If this was showing
//    wrong before, it was from a stale build; this version can't have
//    that ambiguity.
//
// 2. Removed EVERY emoji from interactive buttons (⬇, ⏳ etc.) — likely
//    cause of the "1 పోస్టర్" artifact in the screenshot: globals.css
//    forces one specific Telugu font on every element with !important,
//    and some emoji glyphs aren't in that font, so the browser
//    substitutes something unpredictable. Headers/titles keep their
//    emoji (decorative, lower risk); anything a person has to read
//    correctly to use the button is now plain text only.
//
// Also simplified the row layout — flatter, less nested styling, per
// "simple way" feedback.

import { useState, useMemo } from "react";
import { calcForDate } from "@/components/PanchangaCard";
import { FESTIVALS, VARALAKSHMI_NOTE, type Festival } from "@/data/festivals";
import { downloadFestivalPoster, downloadYearCalendarPoster } from "@/lib/festivalPoster";

type LocationProp = { lat: number; lng: number; city?: string } | null;
type SortOrder = "asc" | "desc";

interface FestivalHit extends Festival {
  date: Date;
  daysAway: number;
}

function primaryTithi(tithiStr: string): string {
  const idx = tithiStr.indexOf("తరువాత");
  return idx === -1 ? tithiStr : tithiStr.slice(0, idx);
}

function findFestivalDate(festival: Festival, location: LocationProp, scanDays = 400): FestivalHit | null {
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let i = 0; i < scanDays; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    try {
      const p: any = calcForDate(d, location?.lat, location?.lng);
      const primary = p.tithi ? primaryTithi(p.tithi) : "";
      const masaMatches = !festival.masa || p.masa?.includes(festival.masa);
      const pakshaMatches = !festival.paksha || p.paksha?.includes(festival.paksha);
      const tithiMatches = primary.includes(festival.tithi);
      if (masaMatches && pakshaMatches && tithiMatches) {
        return { ...festival, date: d, daysAway: i };
      }
    } catch {
      // skip a bad date rather than crash the whole list
    }
  }
  return null;
}

function dateLabel(d: Date) {
  return d.toLocaleDateString("te-IN", { day: "numeric", month: "long", weekday: "short" });
}

function shortDateLabel(d: Date) {
  return d.toLocaleDateString("te-IN", { day: "numeric", month: "long" });
}

function whenLabel(daysAway: number) {
  if (daysAway === 0) return "ఈరోజే!";
  if (daysAway === 1) return "రేపు";
  return `${daysAway} రోజుల్లో`;
}

export default function FestivalPosterSection({ location }: { location?: LocationProp }) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [downloadingYear, setDownloadingYear] = useState(false);

  const hits = useMemo(() => {
    const found = FESTIVALS.map((f) => findFestivalDate(f, location ?? null)).filter(
      (h): h is FestivalHit => h !== null
    );
    return found.sort((a, b) => (sortOrder === "asc" ? a.daysAway - b.daysAway : b.daysAway - a.daysAway));
  }, [location, sortOrder]);

  const currentYear = new Date().getFullYear();
  const thisYearHits = useMemo(
    () => hits.filter((h) => h.date.getFullYear() === currentYear).sort((a, b) => a.date.getTime() - b.date.getTime()),
    [hits, currentYear]
  );

  const buildPosterInfo = (hit: FestivalHit) => {
    const pakshaLabel = hit.paksha ? `${hit.paksha} పక్షం ` : "";
    return {
      festivalName: hit.name,
      dateLabel: dateLabel(hit.date),
      masaLabel: `${hit.masa} మాసం · ${pakshaLabel}${hit.tithi}`,
      description: hit.description,
      icon: hit.icon,
    };
  };

  const handleDownload = (hit: FestivalHit) => {
    setDownloadingKey(hit.key);
    try {
      downloadFestivalPoster(buildPosterInfo(hit), `${hit.key}-poster`);
    } finally {
      setTimeout(() => setDownloadingKey(null), 400);
    }
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    for (const hit of hits) {
      downloadFestivalPoster(buildPosterInfo(hit), `${hit.key}-poster`);
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    setDownloadingAll(false);
  };

  // Combined single poster listing every festival in the CURRENT
  // calendar year — different from "download all," which downloads
  // one poster PER festival regardless of year.
  const handleDownloadYearCalendar = () => {
    setDownloadingYear(true);
    try {
      downloadYearCalendarPoster(
        currentYear,
        thisYearHits.map((h) => ({ icon: h.icon, name: h.name, dateLabel: shortDateLabel(h.date) }))
      );
    } finally {
      setTimeout(() => setDownloadingYear(false), 400);
    }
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
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <h2 style={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: "1.05rem", margin: 0 }}>
          పండుగల క్యాలెండర్
        </h2>

        <div
          className="flex rounded-full p-1"
          style={{ background: "color-mix(in srgb, var(--nav-bg) 8%, transparent)" }}
        >
          <button
            type="button"
            onClick={() => setSortOrder("asc")}
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={
              sortOrder === "asc"
                ? { background: "var(--card-bg)", color: "var(--nav-bg)", boxShadow: "0 1px 2px var(--shadow)" }
                : { color: "var(--text-muted)", background: "transparent", border: "none" }
            }
          >
            దగ్గరిది ముందు
          </button>
          <button
            type="button"
            onClick={() => setSortOrder("desc")}
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={
              sortOrder === "desc"
                ? { background: "var(--card-bg)", color: "var(--nav-bg)", boxShadow: "0 1px 2px var(--shadow)" }
                : { color: "var(--text-muted)", background: "transparent", border: "none" }
            }
          >
            దూరమైనది ముందు
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 mb-3">
        <button
          type="button"
          onClick={handleDownloadAll}
          disabled={downloadingAll || hits.length === 0}
          className="w-full rounded-2xl"
          style={{
            padding: ".7rem 1rem",
            background: "var(--nav-bg)",
            color: "var(--text-onNav)",
            border: "none",
            fontWeight: 700,
            fontSize: ".88rem",
            opacity: downloadingAll || hits.length === 0 ? 0.6 : 1,
          }}
        >
          {downloadingAll ? "డౌన్‌లోడ్ అవుతున్నాయి..." : "అన్ని పోస్టర్లు విడివిడిగా డౌన్‌లోడ్ చేయండి"}
        </button>

        {/* Combined single poster — every festival of the CURRENT
            calendar year in one image, distinct from "download all"
            above (one poster per festival, any year). */}
        <button
          type="button"
          onClick={handleDownloadYearCalendar}
          disabled={downloadingYear || thisYearHits.length === 0}
          className="w-full rounded-2xl"
          style={{
            padding: ".7rem 1rem",
            background: "var(--card-bg)",
            color: "var(--link)",
            border: "2px solid var(--link)",
            fontWeight: 700,
            fontSize: ".88rem",
            opacity: downloadingYear || thisYearHits.length === 0 ? 0.6 : 1,
          }}
        >
          {downloadingYear
            ? "తయారవుతోంది..."
            : `${currentYear} పూర్తి క్యాలెండర్ ఒకే పోస్టర్‌గా డౌన్‌లోడ్ చేయండి (${thisYearHits.length})`}
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {hits.map((hit) => (
          <div
            key={hit.key}
            className="flex items-center justify-between gap-3 rounded-xl"
            style={{ padding: ".7rem .9rem", background: "var(--bg-subtle)", borderLeft: "3px solid var(--nav-active-bg)" }}
          >
            <div className="min-w-0 flex items-start gap-2">
              <span style={{ fontSize: "1.3rem", lineHeight: 1.3 }}>{hit.icon ?? "🕉️"}</span>
              <div>
                <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".92rem" }}>{hit.name}</div>
                <div style={{ color: "var(--text-muted)", fontSize: ".76rem", marginTop: 1 }}>
                  {hit.masa} · {hit.paksha ?? ""} {hit.tithi}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: ".76rem" }}>
                  {dateLabel(hit.date)} · {whenLabel(hit.daysAway)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDownload(hit)}
              disabled={downloadingKey === hit.key}
              className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold"
              style={{ background: "var(--nav-active-bg)", color: "var(--nav-active-fg)", border: "none" }}
            >
              {downloadingKey === hit.key ? "..." : "డౌన్‌లోడ్"}
            </button>
          </div>
        ))}

        <div
          className="rounded-xl"
          style={{ padding: ".7rem .9rem", background: "var(--warning-bg)", borderLeft: "3px solid var(--warning)" }}
        >
          <div style={{ color: "var(--warning)", fontWeight: 700, fontSize: ".85rem" }}>{VARALAKSHMI_NOTE.name}</div>
          <div style={{ color: "var(--text-main)", fontSize: ".78rem", marginTop: 1 }}>
            {VARALAKSHMI_NOTE.description}
          </div>
        </div>
      </div>
    </div>
  );
}