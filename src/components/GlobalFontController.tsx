"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Box } from "@yuktishaalaa/yuktai/ui";
import { Paper } from "@yuktishaalaa/yuktai/ui";
import { Typography } from "@yuktishaalaa/yuktai/ui";
import { Chip } from "@yuktishaalaa/yuktai/ui";
import { Skeleton } from "@yuktishaalaa/yuktai/ui";
import { Collapse } from "@yuktishaalaa/yuktai/ui";
import { LinearProgress } from "@yuktishaalaa/yuktai/ui";
import { ExpandMoreRounded as ExpandMoreRoundedIcon } from "../lib/yuktai-icons";
import { MenuBookRounded as MenuBookRoundedIcon } from "../lib/yuktai-icons";
import { TextFieldsRounded as TextFieldsRoundedIcon } from "../lib/yuktai-icons";
import { SelfImprovementRounded as SelfImprovementRoundedIcon } from "../lib/yuktai-icons";
import { TuneRounded as TuneRoundedIcon } from "../lib/yuktai-icons";
import { CheckCircleRounded as CheckCircleRoundedIcon } from "../lib/yuktai-icons";
import { CelebrationRounded as CelebrationRoundedIcon } from "../lib/yuktai-icons";
import { ArrowForwardRounded as ArrowForwardRoundedIcon } from "../lib/yuktai-icons";

import FontControlsTelugu, {
  DEFAULT_FONT,
  DEFAULT_SIZE,
  isKnownFont,
  TELUGU_FONTS,
} from "@/components/FontSelection";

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

interface DailyGeetaSummary {
  date?: string;
  chapterNumber: number;
  sloka: { number: number; text: string; bhavam: string };
  progress?: DailyProgress;
}

const TEAL = "#0F4C43";
const GOLD = "#C59B27";

