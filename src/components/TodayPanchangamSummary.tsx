"use client";

// TodayPanchangamSummary.tsx
//
// A short, glanceable panchangam card for the LANDING PAGE — not
// hidden behind a tab click. Reuses calcForDate (now exported from
// PanchangaCard.tsx) instead of recomputing anything, so this card and
// the full PanchangaCalendar tab can never disagree with each other.
//
// Intentionally shows only 5 things: వారం+తేదీ, తిథి, నక్షత్రం,
// సూర్యోదయం/అస్తమయం, రాహుకాలం — everything else (యోగం, కరణం, వర్జ్యము,
// అమృతకాలం, రాశులు, full calendar) stays in the "క్యాలెండర్" tab inside
// TabsSection, where PanchangaCalendar already renders it in full.

import { calcForDate } from "@/components/PanchangaCard";

type LocationProp = { lat: number; lng: number; city?: string } | null;

export default function TodayPanchangamSummary({ location }: { location?: LocationProp }) {
  const now = new Date();
  const p = calcForDate(now, location?.lat, location?.lng);

  return (
    <section aria-labelledby="today-panchangam-title" className="mb-6">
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
          <div>
            <h2
              id="today-panchangam-title"
              style={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: "1.05rem", margin: 0 }}
            >
              🗓️ ఈరోజు పంచాంగం
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: ".82rem", margin: ".15rem 0 0" }}>
              {now.toLocaleDateString("te-IN", { weekday: "long", day: "numeric", month: "long" })}
              {location?.city ? ` · 📍 ${location.city}` : ""}
            </p>
          </div>
          <span
            style={{
              background: "var(--nav-active-bg)",
              color: "var(--nav-active-fg)",
              borderRadius: 999,
              padding: ".3rem .75rem",
              fontSize: ".78rem",
              fontWeight: 700,
            }}
          >
            {p.masa} · {p.paksha}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <SummaryTile label="తిథి" value={p.tithi} />
          <SummaryTile label="నక్షత్రం" value={p.nak} />
          <SummaryTile label="సూర్యోదయం" value={p.sunrise} icon="🌅" />
          <SummaryTile label="సూర్యాస్తమయం" value={p.sunset} icon="🌇" />
        </div>

        <div
          className="mt-2.5 flex items-center justify-between rounded-xl px-3.5 py-2.5"
          style={{ background: "var(--error-bg)", border: "1px solid var(--error)" }}
        >
          <span style={{ color: "var(--error)", fontWeight: 700, fontSize: ".85rem" }}>⚠ రాహుకాలము</span>
          <span style={{ color: "var(--error)", fontWeight: 600, fontSize: ".85rem" }}>{p.rahuKaal}</span>
        </div>

        <p style={{ color: "var(--text-muted)", fontSize: ".72rem", margin: ".7rem 0 0", textAlign: "center" }}>
          పూర్తి వివరాలు — యోగం, కరణం, వర్జ్యము, రాశులు, అమృతకాలం, క్యాలెండర్ — "క్యాలెండర్" ట్యాబ్‌లో చూడండి.
        </p>
      </div>
    </section>
  );
}

function SummaryTile({ label, value, icon }: { label: string; value: string; icon?: string }) {
  return (
    <div
      style={{
        background: "var(--bg-subtle)",
        borderRadius: 12,
        padding: ".55rem .7rem",
      }}
    >
      <div style={{ color: "var(--text-muted)", fontSize: ".7rem", fontWeight: 700 }}>
        {icon ? `${icon} ` : ""}
        {label}
      </div>
      <div style={{ color: "var(--text-main)", fontWeight: 800, fontSize: ".95rem", marginTop: 2 }}>{value}</div>
    </div>
  );
}