"use client";

// LandingRadioHub.tsx
//
// One "listening hub" section for the home page, with a segmented
// toggle between the two radios that already exist in the app:
//   📻 వేద మంత్రాలు  → VedhaMantraRadio (unchanged, already built)
//   📖 గీతా శ్లోకాలు  → SwaramalaRadio, fed with REAL chapter data via
//                        the same /api/geeta/${chapterKey} endpoint
//                        GeetaReader.tsx already uses — not a mock.
//
// Why a toggle instead of two stacked always-open players: the user
// asked for "end user choose two radios" — a toggle is an actual
// choice (one thing playing/visible at a time), whereas two stacked
// ShowHideSections would just be two separate always-open blocks,
// which isn't really a "choice" and doubles the vertical space on
// what's already a fairly long landing page.

import { useEffect, useState } from "react";
import VedhaMantraRadio from "@/components/VedhaMantraRadio";
import SwaramalaRadio from "@/components/radio/SwaramalaRadio";
import type { GeetaChapterResponse } from "@/types/geeta";

const CHAPTER_COUNT = 12;

type RadioType = "vedha" | "geeta";

export default function LandingRadioHub({
  radioSuggestion,
}: {
  radioSuggestion: { icon: string; label: string };
}) {
  const [radioType, setRadioType] = useState<RadioType>("vedha");
  const [chapterKey, setChapterKey] = useState("chapter1");
  const [chapterData, setChapterData] = useState<GeetaChapterResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only fetch Geeta chapter data once the person actually switches to
  // the Geeta tab — no point loading it if they only ever want the
  // mantra radio.
  useEffect(() => {
    if (radioType !== "geeta") return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/geeta/${chapterKey}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data?.error || "అధ్యాయాన్ని లోడ్ చేయడంలో సమస్య వచ్చింది.");
        }
        if (!cancelled) setChapterData(data as GeetaChapterResponse);
      } catch (err) {
        if (!cancelled) {
          setChapterData(null);
          setError(err instanceof Error ? err.message : "అధ్యాయాన్ని లోడ్ చేయడంలో సమస్య వచ్చింది.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [radioType, chapterKey]);

  return (
    <div>
      {/* ── Segmented toggle — same pill pattern already used for the
          "మీవి" and Yagnavalkya/important-persons toggles elsewhere
          in the app, so it doesn't introduce a new visual language. ── */}
      <div
        className="flex justify-center gap-1 mb-4 rounded-full p-1 max-w-md mx-auto"
        style={{ background: "color-mix(in srgb, var(--nav-bg) 8%, transparent)" }}
      >
        <button
          type="button"
          onClick={() => setRadioType("vedha")}
          aria-pressed={radioType === "vedha"}
          className="flex-1 rounded-full px-3 py-2 text-sm font-semibold transition"
          style={
            radioType === "vedha"
              ? { background: "var(--card-bg)", color: "var(--nav-bg)", boxShadow: "0 1px 2px var(--shadow)" }
              : { color: "var(--text-muted)", background: "transparent", border: "none" }
          }
        >
          📻 వేద మంత్రాలు
        </button>
        <button
          type="button"
          onClick={() => setRadioType("geeta")}
          aria-pressed={radioType === "geeta"}
          className="flex-1 rounded-full px-3 py-2 text-sm font-semibold transition"
          style={
            radioType === "geeta"
              ? { background: "var(--card-bg)", color: "var(--nav-bg)", boxShadow: "0 1px 2px var(--shadow)" }
              : { color: "var(--text-muted)", background: "transparent", border: "none" }
          }
        >
          📖 గీతా శ్లోకాలు
        </button>
      </div>

      {/* ── వేద మంత్రాలు ── */}
      {radioType === "vedha" && (
        <div>
          <p
            className="text-center text-sm mb-2"
            style={{ color: "var(--text-muted)" }}
          >
            {radioSuggestion.icon} {radioSuggestion.label}
          </p>
          <VedhaMantraRadio />
        </div>
      )}

      {/* ── గీతా శ్లోకాలు ── */}
      {radioType === "geeta" && (
        <div>
          <div className="flex justify-center mb-3">
            <select
              value={chapterKey}
              onChange={(e) => setChapterKey(e.target.value)}
              aria-label="అధ్యాయం ఎంచుకోండి"
              style={{
                background: "var(--input-bg)",
                color: "var(--text-main)",
                border: "1.5px solid var(--border-color)",
                borderRadius: 10,
                padding: ".4rem .7rem",
                fontSize: ".85rem",
                fontWeight: 600,
              }}
            >
              {Array.from({ length: CHAPTER_COUNT }, (_, i) => i + 1).map((n) => (
                <option key={n} value={`chapter${n}`}>
                  అధ్యాయము {n}
                </option>
              ))}
            </select>
          </div>

          {loading && (
            <p className="text-center text-sm" style={{ color: "var(--text-muted)" }}>
              లోడ్ అవుతోంది...
            </p>
          )}

          {error && (
            <p className="text-center text-sm" style={{ color: "var(--error)" }}>
              {error}
            </p>
          )}

          {!loading && !error && chapterData && (
            <SwaramalaRadio
              tracks={chapterData.slokas.map((s) => ({
                id: `${chapterData.chapter}-${s.number}`,
                title: `శ్లోకం ${s.number}`,
                subtitle: chapterData.chapterName || `అధ్యాయము ${chapterData.chapterNumber}`,
                text: `${s.text}. భావము. ${s.bhavam}`,
              }))}
            />
          )}
        </div>
      )}
    </div>
  );
}

