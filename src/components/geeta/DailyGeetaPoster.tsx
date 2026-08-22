"use client";

import React, { useEffect, useRef, useState } from "react";
import { Box, Typography, Button, CircularProgress, Alert } from "@mui/material";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

import GeetaPoster from "@/components/geeta/GeetaPoster";
import { captureElementAsPngBlob, downloadBlob } from "@/lib/geeta/posterDownload";
import type { GeetaSloka } from "@/types/geeta";

interface DailyGeetaData {
  date: string;
  dayIndex: number;
  chapter: string;
  chapterNumber: number;
  chapterName: string;
  title: string;
  totalChapters: number;
  totalSlokasAll: number;
  sloka: GeetaSloka;
}

const TEAL = "#164E43";
const GOLD = "#A66A2C";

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

  return (
    <Box sx={{ maxWidth: 720, mx: "auto" }}>
      <Box sx={{ textAlign: "center", mb: 2 }}>
        <Typography sx={{ fontWeight: 800, fontSize: "1.1rem", color: TEAL }}>
          📖 నేటి గీత శ్లోకం
        </Typography>
        <Typography sx={{ fontSize: "0.85rem", color: GOLD, fontWeight: 600 }}>
          {new Date(data.date).toLocaleDateString("te-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}{" "}
          · అధ్యాయము {data.chapterNumber} / {data.totalChapters}
        </Typography>
      </Box>

      <GeetaPoster
        ref={posterRef}
        scriptureTitle={data.title}
        chapterLabel={`అధ్యాయము ${data.chapterNumber}`}
        chapterName={data.chapterName}
        sloka={data.sloka}
      />

      <Box sx={{ textAlign: "center", mt: 2.5 }}>
        <Button
          variant="contained"
          startIcon={<DownloadRoundedIcon />}
          onClick={handleDownload}
          disabled={downloading}
          aria-label="నేటి గీత పోస్టర్ డౌన్‌లోడ్ చేయండి"
          sx={{
            textTransform: "none",
            fontWeight: 700,
            background: `linear-gradient(135deg, #2D6A5A, ${TEAL})`,
          }}
        >
          {downloading ? "తయారవుతోంది..." : "పోస్టర్ డౌన్‌లోడ్"}
        </Button>
      </Box>
    </Box>
  );
}