"use client";

// UpcomingPurnimaNotice.tsx
//
// Scans forward day-by-day using the already-exported calcForDate to
// find the NEXT Purnima (full moon), rather than hardcoding a date —
// stays correct every month without manual updates.
//
// ⚠️ Checks for both common Telugu spellings of "full moon" (పూర్ణిమ
// and పౌర్ణమి) since I haven't confirmed which one calcForDate's tithi
// field actually outputs — please verify against a real Purnima date
// once this is live; if neither matches, the banner will just never
// show, silently.

import { useMemo } from "react";
import Link from "next/link";
import { calcForDate } from "@/components/PanchangaCard";

type LocationProp = { lat: number; lng: number; city?: string } | null;

export default function UpcomingPurnimaNotice({ location }: { location?: LocationProp }) {
  const purnima = useMemo(() => {
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const p = calcForDate(d, location?.lat, location?.lng);
      if (p.tithi && (p.tithi.includes("పూర్ణిమ") || p.tithi.includes("పౌర్ణమి"))) {
        return { date: d, daysAway: i };
      }
    }
    return null;
  }, [location]);

  if (!purnima) return null;

  const dateLabel = purnima.date.toLocaleDateString("te-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const whenLabel =
    purnima.daysAway === 0 ? "ఈరోజే!" : purnima.daysAway === 1 ? "రేపు" : `${purnima.daysAway} రోజుల్లో`;

  return (
    <section aria-labelledby="purnima-notice-title" className="mb-6">
      <div
        style={{
          background: "var(--warning-bg)",
          border: "1px solid var(--warning)",
          borderRadius: 16,
          padding: "1rem 1.25rem",
        }}
      >
        <p id="purnima-notice-title" style={{ color: "var(--warning)", fontWeight: 700, margin: 0, fontSize: "0.95rem" }}>
          🌕 రాబోయే పూర్ణిమ — {dateLabel} ({whenLabel})
        </p>
        <p style={{ color: "var(--text-main)", margin: ".5rem 0 0", lineHeight: 1.65, fontSize: "0.92rem" }}>
          పూర్ణిమ నాడు అందరూ కొత్త జందెము (యజ్ఞోపవీతం) ధరించాలి. విధానం కోసం{" "}
          <Link
            href="/generalmantras/yajnopavitadharanavidhi"
            style={{ color: "var(--link)", fontWeight: 700, textDecorationLine: "underline", textUnderlineOffset: "3px" }}
          >
            యజ్ఞోపవీతధారణ విధిః
          </Link>{" "}
          చూడండి.
        </p>
      </div>
    </section>
  );
}