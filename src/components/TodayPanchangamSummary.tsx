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
import type React from "react";
import { CalendarIcon, SunriseIcon, SunsetIcon, AlertIcon, MapIcon } from "@yuktishaalaa/yuktai/icons";

type LocationProp = { lat: number; lng: number; city?: string } | null;

export default function TodayPanchangamSummary({ location }: { location?: LocationProp }) {
  const now = new Date();
  const p = calcForDate(now, location?.lat, location?.lng);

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
          <div>
            <h2
              id="today-panchangam-title"
              style={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: "1.05rem", margin: 0 }}
            >
              <CalendarIcon size={18} style={{ verticalAlign: "-3px", marginRight: 6 }} />
              ఈరోజు పంచాంగం
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: ".82rem", margin: ".15rem 0 0" }}>
              {now.toLocaleDateString("te-IN", { weekday: "long", day: "numeric", month: "long" })}
              {location?.city ? <> · <MapIcon size={13} style={{ verticalAlign: "-2px" }} /> {location.city}</> : null}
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
          <SummaryTile label="సూర్యోదయం" value={p.sunrise} Icon={SunriseIcon} />
          <SummaryTile label="సూర్యాస్తమయం" value={p.sunset} Icon={SunsetIcon} />
        </div>

        <div
          className="mt-2.5 flex items-center justify-between rounded-xl px-3.5 py-2.5"
          style={{ background: "var(--error-bg)", border: "1px solid var(--error)" }}
        >
          <span style={{ color: "var(--error)", fontWeight: 700, fontSize: ".85rem", display: "inline-flex", alignItems: "center", gap: 6 }}><AlertIcon size={15} /> రాహుకాలము</span>
          <span style={{ color: "var(--error)", fontWeight: 600, fontSize: ".85rem" }}>{p.rahuKaal}</span>
        </div>

        <p style={{ margin: ".8rem 0 0", textAlign: "center" }}>
          <a href="/panchangamu" style={{ color: "var(--link)", fontWeight: 700, fontSize: ".85rem" }}>
            పూర్తి పంచాంగం: యోగం, కరణం, వర్జ్యం, అమృతకాలం →
          </a>
        </p>
    </div>
  );
}

function SummaryTile({ label, value, Icon }: { label: string; value: string; Icon?: React.ComponentType<{ size?: number; style?: React.CSSProperties }> }) {
  return (
    <div
      style={{
        background: "var(--bg-subtle)",
        borderRadius: 12,
        padding: ".55rem .7rem",
      }}
    >
      <div style={{ color: "var(--text-muted)", fontSize: ".7rem", fontWeight: 700 }}>
        {Icon ? <Icon size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} /> : null}
        {label}
      </div>
      <div style={{ color: "var(--text-main)", fontWeight: 800, fontSize: ".95rem", marginTop: 2 }}>{value}</div>
    </div>
  );
}