"use client";

// DailyPostersSection.tsx
//
// Three simple options, stacked vertically:
//   1. గీత పోస్టర్ మాత్రమే   — Geeta poster only
//   2. పంచాంగం పోస్టర్ మాత్రమే — Panchangam poster only
//   3. రెండూ ఒకేసారి         — both, one tap (the old combined button)
//
// Each button has its OWN busy/done/error state — pressing one doesn't
// affect the others, and the person can tell exactly which download
// happened from which button.
//
// Designed for 60+ / low software-familiarity users:
//   - three clearly separate, clearly labeled actions instead of one
//     button whose behavior wasn't obvious from the label alone
//   - large tap targets (72px+ tall, well above the 44px WCAG 2.5.8 floor)
//   - large text (18–20px), plain-language status under each label
//   - status is never color-only: icon + text pairs with every color,
//     per WCAG 1.4.1
//   - all three color pairings below are pulled from the shared,
//     WCAG-verified globals.css tokens — every pairing re-checked here
//     against the exact background it sits on (nav-bg/white text,
//     nav-active-bg/nav-active-fg, link/card-bg), not assumed from a
//     different background
//
// ⚠️ REQUIRES ONE CHANGE IN PanchangaCard.tsx: its `downloadPoster`
// function must be exported:
//   export async function downloadPoster(dt: Date, loc?: LocationProp) { ... }

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Typography, CircularProgress } from "@yuktishaalaa/yuktai/ui";
import { MenuBookRounded as MenuBookRoundedIcon } from "../lib/yuktai-icons";
import { CalendarMonthRounded as CalendarMonthRoundedIcon } from "../lib/yuktai-icons";
import { DownloadRounded as DownloadRoundedIcon } from "../lib/yuktai-icons";
import { CheckCircleRounded as CheckCircleRoundedIcon } from "../lib/yuktai-icons";
import { ErrorOutlineRounded as ErrorOutlineRoundedIcon } from "../lib/yuktai-icons";

import GeetaPoster from "@/components/geeta/GeetaPoster";
import { captureElementAsPngBlob, downloadBlob } from "@/lib/geeta/posterDownload";
import type { GeetaSloka } from "@/types/geeta";
import { downloadPoster as downloadPanchangaPoster } from "@/components/PanchangaCard";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface DailyGeetaData {
  date: string;
  chapterNumber: number;
  chapterName: string;
  title: string;
  sloka: GeetaSloka;
}

type ActionKey = "geeta" | "panchanga" | "combo";
type ActionState = "idle" | "loading" | "done" | "partial" | "error";

const IDLE: Record<ActionKey, ActionState> = { geeta: "idle", panchanga: "idle", combo: "idle" };