function formatTeluguDate(iso?: string): string {
  if (!iso) return "";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("te-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function GlobalFontController() {
  const [fontFamily, setFontFamily] = useState<string>(DEFAULT_FONT);
  const [fontSize, setFontSize] = useState<number>(DEFAULT_SIZE);

  const debounceRef = useRef<number | null>(null);

  // Panels expanded by default
  const [panelOpen, setPanelOpen] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [dailyRetry, setDailyRetry] = useState(0);

  const [daily, setDaily] = useState<DailyGeetaSummary | null>(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError] = useState(false);
  const [dailyExpanded, setDailyExpanded] = useState(true);
  const [fontPanelExpanded, setFontPanelExpanded] = useState(true);

  useEffect(() => {
    if (!panelOpen || hasLoadedOnce) return;

    let cancelled = false;
    setDailyLoading(true);
    setDailyError(false);

    fetch("/api/geeta/daily")
      .then((res) => {
        if (!res.ok) throw new Error("HTTP error " + res.status);
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        if (!json.success) throw new Error(json.error || "failed");
        setDaily({
          date: json.date,
          chapterNumber: json.chapterNumber,
          sloka: json.sloka,
          progress: json.progress,
        });
        setHasLoadedOnce(true); // Only mark true on success
      })
      .catch(() => {
        if (!cancelled) {
          setDailyError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setDailyLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [panelOpen, dailyRetry, hasLoadedOnce]);

  const applyFontSettings = useCallback((family: string, size: number) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--mantra-font", family);
    root.style.setProperty("--mantra-size", `${size}rem`);
  }, []);

  useEffect(() => {
    const savedFamily = localStorage.getItem("mantraFontFamily");
    const savedSize = localStorage.getItem("mantraFontSize");
    const parsedSize = savedSize ? parseFloat(savedSize) : NaN;

    if (savedFamily && isKnownFont(savedFamily)) setFontFamily(savedFamily);
    if (Number.isFinite(parsedSize)) setFontSize(parsedSize);
  }, []);

  useEffect(() => {
    applyFontSettings(fontFamily, fontSize);
  }, [applyFontSettings, fontFamily, fontSize]);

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

  // Progress Percentages
  const chapterPct = daily?.progress
    ? Math.round(
        (daily.progress.chapterSlokaPosition / daily.progress.chapterTotalSlokas) * 100
      )
    : 0;

  const cyclePct = daily?.progress
    ? Math.round(
        (daily.progress.daysCompletedInCycle / daily.progress.totalDaysInCycle) * 100
      )
    : 0;

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: 2, pt: 1, pb: 1.5 }}>
      {/* Trigger Button */}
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
          py: 1.25,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "16px",
          bgcolor: panelOpen ? `${TEAL}08` : "background.paper",
          cursor: "pointer",
          fontFamily: "inherit",
          transition: "all 0.2s ease-in-out",
          "&:hover": { bgcolor: `${TEAL}0D`, borderColor: TEAL },
          "&:focus-visible": { outline: `2px solid ${TEAL}`, outlineOffset: -2 },
        }}
      >
        <TuneRoundedIcon sx={{ fontSize: 18, color: TEAL }} aria-hidden="true" />
        <Typography variant="body2" sx={{ fontWeight: 700, color: TEAL }}>
          📖 నేటి గీతా శ్లోకం & ⚙️ ఫాంట్ సెట్టింగ్‌లు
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
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
          }}
        >
          {/* Śānti mantra */}
          <Box
            sx={{
              px: 2.5,
              py: 1.75,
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
              ఓం పూర్ణమదః పూర్ణమిదం । పూర్ణాత్ పూర్ణముదచ్యతే । పూర్ణస్య పూర్ణమాదాయ । పూర్ణమే వావశిష్యతే ॥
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
                      mb: 2,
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

                  {/* ── Progress Indicators ── */}
                  {daily.progress && (
                    <Box sx={{ textAlign: "left" }}>
                      {/* Chapter Progress */}
                      <Box
                        sx={{
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: "12px",
                          p: 2,
                          mb: 1.5,
                          bgcolor: "background.paper",
                        }}
                      >
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 0.75 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: TEAL }}>
                            అధ్యాయము {daily.chapterNumber} పురోగతి
                          </Typography>
                          <Typography variant="caption" sx={{ fontWeight: 600, color: GOLD }}>
                            {daily.progress.chapterSlokaPosition} / {daily.progress.chapterTotalSlokas} శ్లోకాలు
                          </Typography>
                        </Box>

                        <LinearProgress
                          variant="determinate"
                          value={chapterPct}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            mb: 1,
                            bgcolor: `${GOLD}22`,
                            "& .MuiLinearProgress-bar": { bgcolor: TEAL, borderRadius: 3 },
                          }}
                        />

                        {daily.progress.isChapterLastDay ? (
                          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.75 }}>
                            <CheckCircleRoundedIcon sx={{ color: TEAL, fontSize: 18, mt: 0.1 }} />
                            <Typography variant="caption" sx={{ color: "text.primary" }}>
                              ఈ రోజుతో <strong>అధ్యాయము {daily.chapterNumber}</strong> పూర్తవుతుంది! రేపు (
                              <strong>{formatTeluguDate(daily.progress.nextChapterStartDate)}</strong>) నుండి{" "}
                              <strong>
                                అధ్యాయము {daily.progress.nextChapterNumber}
                                {daily.progress.nextChapterName ? ` — ${daily.progress.nextChapterName}` : ""}
                              </strong>{" "}
                              ప్రారంభం అవుతుంది.
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            ఈ అధ్యాయంలో ఇంకా <strong>{daily.progress.chapterRemaining}</strong> శ్లోకాలు మిగిలి ఉన్నాయి.
                            తదుపరి అధ్యాయము{" "}
                            <strong>{formatTeluguDate(daily.progress.nextChapterStartDate)}</strong> నాడు ప్రారంభం అవుతుంది.
                          </Typography>
                        )}
                      </Box>

                      {/* Overall Progress */}
                      <Box
                        sx={{
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: "12px",
                          p: 2,
                          bgcolor: daily.progress.isCycleLastDay ? `${GOLD}10` : "background.paper",
                        }}
                      >
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 0.75 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: TEAL }}>
                            గీత మొత్తం పురోగతి
                          </Typography>
                          <Typography variant="caption" sx={{ fontWeight: 600, color: GOLD }}>
                            {daily.progress.daysCompletedInCycle} / {daily.progress.totalDaysInCycle} శ్లోకాలు
                          </Typography>
                        </Box>

                        <LinearProgress
                          variant="determinate"
                          value={cyclePct}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            mb: 1,
                            bgcolor: `${GOLD}22`,
                            "& .MuiLinearProgress-bar": { bgcolor: GOLD, borderRadius: 3 },
                          }}
                        />

                        {daily.progress.isCycleLastDay ? (
                          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.75 }}>
                            <CelebrationRoundedIcon sx={{ color: GOLD, fontSize: 20, mt: 0.1 }} />
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700, color: TEAL, mb: 0.25 }}>
                                అభినందనలు! శ్రీమద్భగవద్గీత మొత్తం {daily.progress.totalDaysInCycle} శ్లోకాలు ఈరోజుతో పూర్తయ్యాయి.
                              </Typography>
                              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                                రేపు (<strong>{formatTeluguDate(daily.progress.cycleRestartDate)}</strong>) నుండి మళ్ళీ{" "}
                                <strong>అధ్యాయము 1, శ్లోకం 1</strong> నుండి కొత్తగా ప్రారంభం అవుతుంది.
                              </Typography>
                            </Box>
                          </Box>
                        ) : (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                            <ArrowForwardRoundedIcon sx={{ color: GOLD, fontSize: 16 }} />
                            <Typography variant="caption" sx={{ color: "text.secondary" }}>
                              ఇంకా <strong>{daily.progress.daysRemainingInCycle}</strong> శ్లోకాలు మిగిలి ఉన్నాయి —
                              ప్రతిరోజు ఒక్కటి చొప్పున చదివితే{" "}
                              <strong>{formatTeluguDate(daily.progress.cycleRestartDate)}</strong> వరకు కొనసాగుతుంది.
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  )}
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
                  setDailyRetry((v) => v + 1);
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
            <TextFieldsRoundedIcon sx={{ fontSize: 18, color: TEAL }} aria-hidden="true" />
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