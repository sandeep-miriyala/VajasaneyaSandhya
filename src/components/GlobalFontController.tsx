"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";

import FontControlsTelugu, {
  DEFAULT_FONT,
  DEFAULT_SIZE,
  isKnownFont,
  TELUGU_FONTS,
} from "@/components/FontSelection";

interface DailyGeetaSummary {
  chapterNumber: number;
  sloka: { number: number; text: string; bhavam: string };
}

export default function GlobalFontController() {

  const [fontFamily, setFontFamily] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_FONT;
    const saved = localStorage.getItem("mantraFontFamily");
    return saved && isKnownFont(saved) ? saved : DEFAULT_FONT;
  });

  const [fontSize, setFontSize] = useState<number>(() => {
    if (typeof window === "undefined") return DEFAULT_SIZE;
    const saved = localStorage.getItem("mantraFontSize");
    const parsed = saved ? parseFloat(saved) : NaN;
    return Number.isFinite(parsed) ? parsed : DEFAULT_SIZE;
  });

  const debounceRef = useRef<number | null>(null);

  // ── Today's Geeta śloka — shown AFTER the śānti mantra, not instead of it ──
  const [daily, setDaily] = useState<DailyGeetaSummary | null>(null);
  const [dailyLoading, setDailyLoading] = useState(true);
  const [dailyError, setDailyError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/geeta/daily")
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        if (!json.success) throw new Error(json.error || "failed");
        setDaily({ chapterNumber: json.chapterNumber, sloka: json.sloka });
      })
      .catch(() => {
        if (!cancelled) setDailyError(true);
      })
      .finally(() => {
        if (!cancelled) setDailyLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Apply font settings ---------- */
  const applyFontSettings = useCallback((family: string, size: number) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--mantra-font", family);
    root.style.setProperty("--mantra-size", `${size}rem`);
  }, []);

  /* ---------- Apply on mount (covers SSR → client handoff) ---------- */
  useEffect(() => {
    applyFontSettings(fontFamily, fontSize);
    // Only meant to run once, right after the lazy-initialized state above
    // is available on the client — not on every fontFamily/fontSize change
    // (the debounced effect below already handles that).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Debounced preview ---------- */
  useEffect(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }

    debounceRef.current = window.setTimeout(() => {
      applyFontSettings(fontFamily, fontSize);
    }, 120);

    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [fontFamily, fontSize, applyFontSettings]);

  /* ---------- Apply & Save ---------- */
  const handleApply = (family: string, size: number) => {
    setFontFamily(family);
    setFontSize(size);
    applyFontSettings(family, size);

    if (typeof window !== "undefined") {
      localStorage.setItem("mantraFontFamily", family);
      localStorage.setItem("mantraFontSize", String(size));
    }
  };

  /* ---------- Reset ---------- */
  const handleReset = () => {
    setFontFamily(DEFAULT_FONT);
    setFontSize(DEFAULT_SIZE);
    applyFontSettings(DEFAULT_FONT, DEFAULT_SIZE);

    if (typeof window !== "undefined") {
      localStorage.removeItem("mantraFontFamily");
      localStorage.removeItem("mantraFontSize");
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: 2, py: 1 }}>
      {/* 🕉️ Shanti Mantra */}
      <Typography
        variant="body2"
        sx={{
          textAlign: "center",
          mb: 1.5,
          opacity: 0.95,
          fontWeight: 500,
          lineHeight: 1.9,
          letterSpacing: "0.04em",
        }}
      >
        ఓం పూర్ణమదః పూర్ణమిదం ।పూర్ణాత్ పూర్ణముదచ్యతే । పూర్ణస్య పూర్ణమాదాయ ।పూర్ణమే వావశిష్యతే ॥
      </Typography>

      {/* 📖 Today's Geeta śloka — appears after the śānti mantra above */}
      {dailyLoading && (
        <Box sx={{ mb: 1.5, px: 2 }}>
          <Skeleton variant="text" sx={{ mx: "auto", fontSize: "0.95rem", width: "70%" }} />
          <Skeleton variant="text" sx={{ mx: "auto", fontSize: "0.85rem", width: "85%" }} />
        </Box>
      )}

      {!dailyLoading && !dailyError && daily && (
        <Box sx={{ textAlign: "center", mb: 1.5 }}>
          <Typography
            variant="caption"
            sx={{ display: "block", fontWeight: 700, opacity: 0.6, mb: 0.5 }}
          >
            📖 నేటి శ్రీ యాజ్ఞవల్క్య గీతా శ్లోకం — అధ్యాయము {daily.chapterNumber}, శ్లోకం {daily.sloka.number}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 500,
              lineHeight: 1.9,
              letterSpacing: "0.02em",
              whiteSpace: "pre-line",
            }}
          >
            {daily.sloka.text}
          </Typography>
          {daily.sloka.bhavam && (
            <Typography
              variant="body2"
              sx={{ mt: 0.75, opacity: 0.85, lineHeight: 1.7 }}
            >
              {daily.sloka.bhavam}
            </Typography>
          )}
        </Box>
      )}

      {/* ℹ️ Helper */}
      <Typography
        variant="caption"
        sx={{ textAlign: "center", mb: 0.5, opacity: 0.75, display: "block" }}
      >
        మీ కంటికి హాయిగా, సులభంగా చదవగలిగేలా — ఫాంట్ మరియు అక్షర పరిమాణాన్ని మీ ఇష్టప్రకారం మార్చుకోండి.
      </Typography>

      {/* 🔤 Font count badge */}
      <Box sx={{ display: "flex", justifyContent: "center", mb: 1.5 }}>
        <Chip
          label={`${TELUGU_FONTS.length} తెలుగు ఫాంట్‌లు అందుబాటులో ఉన్నాయి`}
          size="small"
          variant="outlined"
          sx={{ fontWeight: 600, borderRadius: "999px" }}
        />
      </Box>

      {/* 🔽 Controls — always visible */}
      <Paper
        elevation={1}
        sx={{
          p: 2,
          borderRadius: 2,
        }}
      >
        <FontControlsTelugu
          fontFamily={fontFamily}
          setFontFamily={setFontFamily}
          fontSize={fontSize}
          setFontSize={setFontSize}
          onApply={handleApply}
        />
      </Paper>
    </Box>
  );
}