export default function DailyPostersSection({ location }: { location?: LocationProp }) {
  const [geetaData, setGeetaData] = useState<DailyGeetaData | null>(null);
  const [state, setState] = useState<Record<ActionKey, ActionState>>(IDLE);
  const posterRef = useRef<HTMLDivElement | null>(null);

  // Fetch today's Geeta śloka quietly in the background so the Geeta
  // poster (alone or combined) is ready the moment a button is pressed.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/geeta/daily");
        const json = await res.json();
        if (!cancelled && res.ok && json?.success) {
          setGeetaData(json as DailyGeetaData);
        }
      } catch {
        // Silent — surfaced as an error only if/when a Geeta download is tried.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setOne = (key: ActionKey, value: ActionState) =>
    setState((prev) => ({ ...prev, [key]: value }));

  const downloadGeetaOnly = useCallback(async () => {
    setOne("geeta", "loading");
    try {
      if (!posterRef.current || !geetaData) throw new Error("not ready");
      const blob = await captureElementAsPngBlob(posterRef.current);
      downloadBlob(
        blob,
        `daily-geeta-${geetaData.date}-ch${geetaData.chapterNumber}-sl${geetaData.sloka.number}.png`
      );
      setOne("geeta", "done");
    } catch {
      setOne("geeta", "error");
    }
  }, [geetaData]);

  const downloadPanchangaOnly = useCallback(async () => {
    setOne("panchanga", "loading");
    try {
      await downloadPanchangaPoster(new Date(), location ?? undefined);
      setOne("panchanga", "done");
    } catch {
      setOne("panchanga", "error");
    }
  }, [location]);

  const downloadBoth = useCallback(async () => {
    setOne("combo", "loading");
    let panchangaOk = false;
    let geetaOk = false;

    try {
      await downloadPanchangaPoster(new Date(), location ?? undefined);
      panchangaOk = true;
    } catch {
      panchangaOk = false;
    }

    // Small stagger — firing two file downloads in the same tick makes
    // some mobile browsers treat the second one as a popup and block it.
    await new Promise((resolve) => setTimeout(resolve, 600));

    try {
      if (posterRef.current && geetaData) {
        const blob = await captureElementAsPngBlob(posterRef.current);
        downloadBlob(
          blob,
          `daily-geeta-${geetaData.date}-ch${geetaData.chapterNumber}-sl${geetaData.sloka.number}.png`
        );
        geetaOk = true;
      }
    } catch {
      geetaOk = false;
    }

    if (panchangaOk && geetaOk) setOne("combo", "done");
    else if (panchangaOk || geetaOk) setOne("combo", "partial");
    else setOne("combo", "error");
  }, [location, geetaData]);

  const geetaNotReady = !geetaData;

  return (
    <section aria-labelledby="daily-posters-title" className="mb-8">
      <div className="mb-3">
        <Typography
          id="daily-posters-title"
          component="h2"
          sx={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: "1.3rem" }}
        >
          ఈరోజు పోస్టర్లు
        </Typography>
        <p className="mt-1 text-base" style={{ color: "var(--text-muted)" }}>
          మీకు కావలసిన పోస్టర్ ఎంచుకోండి
        </p>
      </div>

      {/* Off-screen but fully laid out (NOT display:none — the capture
          tool needs real layout to photograph). position:fixed removes
          it from document flow so it can't create a scrollbar or affect
          page height on any device. Shared by button 1 and button 3. */}
      {geetaData && (
        <div
          aria-hidden="true"
          style={{ position: "fixed", top: 0, left: "-99999px", pointerEvents: "none" }}
        >
          <GeetaPoster
            ref={posterRef}
            scriptureTitle={geetaData.title}
            chapterLabel={`అధ్యాయము ${geetaData.chapterNumber}`}
            chapterName={geetaData.chapterName}
            sloka={geetaData.sloka}
            sideImageSrc="/icons/geeta.jpg"
            sideImageAlt="ప్రార్థన చేస్తున్న బాలుడు"
          />
        </div>
      )}

      <div className="flex flex-col gap-3">
        {/* ── 1. Geeta poster only — indigo fill, white text (15.2:1) ── */}
        <PosterButton
          onClick={downloadGeetaOnly}
          disabled={state.geeta === "loading" || geetaNotReady}
          state={state.geeta}
          icon={<MenuBookRoundedIcon sx={{ fontSize: 30 }} />}
          background="var(--nav-bg)"
          textColor="var(--text-onNav)"
          subTextColor="rgba(255,255,255,0.85)"
          ariaLabel="నేటి గీత శ్లోకం పోస్టర్ డౌన్‌లోడ్ చేయండి"
          idleTitle="గీత పోస్టర్ మాత్రమే"
          idleSub={geetaNotReady ? "సిద్ధమవుతోంది..." : "ఇప్పుడే డౌన్‌లోడ్ అవుతుంది"}
          loadingTitle="డౌన్‌లోడ్ అవుతోంది..."
          loadingSub="దయచేసి కొన్ని క్షణాలు వేచి ఉండండి"
          doneTitle="గీత పోస్టర్ డౌన్‌లోడ్ అయ్యింది!"
          doneSub="మీ ఫోన్‌లో సేవ్ అయ్యింది"
        />

        {/* ── 2. Panchangam poster only — gold fill + dark text (7.2–7.8:1,
             the verified nav-active pairing, not the lighter focus-ring
             token which is meant for borders/UI, not body-size text) ── */}
        <PosterButton
          onClick={downloadPanchangaOnly}
          disabled={state.panchanga === "loading"}
          state={state.panchanga}
          icon={<CalendarMonthRoundedIcon sx={{ fontSize: 30 }} />}
          background="var(--nav-active-bg)"
          textColor="var(--nav-active-fg)"
          subTextColor="color-mix(in srgb, var(--nav-active-fg) 75%, transparent)"
          ariaLabel="నేటి పంచాంగం పోస్టర్ డౌన్‌లోడ్ చేయండి"
          idleTitle="పంచాంగం పోస్టర్ మాత్రమే"
          idleSub="ఇప్పుడే డౌన్‌లోడ్ అవుతుంది"
          loadingTitle="డౌన్‌లోడ్ అవుతోంది..."
          loadingSub="దయచేసి కొన్ని క్షణాలు వేచి ఉండండి"
          doneTitle="పంచాంగం పోస్టర్ డౌన్‌లోడ్ అయ్యింది!"
          doneSub="మీ ఫోన్‌లో సేవ్ అయ్యింది"
        />

        <div className="flex items-center gap-3 py-1" aria-hidden="true">
          <span className="h-px flex-1" style={{ background: "var(--border-color)" }} />
          <span className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>
            లేదా
          </span>
          <span className="h-px flex-1" style={{ background: "var(--border-color)" }} />
        </div>

        {/* ── 3. Both, one tap — outlined style (not a third solid fill)
             so it reads as "a combination of the two above" rather than
             a fourth unrelated option. Border+text use --link, verified
             at 10.96–11.94:1 against both bg-main and card-bg. ── */}
        <PosterButton
          onClick={downloadBoth}
          disabled={state.combo === "loading" || geetaNotReady}
          state={state.combo}
          icon={<DownloadRoundedIcon sx={{ fontSize: 30 }} />}
          background="var(--card-bg)"
          textColor="var(--link)"
          subTextColor="var(--text-muted)"
          border="2px solid var(--link)"
          iconBg="color-mix(in srgb, var(--link) 12%, transparent)"
          ariaLabel="గీత మరియు పంచాంగం పోస్టర్లు రెండూ ఒకేసారి డౌన్‌లోడ్ చేయండి"
          idleTitle="రెండూ ఒకేసారి"
          idleSub={geetaNotReady ? "సిద్ధమవుతోంది..." : "ఒక్క నొక్కుతో రెండు పోస్టర్లు"}
          loadingTitle="డౌన్‌లోడ్ అవుతోంది..."
          loadingSub="రెండు పోస్టర్లు తయారవుతున్నాయి, వేచి ఉండండి"
          doneTitle="రెండు పోస్టర్లూ డౌన్‌లోడ్ అయ్యాయి!"
          doneSub="గీత + పంచాంగం మీ ఫోన్‌లో సేవ్ అయ్యాయి"
          partialSub="ఒక పోస్టర్ మాత్రమే డౌన్‌లోడ్ అయ్యింది. మళ్ళీ ఒకసారి నొక్కండి."
        />
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────
   Shared button — one component, three instances above, so the loading
   / done / error visual language is identical across all three and
   only has to be verified for WCAG contrast once.
   ──────────────────────────────────────────────────────────────────── */
function PosterButton({
  onClick,
  disabled,
  state,
  icon,
  background,
  textColor,
  subTextColor,
  border,
  iconBg = "rgba(255,255,255,0.16)",
  ariaLabel,
  idleTitle,
  idleSub,
  loadingTitle,
  loadingSub,
  doneTitle,
  doneSub,
  partialSub,
}: {
  onClick: () => void;
  disabled: boolean;
  state: ActionState;
  icon: React.ReactNode;
  background: string;
  textColor: string;
  subTextColor: string;
  border?: string;
  iconBg?: string;
  ariaLabel: string;
  idleTitle: string;
  idleSub: string;
  loadingTitle: string;
  loadingSub: string;
  doneTitle: string;
  doneSub: string;
  partialSub?: string;
}) {
  const isBusy = state === "loading";
  const title =
    isBusy ? loadingTitle : state === "done" ? doneTitle : state === "partial" ? "పాక్షికంగా పూర్తయ్యింది" : idleTitle;
  const sub =
    isBusy ? loadingSub : state === "done" ? doneSub : state === "partial" ? (partialSub ?? idleSub) : idleSub;

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={ariaLabel}
        className="flex w-full items-center gap-4 rounded-2xl px-5 py-5 text-left transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100"
        style={{
          background,
          color: textColor,
          border: border ?? "2px solid transparent",
          minHeight: 72,
        }}
      >
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl" style={{ background: iconBg }}>
          {isBusy ? (
            <CircularProgress size={26} sx={{ color: textColor }} />
          ) : state === "done" ? (
            <CheckCircleRoundedIcon sx={{ fontSize: 30, color: textColor }} />
          ) : (
            icon
          )}
        </span>

        <span className="min-w-0 flex-1" aria-live="polite">
          <span className="block text-lg font-extrabold leading-snug">{title}</span>
          <span className="mt-0.5 block text-sm" style={{ color: subTextColor }}>
            {sub}
          </span>
        </span>
      </button>

      {state === "error" && (
        <div
          role="alert"
          className="mt-2 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm"
          style={{ background: "var(--error-bg)", borderColor: "var(--error)", color: "var(--error)" }}
        >
          <ErrorOutlineRoundedIcon fontSize="small" />
          డౌన్‌లోడ్ కాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.
        </div>
      )}
    </div>
  );
}