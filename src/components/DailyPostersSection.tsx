"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Typography, CircularProgress } from "@mui/material";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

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

type Status = "idle" | "loading" | "done" | "partial" | "error";

export default function DailyPostersSection({ location }: { location?: LocationProp }) {
  const [geetaData, setGeetaData] = useState<DailyGeetaData | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const posterRef = useRef<HTMLDivElement | null>(null);

  // Fetch today's Geeta śloka quietly in the background so it's already
  // ready the moment the button is pressed — the person never sees or
  // waits on this step.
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
        // Silent — surfaced as a "partial" result at download time instead.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownloadAll = useCallback(async () => {
    setStatus("loading");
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

    if (panchangaOk && geetaOk) setStatus("done");
    else if (panchangaOk || geetaOk) setStatus("partial");
    else setStatus("error");
  }, [location, geetaData]);

  const isBusy = status === "loading";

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
          గీత శ్లోకం మరియు పంచాంగం — రెండు పోస్టర్లు ఒక్క నొక్కుతో
        </p>
      </div>

      {/* Off-screen but fully laid out (NOT display:none — the capture
          tool needs real layout to photograph). position:fixed removes
          it from document flow so it can't create a scrollbar or affect
          page height on any device. */}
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

      <button
        type="button"
        onClick={handleDownloadAll}
        disabled={isBusy}
        aria-label="ఈరోజు గీత మరియు పంచాంగం పోస్టర్లు రెండూ డౌన్‌లోడ్ చేయండి"
        className="flex w-full items-center gap-4 rounded-2xl border-2 px-5 py-6 text-left transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100"
        style={{
          background: "var(--nav-bg)",
          borderColor: "var(--nav-bg)",
          color: "var(--text-onNav)",
          minHeight: 84,
        }}
      >
        <span
          className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl"
          style={{ background: "rgba(255,255,255,0.16)" }}
        >
          {isBusy ? (
            <CircularProgress size={30} sx={{ color: "var(--text-onNav)" }} />
          ) : status === "done" ? (
            <CheckCircleRoundedIcon sx={{ fontSize: 34 }} />
          ) : (
            <DownloadRoundedIcon sx={{ fontSize: 34 }} />
          )}
        </span>

        <span className="min-w-0 flex-1" aria-live="polite">
          <span className="block text-xl font-extrabold leading-snug">
            {isBusy
              ? "డౌన్‌లోడ్ అవుతోంది..."
              : status === "done"
              ? "పోస్టర్లు డౌన్‌లోడ్ అయ్యాయి!"
              : "పోస్టర్లు డౌన్‌లోడ్ చేయండి"}
          </span>
          <span className="mt-1 block text-base" style={{ color: "rgba(255,255,255,0.85)" }}>
            {isBusy
              ? "దయచేసి కొన్ని క్షణాలు వేచి ఉండండి"
              : status === "done"
              ? "గీత శ్లోకం + పంచాంగం రెండూ మీ ఫోన్‌లో సేవ్ అయ్యాయి"
              : "ఒక్క నొక్కుతో రెండు పోస్టర్లు మీ ఫోన్‌లో సేవ్ అవుతాయి"}
          </span>
        </span>
      </button>

      {status === "partial" && (
        <div
          role="status"
          className="mt-3 flex items-center gap-2 rounded-xl border px-4 py-3 text-base"
          style={{ background: "var(--warning-bg)", borderColor: "var(--warning)", color: "var(--warning)" }}
        >
          <ErrorOutlineRoundedIcon fontSize="small" />
          ఒక పోస్టర్ మాత్రమే డౌన్‌లోడ్ అయ్యింది. దయచేసి మళ్ళీ ఒకసారి నొక్కండి.
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border px-4 py-3 text-base"
          style={{ background: "var(--error-bg)", borderColor: "var(--error)", color: "var(--error)" }}
        >
          <ErrorOutlineRoundedIcon fontSize="small" />
          డౌన్‌లోడ్ కాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.
        </div>
      )}
    </section>
  );
}