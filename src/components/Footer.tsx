"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Box, Typography, Stack, Chip, useTheme } from "@mui/material";
import SpeedIcon from "@mui/icons-material/Speed";
import { usePathname } from "next/navigation";

function getSandhyaLabel(date: Date) {
  const h = date.getHours();
  if (h >= 4  && h < 11) return "🌅 ప్రాతః";
  if (h >= 11 && h < 16) return "☀️ మాధ్యాహ్నిక";
  if (h >= 16 && h < 20) return "🌇 సాయంత్ర";
  return "🌙 రాత్రి";
}

function loadColor(ms: number): "success" | "warning" | "error" {
  if (ms < 500)  return "success";
  if (ms < 1500) return "warning";
  return "error";
}

const Footer: React.FC = () => {
  const theme    = useTheme();
  const pathname = usePathname();

  const [now,       setNow]       = useState<Date | null>(null);
  const [loadMs,    setLoadMs]    = useState<number | null>(null);
  const [measuring, setMeasuring] = useState(false);
  const startRef = useRef<number | null>(null);

  // clock — update every minute
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  // initial load via Navigation Timing API
  useEffect(() => {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.domInteractive) setLoadMs(Math.round(nav.domInteractive));
  }, []);

  // route-change: start timer
  useEffect(() => {
    startRef.current = performance.now();
    setMeasuring(true);
    setLoadMs(null);
  }, [pathname]);

  // route-change: stop timer after paint
  useEffect(() => {
    if (!measuring || startRef.current === null) return;
    const raf = requestAnimationFrame(() => {
      setLoadMs(Math.round(performance.now() - (startRef.current ?? 0)));
      setMeasuring(false);
    });
    return () => cancelAnimationFrame(raf);
  }, [measuring, pathname]);

  const sandhya = useMemo(() => (now ? getSandhyaLabel(now) : ""), [now]);

  const loadLabel = measuring
    ? "…"
    : loadMs !== null
      ? loadMs < 1000
        ? `${loadMs}ms`
        : `${(loadMs / 1000).toFixed(1)}s`
      : null;

  if (!now) return null;

  return (
    <Box
      component="footer"
      sx={{
        py: 1,
        px: 2,
        borderTop: `1px solid ${theme.palette.divider}`,
        opacity: 0.8,
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>

        {/* Sandhya period — key info */}
        <Typography variant="caption" fontWeight={600}>
          {sandhya} సంధ్య
        </Typography>

        <Typography variant="caption" color="text.disabled">·</Typography>

        {/* Page load time chip — the star */}
        {loadLabel && (
          <Chip
            size="small"
            icon={<SpeedIcon sx={{ fontSize: 13 }} />}
            label={loadLabel}
            color={measuring || loadMs === null ? "default" : loadColor(loadMs)}
            variant="outlined"
            sx={{ height: 20, fontSize: 11 }}
            title="పేజీ లోడ్ సమయం"
          />
        )}

        {/* Push copyright to the right */}
        <Box flex={1} />

        <Typography variant="caption" color="text.disabled">
          © {now.getFullYear()} వాజసనేయీ
        </Typography>

      </Stack>
    </Box>
  );
};

export default Footer;