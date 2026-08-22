"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Collapse from "@mui/material/Collapse";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import TextFieldsRoundedIcon from "@mui/icons-material/TextFieldsRounded";
import SelfImprovementRoundedIcon from "@mui/icons-material/SelfImprovementRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";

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

const TEAL = "#0F4C43";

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

  // Whole panel — nothing inside it renders or fetches until the user
  // explicitly opens it, so page load never shows a half-ready card.
  const [panelOpen, setPanelOpen] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [dailyRetry, setDailyRetry] = useState(0);

  const [daily, setDaily] = useState<DailyGeetaSummary | null>(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError] = useState(false);
  const [dailyExpanded, setDailyExpanded] = useState(true);
  const [fontPanelExpanded, setFontPanelExpanded] = useState(false);

  // Fetch only fires the first time the user opens the panel — not on
  // page load, not in the background.
  useEffect(() => {
    if (!panelOpen || hasLoadedOnce) return;

    let cancelled = false;
    setDailyLoading(true);
    setHasLoadedOnce(true);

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
  }, [panelOpen, dailyRetry]);

  const applyFontSettings = useCallback((family: string, size: number) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--mantra-font", family);
    root.style.setProperty("--mantra-size", `${size}rem`);
  }, []);

  useEffect(() => {
    applyFontSettings(fontFamily, fontSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      applyFontSettings(fontFamily, fontSize);
    }, 120);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [fontFamily, fontSize, applyFontSettings]);

  const handleApply = (family: string, size: number) => {
    setFontFamily(family);
    setFontSize(size);
    applyFontSettings(family, size);
    if (typeof window !== "undefined") {
      localStorage.setItem("mantraFontFamily", family);
      localStorage.setItem("mantraFontSize", String(size));
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: 2, pt: 2, pb: 1.5 }}>
      {/* Single entry point — closed by default, nothing fetches or
          renders until the user taps this. */}
      <Box
        component="button"
        type="button"
        onClick={() => setPanelOpen((v) => !v)}
        aria-expanded={panelOpen}
        aria-controls="reading-settings-panel"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          width: "100%",
          px: 2.5,
          py: 1.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "16px",
          bgcolor: panelOpen ? `${TEAL}08` : "background.paper",
          cursor: "pointer",
          fontFamily: "inherit",
          transition: "background-color 0.2s",
          "&:hover": { bgcolor: `${TEAL}08` },
          "&:focus-visible": { outline: `2px solid ${TEAL}`, outlineOffset: -2 },
        }}
      >
        <TuneRoundedIcon sx={{ fontSize: 18, color: TEAL }} aria-hidden="true" />
        <Typography variant="body2" sx={{ fontWeight: 700, color: TEAL }}>
          నేటి శ్లోకం & పఠన సెట్టింగ్‌లు
        </Typography>
        <ExpandMoreRoundedIcon
          fontSize="small"
          sx={{
            color: TEAL,
            transform: panelOpen ? "rotate(180deg)" : "none",
            transition: "transform 0.2s",
          }}
        />
      </Box>

      <Collapse in={panelOpen}>
        <Paper
          id="reading-settings-panel"
          elevation={0}
          sx={{
            mt: 1.5,
            borderRadius: "16px",
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            overflow: "hidden",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          {/* Śānti mantra */}
          <Box
            sx={{
              px: 2.5,
              py: 2,
              textAlign: "center",
              bgcolor: `${TEAL}08`,
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                lineHeight: 1.85,
                letterSpacing: "0.02em",
                color: "text.secondary",
              }}
            >
              ఓం పూర్ణమదః పూర్ణమిదం ।పూర్ణాత్ పూర్ణముదచ్యతే । పూర్ణస్య పూర్ణమాదాయ ।పూర్ణమే వావశిష్యతే ॥
            </Typography>
          </Box>

          {/* Today's Geeta śloka */}
          {dailyLoading && (
            <Box sx={{ px: 2.5, py: 2 }}>
              <Skeleton variant="text" width="55%" sx={{ mx: "auto", mb: 1 }} />
              <Skeleton variant="text" width="80%" sx={{ mx: "auto" }} />
              <Skeleton variant="text" width="65%" sx={{ mx: "auto" }} />
            </Box>
          )}

          {!dailyLoading && !dailyError && daily && (
            <Box>
              <Box
                component="button"
                type="button"
                onClick={() => setDailyExpanded((v) => !v)}
                aria-expanded={dailyExpanded}
                aria-controls="daily-sloka-panel"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                  width: "100%",
                  px: 2.5,
                  py: 1.5,
                  border: "none",
                  bgcolor: "transparent",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  "&:hover": { bgcolor: "action.hover" },
                  "&:focus-visible": { outline: `2px solid ${TEAL}`, outlineOffset: -2 },
                }}
              >
                <MenuBookRoundedIcon sx={{ fontSize: 18, color: TEAL }} aria-hidden="true" />
                <Typography variant="body2" sx={{ fontWeight: 700, color: TEAL }}>
                  నేటి గీత శ్లోకం — అధ్యాయము {daily.chapterNumber}, శ్లోకం {daily.sloka.number}
                </Typography>
                <ExpandMoreRoundedIcon
                  fontSize="small"
                  sx={{
                    color: "text.secondary",
                    transform: dailyExpanded ? "rotate(180deg)" : "none",
                    transition: "transform 0.2s",
                  }}
                />
              </Box>

              <Collapse in={dailyExpanded}>
                <Box id="daily-sloka-panel" sx={{ px: 2.5, pb: 2.5, textAlign: "center" }}>
                  <Box
                    sx={{
                      bgcolor: `${TEAL}06`,
                      border: "1px solid",
                      borderColor: `${TEAL}22`,
                      borderRadius: "12px",
                      px: 2,
                      py: 1.75,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        lineHeight: 1.95,
                        whiteSpace: "pre-line",
                        mb: 1.25,
                        color: "text.primary",
                      }}
                    >
                      {daily.sloka.text}
                    </Typography>
                    {daily.sloka.bhavam && (
                      <>
                        <Box sx={{ width: 32, height: "2px", bgcolor: `${TEAL}33`, mx: "auto", mb: 1.25, borderRadius: 1 }} />
                        <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.8 }}>
                          {daily.sloka.bhavam}
                        </Typography>
                      </>
                    )}
                  </Box>
                </Box>
              </Collapse>
            </Box>
          )}

          {!dailyLoading && dailyError && (
            <Box sx={{ px: 2.5, py: 2, textAlign: "center" }}>
              <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                నేటి శ్లోకం లోడ్ కాలేదు.
              </Typography>
              <Box
                component="button"
                type="button"
                onClick={() => {
                  setDailyError(false);
                  setHasLoadedOnce(false);
                  setDailyRetry((value) => value + 1);
                }}
                sx={{
                  border: "1px solid",
                  borderColor: `${TEAL}55`,
                  borderRadius: "8px",
                  bgcolor: "transparent",
                  color: TEAL,
                  px: 1.5,
                  py: 0.5,
                  cursor: "pointer",
                }}
              >
                మళ్ళీ ప్రయత్నించండి
              </Box>
            </Box>
          )}

          {/* Font settings */}
          <Box
            component="button"
            type="button"
            onClick={() => setFontPanelExpanded((v) => !v)}
            aria-expanded={fontPanelExpanded}
            aria-controls="font-settings-panel"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              width: "100%",
              px: 2.5,
              py: 1.5,
              border: "none",
              borderTop: "1px solid",
              borderColor: "divider",
              bgcolor: "transparent",
              cursor: "pointer",
              fontFamily: "inherit",
              "&:hover": { bgcolor: "action.hover" },
              "&:focus-visible": { outline: `2px solid ${TEAL}`, outlineOffset: -2 },
            }}
          >
            <TextFieldsRoundedIcon sx={{ fontSize: 18, color: "text.secondary" }} aria-hidden="true" />
            <Typography variant="body2" sx={{ fontWeight: 700, color: "text.primary" }}>
              ఫాంట్ సెట్టింగ్స్
            </Typography>
            <Chip
              label={`${TELUGU_FONTS.length} ఫాంట్‌లు`}
              size="small"
              sx={{
                height: 22,
                fontSize: "0.72rem",
                fontWeight: 600,
                bgcolor: `${TEAL}12`,
                color: TEAL,
              }}
            />
            <ExpandMoreRoundedIcon
              fontSize="small"
              sx={{
                color: "text.secondary",
                transform: fontPanelExpanded ? "rotate(180deg)" : "none",
                transition: "transform 0.2s",
              }}
            />
          </Box>

          <Collapse in={fontPanelExpanded}>
            <Box id="font-settings-panel" sx={{ px: 2, pb: 2.5, pt: 0.5 }}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.75, mb: 2, px: 0.5 }}>
                <SelfImprovementRoundedIcon sx={{ fontSize: 16, color: "text.secondary", mt: 0.2 }} aria-hidden="true" />
                <Typography variant="caption" sx={{ color: "text.secondary", lineHeight: 1.6 }}>
                  మీ కంటికి హాయిగా, సులభంగా చదవగలిగేలా — ఫాంట్ మరియు అక్షర పరిమాణాన్ని మీ ఇష్టప్రకారం మార్చుకోండి.
                </Typography>
              </Box>
              <FontControlsTelugu
                fontFamily={fontFamily}
                setFontFamily={setFontFamily}
                fontSize={fontSize}
                setFontSize={setFontSize}
                onApply={handleApply}
              />
            </Box>
          </Collapse>
        </Paper>
      </Collapse>
    </Box>
  );
}