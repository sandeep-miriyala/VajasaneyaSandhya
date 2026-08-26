"use client";

// FestivalPosterSection.tsx
//
// Shows all festivals from festivals.ts, each with its computed
// upcoming date (via the SAME scanning approach already proven in
// UpcomingTithiNotices.tsx — primaryTithi() extraction for compound
// tithi strings, noon-normalized dates), sortable ascending/descending
// by days-away, with a one-tap poster download per festival using the
// simple canvas-based generator (works on every device, no libraries).

import { useState, useMemo } from "react";
import { calcForDate } from "@/components/PanchangaCard";
import { FESTIVALS, VARALAKSHMI_NOTE, type Festival } from "@/data/festivals";
import { downloadFestivalPoster } from "@/lib/festivalPoster";

type LocationProp = { lat: number; lng: number; city?: string } | null;
type SortOrder = "asc" | "desc";

interface FestivalHit extends Festival {
  date: Date;
  daysAway: number;
}

// Same primaryTithi() extraction as UpcomingTithiNotices — calcForDate's
// tithi field can be a compound string ("X వరకు తరువాత Y") when the
// tithi changes partway through the day; only the portion before
// "తరువాత" reflects the primary/sunrise tithi the day is named after.
function primaryTithi(tithiStr: string): string {
  const idx = tithiStr.indexOf("తరువాత");
  return idx === -1 ? tithiStr : tithiStr.slice(0, idx);
}

function findFestivalDate(festival: Festival, location: LocationProp, scanDays = 400): FestivalHit | null {
  const today = new Date();
  today.setHours(12, 0, 0, 0); // fixed reference time — see UpcomingTithiNotices for why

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
  return d.toLocaleDateString("te-IN", { weekday: "long", day: "numeric", month: "long" });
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

  const hits = useMemo(() => {
    const found = FESTIVALS.map((f) => findFestivalDate(f, location ?? null)).filter(
      (h): h is FestivalHit => h !== null
    );
    return found.sort((a, b) => (sortOrder === "asc" ? a.daysAway - b.daysAway : b.daysAway - a.daysAway));
  }, [location, sortOrder]);

  const handleDownload = (hit: FestivalHit) => {
    setDownloadingKey(hit.key);
    try {
      const pakshaLabel = hit.paksha ? `${hit.paksha} పక్షం ` : "";
      downloadFestivalPoster(
        {
          festivalName: hit.name,
          dateLabel: dateLabel(hit.date),
          masaLabel: hit.masa ? `${hit.masa} మాసం · ${pakshaLabel}${hit.tithi}` : `ప్రతి నెలా · ${pakshaLabel}${hit.tithi}`,
          description: hit.description,
        },
        `${hit.key}-poster`
      );
    } finally {
      // Brief delay so the button shows a "తయారవుతోంది" state even on
      // a fast device — canvas drawing is near-instant, but instant
      // feedback with no visible state change can read as "did nothing."
      setTimeout(() => setDownloadingKey(null), 400);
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
          🎊 పండుగల క్యాలెండర్
        </h2>

        {/* Ascending/descending toggle */}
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
            ↑ దగ్గరిది ముందు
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
            ↓ దూరమైనది ముందు
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {hits.map((hit) => (
          <div
            key={hit.key}
            className="flex items-center justify-between gap-3 rounded-2xl"
            style={{ padding: ".85rem 1rem", background: "var(--bg-subtle)", border: "1px solid var(--border-color)" }}
          >
            <div className="min-w-0">
              <div style={{ color: "var(--text-main)", fontWeight: 700, fontSize: ".95rem" }}>{hit.name}</div>
              <div style={{ color: "var(--text-muted)", fontSize: ".78rem", marginTop: 2 }}>
                {hit.masa ?? "ప్రతి నెలా"} · {hit.paksha ?? ""} {hit.tithi} — {dateLabel(hit.date)} · {whenLabel(hit.daysAway)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDownload(hit)}
              disabled={downloadingKey === hit.key}
              className="shrink-0 rounded-full px-3.5 py-2 text-xs font-bold"
              style={{ background: "var(--nav-active-bg)", color: "var(--nav-active-fg)", border: "none" }}
            >
              {downloadingKey === hit.key ? "..." : "⬇ పోస్టర్"}
            </button>
          </div>
        ))}

        {/* Varalakshmi Vratam — weekday rule, not a tithi, shown as a
            plain informational note rather than a computed/downloadable
            date since it can't be found by the tithi scanner above. */}
        <div
          className="rounded-2xl"
          style={{ padding: ".85rem 1rem", background: "var(--warning-bg)", border: "1px solid var(--warning)" }}
        >
          <div style={{ color: "var(--warning)", fontWeight: 700, fontSize: ".9rem" }}>{VARALAKSHMI_NOTE.name}</div>
          <div style={{ color: "var(--text-main)", fontSize: ".8rem", marginTop: 2 }}>
            {VARALAKSHMI_NOTE.description}
          </div>
        </div>
      </div>
    </div>
  );
}