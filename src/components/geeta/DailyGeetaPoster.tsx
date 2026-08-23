"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  LinearProgress,
} from "@mui/material";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import CelebrationRoundedIcon from "@mui/icons-material/CelebrationRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

import GeetaPoster from "@/components/geeta/GeetaPoster";
import { captureElementAsPngBlob, downloadBlob } from "@/lib/geeta/posterDownload";
import type { GeetaSloka } from "@/types/geeta";

interface DailyProgress {
  chapterSlokaPosition: number;
  chapterTotalSlokas: number;
  chapterRemaining: number;
  isChapterLastDay: boolean;
  nextChapterNumber: number | null;
  nextChapterName: string | null;
  nextChapterStartDate: string;

  daysCompletedInCycle: number;
  totalDaysInCycle: number;
  daysRemainingInCycle: number;
  isCycleLastDay: boolean;
  cycleRestartDate: string;
}

interface DailyGeetaData {
  date: string;
  dayIndex: number;
  cycleNumber: number;
  chapter: string;
  chapterNumber: number;
  chapterName: string;
  title: string;
  totalChapters: number;
  totalSlokasAll: number;
  sloka: GeetaSloka;
  progress: DailyProgress;
}

const TEAL = "var(--nav-bg)";
const TEAL_SOFT = "var(--link)";
const GOLD = "var(--focus-ring)";
const BORDER = "var(--border-color)";

function formatTeluguDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("te-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function DailyGeetaPoster() {
  const [data, setData] = useState<DailyGeetaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const posterRef = useRef<HTMLDivElement | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/geeta/daily");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.error || "నేటి గీత శ్లోకం లోడ్ చేయడంలో సమస్య వచ్చింది.");
      }
      setData(json as DailyGeetaData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "నేటి గీత శ్లోకం లోడ్ చేయడంలో సమస్య వచ్చింది."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDownload = async () => {
    if (!posterRef.current || !data) return;
    setDownloading(true);
    try {
      const blob = await captureElementAsPngBlob(posterRef.current);
      downloadBlob(
        blob,
        `daily-geeta-${data.date}-ch${data.chapterNumber}-sl${data.sloka.number}.png`
      );
    } catch {
      setError("పోస్టర్‌ను రూపొందించడంలో సమస్య వచ్చింది.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ maxWidth: 480, mx: "auto" }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Box sx={{ textAlign: "center" }}>
          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={load}
            sx={{ textTransform: "none" }}
          >
            మళ్ళీ ప్రయత్నించండి
          </Button>
        </Box>
      </Box>
    );
  }

  if (!data) return null;

  const { progress } = data;
  const chapterPct = Math.round(
    (progress.chapterSlokaPosition / progress.chapterTotalSlokas) * 100
  );
  const cyclePct = Math.round(
    (progress.daysCompletedInCycle / progress.totalDaysInCycle) * 100
  );

  return (
    <Box sx={{ maxWidth: 720, mx: "auto" }}>
      {/* ── Header ── */}
      <Box sx={{ textAlign: "center", mb: 2 }}>
        <Typography sx={{ fontWeight: 800, fontSize: "1.1rem", color: TEAL }}>
          📖 నేటి గీత శ్లోకం
        </Typography>
        <Typography sx={{ fontSize: "0.85rem", color: GOLD, fontWeight: 600, mt: 0.25 }}>
          {formatTeluguDate(data.date)}
        </Typography>
      </Box>

      {/* ── Poster (always shown — today's śloka never gets hidden) ── */}
<GeetaPoster
  ref={posterRef}
  scriptureTitle={data.title}
  chapterLabel={`అధ్యాయము ${data.chapterNumber}`}
  chapterName={data.chapterName}
  sloka={data.sloka}
  sideImageSrc="/icons/geeta.jpg"
  sideImageAlt="ప్రార్థన చేస్తున్న బాలుడు"
/>
      <Box sx={{ textAlign: "center", mt: 2.5, mb: 3 }}>
        <Button
          variant="contained"
          startIcon={<DownloadRoundedIcon />}
          onClick={handleDownload}
          disabled={downloading}
          aria-label="నేటి గీత పోస్టర్ డౌన్‌లోడ్ చేయండి"
          sx={{
            textTransform: "none",
            fontWeight: 700,
            background: `linear-gradient(135deg, ${TEAL_SOFT}, ${TEAL})`,
          }}
        >
          {downloading ? "తయారవుతోంది..." : "పోస్టర్ డౌన్‌లోడ్"}
        </Button>
      </Box>

      {/* ── Chapter progress ── */}
      <Box
        sx={{
          border: `1px solid ${BORDER}`,
          borderRadius: "14px",
          p: 2.5,
          mb: 2,
          bgcolor: "var(--card-bg)",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 1 }}>
          <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: TEAL }}>
            అధ్యాయము {data.chapterNumber} పురోగతి
          </Typography>
          <Typography sx={{ fontSize: "0.8rem", fontWeight: 600, color: GOLD }}>
            {progress.chapterSlokaPosition} / {progress.chapterTotalSlokas} శ్లోకాలు
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={chapterPct}
          sx={{
            height: 8,
            borderRadius: 4,
            mb: 1.5,
            bgcolor: "color-mix(in srgb, var(--focus-ring) 12%, transparent)",
            "& .MuiLinearProgress-bar": { bgcolor: TEAL, borderRadius: 4 },
          }}
        />

        {progress.isChapterLastDay ? (
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
            <CheckCircleRoundedIcon sx={{ color: TEAL, fontSize: 20, mt: 0.2 }} />
            <Typography sx={{ fontSize: "0.85rem", color: "var(--text-main)" }}>
              ఈ రోజుతో <strong>అధ్యాయము {data.chapterNumber}</strong> పూర్తవుతుంది! రేపు (
              <strong>{formatTeluguDate(progress.nextChapterStartDate)}</strong>) నుండి{" "}
              <strong>
                అధ్యాయము {progress.nextChapterNumber}
                {progress.nextChapterName ? ` — ${progress.nextChapterName}` : ""}
              </strong>{" "}
              ప్రారంభం అవుతుంది.
            </Typography>
          </Box>
        ) : (
          <Typography sx={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            ఈ అధ్యాయంలో ఇంకా <strong>{progress.chapterRemaining}</strong> శ్లోకాలు మిగిలి ఉన్నాయి.
            తదుపరి అధ్యాయము{" "}
            <strong>{formatTeluguDate(progress.nextChapterStartDate)}</strong> నాడు ప్రారంభం అవుతుంది.
          </Typography>
        )}
      </Box>

      {/* ── Whole-cycle (all chapters) progress ── */}
      <Box
        sx={{
          border: `1px solid ${BORDER}`,
          borderRadius: "14px",
          p: 2.5,
          bgcolor: progress.isCycleLastDay ? "color-mix(in srgb, var(--focus-ring) 6%, transparent)" : "var(--card-bg)",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 1 }}>
          <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: TEAL }}>
            గీత మొత్తం పురోగతి
          </Typography>
          <Typography sx={{ fontSize: "0.8rem", fontWeight: 600, color: GOLD }}>
            {progress.daysCompletedInCycle} / {progress.totalDaysInCycle} శ్లోకాలు
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={cyclePct}
          sx={{
            height: 8,
            borderRadius: 4,
            mb: 1.5,
            bgcolor: "color-mix(in srgb, var(--focus-ring) 12%, transparent)",
            "& .MuiLinearProgress-bar": { bgcolor: GOLD, borderRadius: 4 },
          }}
        />

        {progress.isCycleLastDay ? (
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
            <CelebrationRoundedIcon sx={{ color: GOLD, fontSize: 22, mt: 0.1 }} />
            <Box>
              <Typography sx={{ fontSize: "0.9rem", fontWeight: 700, color: TEAL, mb: 0.25 }}>
                అభినందనలు! శ్రీమద్భగవద్గీత మొత్తం {progress.totalDaysInCycle} శ్లోకాలు ఈరోజుతో
                పూర్తయ్యాయి.
              </Typography>
              <Typography sx={{ fontSize: "0.82rem", color: "#5B6963" }}>
                రేపు (<strong>{formatTeluguDate(progress.cycleRestartDate)}</strong>) నుండి మళ్ళీ{" "}
                <strong>అధ్యాయము 1, శ్లోకం 1</strong> నుండి కొత్తగా ప్రారంభం అవుతుంది.
              </Typography>
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ArrowForwardRoundedIcon sx={{ color: GOLD, fontSize: 18 }} />
            <Typography sx={{ fontSize: "0.85rem", color: "#5B6963" }}>
              ఇంకా <strong>{progress.daysRemainingInCycle}</strong> శ్లోకాలు మిగిలి ఉన్నాయి —
              ప్రతిరోజు ఒక్కటి చొప్పున చదివితే{" "}
              <strong>{formatTeluguDate(progress.cycleRestartDate)}</strong> వరకు కొనసాగుతుంది.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}