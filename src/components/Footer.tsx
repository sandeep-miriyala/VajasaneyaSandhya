"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Box, Typography, Stack, Chip, useTheme } from "@yuktishaalaa/yuktai/ui";
import { Speed as SpeedIcon } from "../lib/yuktai-icons";
import { usePathname } from "next/navigation";

const SANDHYA_PERIODS: { start: number; end: number; label: string }[] = [
  { start: 4,  end: 11, label: "🌅 ప్రాతః" },
  { start: 11, end: 16, label: "☀️ మాధ్యాహ్నిక" },
  { start: 16, end: 20, label: "🌇 సాయంత్ర" },
  { start: 20, end: 4,  label: "🌙 రాత్రి" }, // wraps past midnight
];

function getSandhyaLabel(date: Date) {
  const h = date.getHours();
  const period = SANDHYA_PERIODS.find(({ start, end }) =>
    start < end ? h >= start && h < end : h >= start || h < end
  );
  return period?.label ?? "";
}

const LOAD_THRESHOLDS_MS = { fast: 500, ok: 1500 };

function loadColor(ms: number): "success" | "warning" | "error" {
  if (ms < LOAD_THRESHOLDS_MS.fast) return "success";
  if (ms < LOAD_THRESHOLDS_MS.ok) return "warning";
  return "error";
}

function formatLoadMs(ms: number) {
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
}

const Footer: React.FC = () => {
  const theme    = useTheme();
  const pathname = usePathname();

  const [now,       setNow]       = useState<Date | null>(null);
  const [loadMs,    setLoadMs]    = useState<number | null>(null);
  const [measuring, setMeasuring] = useState(false);

  const startRef      = useRef<number | null>(null);
  const isFirstRender  = useRef(true);

  // clock — update on the minute, synced to wall-clock boundaries
  useEffect(() => {
    setNow(new Date());

    let interval: ReturnType<typeof setInterval>;
    const msToNextMinute = 60000 - (Date.now() % 60000);

    const timeout = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 60000);
    }, msToNextMinute);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, []);

  // load timing: first render uses Navigation Timing; later runs are
  // route-change measurements. Merged into one effect so they can't race.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      if (nav?.domInteractive) {
        setLoadMs(Math.round(nav.domInteractive));
      }
      return;
    }

    startRef.current = performance.now();
    setMeasuring(true);
    setLoadMs(null);
  }, [pathname]);

  useEffect(() => {
    if (!measuring || startRef.current === null) return;
    const raf = requestAnimationFrame(() => {
      setLoadMs(Math.round(performance.now() - (startRef.current ?? 0)));
      setMeasuring(false);
    });
    return () => cancelAnimationFrame(raf);
  }, [measuring]);

  const sandhya = useMemo(() => (now ? getSandhyaLabel(now) : ""), [now]);

  const loadLabel = measuring
    ? "…"
    : loadMs !== null
      ? formatLoadMs(loadMs)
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

        <Typography variant="caption" fontWeight={600}>
          {sandhya} సంధ్య
        </Typography>

        <Typography variant="caption" color="text.disabled" aria-hidden="true">
          ·
        </Typography>

        {loadLabel && (
          <Chip
            size="small"
            icon={<SpeedIcon sx={{ fontSize: 13 }} />}
            label={loadLabel}
            color={measuring || loadMs === null ? "default" : loadColor(loadMs)}
            variant="outlined"
            sx={{ height: 20, fontSize: 11 }}
            title="పేజీ లోడ్ సమయం"
            aria-label={`page load time: ${loadLabel}`}
          />
        )}

        <Box flex={1} />

        <Typography variant="caption" color="text.disabled">
          © {now.getFullYear()} వాజసనేయీ
        </Typography>

      </Stack>
    </Box>
  );
};

export default Footer;