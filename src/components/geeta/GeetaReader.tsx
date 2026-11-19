"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  FormControl,
  Select,
  MenuItem,
  LinearProgress,
  Alert,
  Divider,
  alpha,
} from "@yuktishaalaa/yuktai/ui";

import { PauseRounded as PauseRoundedIcon } from "../../lib/yuktai-icons";
import { PlayArrowRounded as PlayArrowRoundedIcon } from "../../lib/yuktai-icons";
import { StopRounded as StopRoundedIcon } from "../../lib/yuktai-icons";
import { RepeatRounded as RepeatRoundedIcon } from "../../lib/yuktai-icons";
import { MicRounded as MicRoundedIcon } from "../../lib/yuktai-icons";
import { DownloadRounded as DownloadRoundedIcon } from "../../lib/yuktai-icons";
import { PictureAsPdfRounded as PictureAsPdfRoundedIcon } from "../../lib/yuktai-icons";

import ShareBarPoem from "@/components/ShareBarPoem";
import GeetaPoster from "@/components/geeta/GeetaPoster";
import ShlokaNavigation from "@/components/geeta/ShlokaNavigation";
import VoiceSettingsDialog from "@/components/geeta/VoiceSettingsDialog";
import SwaramalaRadio from "@/components/radio/SwaramalaRadio";

import { useVoiceSettings } from "@/hooks/useVoiceSettings";
import { getVoiceEngine } from "@/lib/voice/registry";
import {
  captureElementAsPngBlob,
  downloadBlob,
  downloadPosterZip,
} from "@/lib/geeta/posterDownload";
import { downloadChapterPdf } from "@/lib/geeta/pdfDownload";

import type { GeetaChapterResponse, GeetaSloka } from "@/types/geeta";

const CHAPTER_COUNT = 12;

const PALETTE = {
  green: "#164E43",
  greenSoft: "#2D6A5A",
  gold: "#8A5520", // తెల్లటి నేపథ్యంపై చిన్న అక్షరాలకు 4.5:1 పైన (పాతది #A66A2C = 4.44)
  text: "#24332F",
  border: "#D6C7A8",
};

function SpeakingBars() {
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 1.5, height: 14, width: 14 }}>
      {[3, 6, 4, 7, 2].map((h, i) => (
        <span
          key={i}
          style={{
            width: 2,
            height: h,
            borderRadius: 1,
            background: "currentColor",
            display: "inline-block",
            animation: `geeta-speakbar 0.9s ease-in-out ${i * 0.12}s infinite alternate`,
          }}
        />
      ))}
      <style>{`@keyframes geeta-speakbar { 0% { transform: scaleY(0.4); } 100% { transform: scaleY(1.4); } }`}</style>
    </span>
  );
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

interface Props {
  fallbackAuthors?: string | string[];
}

export default function GeetaReader({ fallbackAuthors }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const chapterFromUrl = searchParams.get("chapter");
  const shlokaFromUrl = searchParams.get("shloka");

  const [chapterKey, setChapterKey] = useState(
    chapterFromUrl && /^chapter([1-9]|1[0-2])$/.test(chapterFromUrl)
      ? chapterFromUrl
      : "chapter1"
  );

  const [chapterData, setChapterData] = useState<GeetaChapterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0); // 0-based

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false);
  const { settings, update } = useVoiceSettings();

  const [isBulkDownloading, setIsBulkDownloading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{ current: number; total: number } | null>(null);
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);
  const bulkCancelRef = useRef(false);

  const [isPdfDownloading, setIsPdfDownloading] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);
  const pdfCancelRef = useRef(false);

  const posterRef = useRef<HTMLDivElement | null>(null);
  const bulkPosterRef = useRef<HTMLDivElement | null>(null);
  const [bulkSloka, setBulkSloka] = useState<GeetaSloka | null>(null);
  const pdfPageRef = useRef<HTMLDivElement | null>(null);
  const [pdfSloka, setPdfSloka] = useState<GeetaSloka | null | "cover">("cover");

  const autoPlayRef = useRef(autoPlay);
  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  const currentIndexRef = useRef(currentIndex);
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  /* 📥 Load chapter */
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);

      try {
        const res = await fetch(`/api/geeta/${chapterKey}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data?.error || "అధ్యాయాన్ని లోడ్ చేయడంలో సమస్య వచ్చింది.");
        }

        if (cancelled) return;

        setChapterData(data as GeetaChapterResponse);

        const requestedShloka = shlokaFromUrl ? Number(shlokaFromUrl) : 1;
        const safeIndex =
          Number.isFinite(requestedShloka) &&
          requestedShloka >= 1 &&
          requestedShloka <= data.totalSlokas
            ? requestedShloka - 1
            : 0;

        setCurrentIndex(safeIndex);
      } catch (err) {
        if (!cancelled) {
          setChapterData(null);
          setLoadError(
            err instanceof Error ? err.message : "అధ్యాయాన్ని లోడ్ చేయడంలో సమస్య వచ్చింది."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // shlokaFromUrl is only meant to seed the initial position for this chapter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterKey]);

  /* 🔗 Keep URL in sync for sharing (?chapter=&shloka=) */
  useEffect(() => {
    if (!chapterData) return;

    const params = new URLSearchParams(Array.from(searchParams.entries()));
    params.set("chapter", chapterKey);
    params.set("shloka", String(currentIndex + 1));

    router.replace(`?${params.toString()}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterKey, currentIndex, chapterData]);

  /* 🧹 Cleanup speech on unmount */
  useEffect(() => {
    return () => {
      getVoiceEngine(settings.provider).stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalSlokas = chapterData?.totalSlokas ?? 0;
  const currentSloka = chapterData?.slokas[currentIndex] ?? null;
  const chapterLabel = chapterData ? `అధ్యాయము ${chapterData.chapterNumber}` : "";

  /* 🔊 Playback (single-shloka controls, unchanged) */
  const stopPlayback = useCallback(() => {
    getVoiceEngine(settings.provider).stop();
    setIsPlaying(false);
    setIsPaused(false);
  }, [settings.provider]);

  const playSloka = useCallback(
    (index: number, chainAutoPlay: boolean) => {
      if (!chapterData) return;
      const sloka = chapterData.slokas[index];
      if (!sloka) return;

      const engine = getVoiceEngine(settings.provider);

      if (!engine.isAvailable()) {
        setVoiceError("ఈ పరికరంలో / ప్రొవైడర్‌లో తెలుగు ధ్వని అందుబాటులో లేదు.");
        return;
      }

      engine.stop();
      setVoiceError(null);
      setIsPaused(false);
      setIsPlaying(true);

      const text = `శ్లోకం ${sloka.number}. ${sloka.text}. భావము. ${sloka.bhavam}`;

      engine.speak(text, settings.voiceId ?? undefined, settings.rate, {
        onStart: () => setIsPlaying(true),
        onEnd: () => {
          setIsPlaying(false);

          if (chainAutoPlay && autoPlayRef.current) {
            const nextIndex = currentIndexRef.current + 1;
            if (nextIndex < (chapterData?.totalSlokas ?? 0)) {
              setCurrentIndex(nextIndex);
              setTimeout(() => playSloka(nextIndex, true), 150);
            } else {
              setAutoPlay(false);
            }
          }
        },
        onError: (message) => {
          setIsPlaying(false);
          setVoiceError(message);
          setAutoPlay(false);
        },
      });
    },
    [chapterData, settings.provider, settings.voiceId, settings.rate]
  );

  const handlePlay = useCallback(() => {
    if (isPaused) {
      getVoiceEngine(settings.provider).resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }
    playSloka(currentIndex, autoPlay);
  }, [isPaused, playSloka, currentIndex, autoPlay, settings.provider]);

  const handlePause = useCallback(() => {
    getVoiceEngine(settings.provider).pause();
    setIsPaused(true);
    setIsPlaying(false);
  }, [settings.provider]);

  const handleStop = useCallback(() => {
    stopPlayback();
    setAutoPlay(false);
  }, [stopPlayback]);

  const toggleAutoPlay = useCallback(() => {
    setAutoPlay((prev) => {
      const next = !prev;
      if (next) playSloka(currentIndex, true);
      else stopPlayback();
      return next;
    });
  }, [currentIndex, playSloka, stopPlayback]);

  /* 🧭 Navigation */
  const goTo = useCallback(
    (index: number) => {
      if (!chapterData) return;
      const clamped = Math.max(0, Math.min(index, chapterData.totalSlokas - 1));
      setCurrentIndex(clamped);

      if (autoPlayRef.current || isPlaying) {
        setTimeout(() => playSloka(clamped, autoPlayRef.current), 100);
      }
    },
    [chapterData, isPlaying, playSloka]
  );

  const goPrev = useCallback(() => goTo(currentIndex - 1), [goTo, currentIndex]);
  const goNext = useCallback(() => goTo(currentIndex + 1), [goTo, currentIndex]);
  const goFirst = useCallback(() => goTo(0), [goTo]);
  const goLast = useCallback(() => goTo((chapterData?.totalSlokas ?? 1) - 1), [goTo, chapterData]);

  /* ⌨️ Keyboard shortcuts */
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (isTypingTarget(e.target)) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.code === "Space") {
        e.preventDefault();
        if (isPlaying) handlePause();
        else handlePlay();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleStop();
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goPrev, goNext, isPlaying, handlePlay, handlePause, handleStop]);

  /* ⬇ Single poster download */
  const handleDownloadPoster = useCallback(async () => {
    if (!posterRef.current || !chapterData || !currentSloka) return;

    try {
      const blob = await captureElementAsPngBlob(posterRef.current);
      downloadBlob(
        blob,
        `${chapterData.chapter}-Shloka-${String(currentSloka.number).padStart(2, "0")}.png`
      );
    } catch {
      setBulkMessage("పోస్టర్‌ను రూపొందించడంలో సమస్య వచ్చింది.");
    }
  }, [chapterData, currentSloka]);

  /* ⬇ Bulk poster ZIP */
  const renderSlokaForBulk = useCallback(
    (index: number) =>
      new Promise<HTMLElement | null>((resolve) => {
        const sloka = chapterData?.slokas[index];
        if (!sloka) {
          resolve(null);
          return;
        }
        setBulkSloka(sloka);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve(bulkPosterRef.current));
        });
      }),
    [chapterData]
  );

  const handleDownloadAllPosters = useCallback(async () => {
    if (!chapterData) return;

    bulkCancelRef.current = false;
    setIsBulkDownloading(true);
    setBulkMessage(null);
    setBulkProgress({ current: 0, total: chapterData.totalSlokas });

    try {
      const result = await downloadPosterZip(
        `${chapterData.title || "Geeta"}-${chapterData.chapter}`,
        renderSlokaForBulk,
        chapterData.totalSlokas,
        (p) => setBulkProgress(p),
        () => bulkCancelRef.current
      );

      setBulkMessage(
        result.cancelled ? "డౌన్‌లోడ్ రద్దు చేయబడింది." : "✓ అన్ని పోస్టర్లు డౌన్‌లోడ్ అయ్యాయి."
      );
    } catch {
      setBulkMessage("పోస్టర్లను రూపొందించడంలో సమస్య వచ్చింది.");
    } finally {
      setIsBulkDownloading(false);
      setBulkSloka(null);
      setBulkProgress(null);
    }
  }, [chapterData, renderSlokaForBulk]);

  const cancelBulkDownload = useCallback(() => {
    bulkCancelRef.current = true;
  }, []);

  /* ⬇ PDF */
  const renderPageForPdf = useCallback(
    (sloka: GeetaSloka | null) =>
      new Promise<HTMLElement | null>((resolve) => {
        setPdfSloka(sloka ?? "cover");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve(pdfPageRef.current));
        });
      }),
    []
  );

  const handleDownloadPdf = useCallback(async () => {
    if (!chapterData) return;

    pdfCancelRef.current = false;
    setIsPdfDownloading(true);
    setPdfProgress({ current: 0, total: chapterData.totalSlokas });

    try {
      const result = await downloadChapterPdf(
        chapterData,
        renderPageForPdf,
        (current, total) => setPdfProgress({ current, total }),
        () => pdfCancelRef.current
      );

      setBulkMessage(result.cancelled ? "PDF డౌన్‌లోడ్ రద్దు చేయబడింది." : "✓ PDF డౌన్‌లోడ్ అయ్యింది.");
    } catch {
      setBulkMessage("PDF రూపొందించడంలో సమస్య వచ్చింది.");
    } finally {
      setIsPdfDownloading(false);
      setPdfSloka("cover");
      setPdfProgress(null);
    }
  }, [chapterData, renderPageForPdf]);

  const cancelPdfDownload = useCallback(() => {
    pdfCancelRef.current = true;
  }, []);

  const authorText =
    chapterData?.author ||
    (Array.isArray(fallbackAuthors) ? fallbackAuthors.join(", ") : fallbackAuthors) ||
    "";

  return (
    <Box sx={{ maxWidth: 900, mx: "auto" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: "1.3rem", color: PALETTE.green }}>
            {chapterData?.title || "శ్రీమద్భగవద్గీత"}
          </Typography>
          <Typography sx={{ color: PALETTE.gold, fontWeight: 700 }}>
            {chapterLabel} {chapterData?.chapterName ? `— ${chapterData.chapterName}` : ""}
          </Typography>
        </Box>

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <Select
            value={chapterKey}
            onChange={(e) => {
              stopPlayback();
              setAutoPlay(false);
              setChapterKey(e.target.value as string);
            }}
            aria-label="అధ్యాయం ఎంచుకోండి"
          >
            {Array.from({ length: CHAPTER_COUNT }, (_, i) => i + 1).map((n) => (
              <MenuItem key={n} value={`chapter${n}`}>
                అధ్యాయము {n}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {loading && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

      {loadError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {loadError}
        </Alert>
      )}

      {!loading && !loadError && chapterData && currentSloka && (
        <>
          {chapterData.intro && (
            <Typography
              sx={{ mb: 2, fontSize: "0.9rem", color: PALETTE.text, opacity: 0.85, lineHeight: 1.8 }}
            >
              {chapterData.intro}
            </Typography>
          )}

          {/* =====================================================
              🎧 SWARAMALA RADIO — whole-chapter listening mode.
              Plays through every shloka in this chapter (shloka +
              bhavam) sequentially, independent of the single-shloka
              controls below. Uses the SAME Telugu-only browser
              voice engine, so switching between this and the
              single-shloka "వినండి" button won't conflict — each
              stops any in-progress speech before starting its own.
          ===================================================== */}
          <SwaramalaRadio
            tracks={chapterData.slokas.map((s) => ({
              id: `${chapterData.chapter}-${s.number}`,
              title: `శ్లోకం ${s.number}`,
              subtitle: chapterData.chapterName || chapterLabel,
              text: `${s.text}. భావము. ${s.bhavam}`,
            }))}
          />

          <Box sx={{ textAlign: "center", mb: 1.5 }}>
            <ShlokaNavigation
              current={currentIndex + 1}
              total={totalSlokas}
              onPrev={goPrev}
              onNext={goNext}
              onFirst={goFirst}
              onLast={goLast}
            />
          </Box>

          <Card
            elevation={0}
            sx={{
              mb: 2,
              borderRadius: "18px",
              border: `1px solid ${PALETTE.border}`,
              boxShadow: `0 2px 16px ${alpha("#000000", 0.05)}`,
              outline: isPlaying ? `2px solid ${alpha(PALETTE.gold, 0.6)}` : "none",
              transition: "outline 0.2s ease",
            }}
          >
            <CardContent sx={{ p: { xs: "20px 16px", sm: "28px" } }}>
              {/* 📌 Responsive on-screen poster — no fixedWidth, so it
                  scales to its container and never overflows on mobile. */}
              <GeetaPoster
                ref={posterRef}
                scriptureTitle={chapterData.title}
                chapterLabel={chapterLabel}
                chapterName={chapterData.chapterName}
                author={authorText || undefined}
                sloka={currentSloka}
              />

              {isPlaying && (
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent="center"
                  sx={{ mt: 1.5, color: PALETTE.gold }}
                >
                  <SpeakingBars />
                  <Typography sx={{ fontSize: "0.8rem", fontWeight: 700 }}>
                    🔊 ప్లే అవుతోంది
                  </Typography>
                </Stack>
              )}

              <Divider sx={{ my: 2.5, borderStyle: "dashed" }} />

              {voiceError && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  {voiceError}
                </Alert>
              )}

              <Stack spacing={1.25}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button
                    variant="contained"
                    startIcon={<PlayArrowRoundedIcon />}
                    onClick={handlePlay}
                    disabled={isPlaying}
                    aria-label="శ్లోకం ప్లే చేయండి"
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      background: `linear-gradient(135deg, ${PALETTE.greenSoft}, ${PALETTE.green})`,
                    }}
                  >
                    వినండి
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<PauseRoundedIcon />}
                    onClick={handlePause}
                    disabled={!isPlaying}
                    aria-label="విరామం"
                  >
                    పాజ్
                  </Button>

                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<StopRoundedIcon />}
                    onClick={handleStop}
                    disabled={!isPlaying && !isPaused}
                    aria-label="ఆపు"
                  >
                    ఆపు
                  </Button>

                  <Button
                    variant={autoPlay ? "contained" : "outlined"}
                    startIcon={<RepeatRoundedIcon />}
                    onClick={toggleAutoPlay}
                    aria-pressed={autoPlay}
                    aria-label={autoPlay ? "ఆటో ప్లే ఆపండి" : "ఆటో ప్లే ప్రారంభించండి"}
                    sx={{ textTransform: "none", fontWeight: 700, ...(autoPlay && { bgcolor: PALETTE.gold }) }}
                  >
                    {autoPlay ? "🔊 ఆటో ప్లే ఆన్" : "○ ఆటో ప్లే"}
                  </Button>

                  <Button
                    variant="text"
                    startIcon={<MicRoundedIcon />}
                    onClick={() => setVoiceSettingsOpen(true)}
                    aria-label="వాయిస్ సెట్టింగ్‌లు"
                  >
                    వాయిస్ సెట్టింగ్‌లు
                  </Button>
                </Stack>

                <Typography sx={{ fontSize: "0.78rem", opacity: 0.7 }}>
                  స్థితి: {isPlaying ? "ప్లే అవుతోంది" : isPaused ? "పాజ్ చేయబడింది" : "ఆగింది"}
                  {" · "}ప్రస్తుత శ్లోకం: {currentSloka.number}
                </Typography>
              </Stack>

              <Divider sx={{ my: 2.5, borderStyle: "dashed" }} />

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                <ShareBarPoem targetRef={posterRef} />

                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadRoundedIcon />}
                  onClick={handleDownloadPoster}
                  aria-label="పోస్టర్ డౌన్‌లోడ్ చేయండి"
                  sx={{ textTransform: "none" }}
                >
                  పోస్టర్ డౌన్‌లోడ్
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Box sx={{ textAlign: "center", mb: 3 }}>
            <ShlokaNavigation
              current={currentIndex + 1}
              total={totalSlokas}
              onPrev={goPrev}
              onNext={goNext}
              onFirst={goFirst}
              onLast={goLast}
            />
          </Box>

          <Card
            elevation={0}
            sx={{
              borderRadius: "14px",
              border: `1px dashed ${PALETTE.border}`,
              bgcolor: alpha(PALETTE.gold, 0.04),
              mb: 4,
            }}
          >
            <CardContent>
              <Typography sx={{ fontWeight: 700, mb: 1.5 }}>
                ఈ అధ్యాయం మొత్తం డౌన్‌లోడ్ చేయండి
              </Typography>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <Button
                  variant="contained"
                  startIcon={<DownloadRoundedIcon />}
                  disabled={isBulkDownloading}
                  onClick={handleDownloadAllPosters}
                  aria-label="అన్ని పోస్టర్లు డౌన్‌లోడ్ చేయండి"
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  అన్ని పోస్టర్లు (ZIP)
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<PictureAsPdfRoundedIcon />}
                  disabled={isPdfDownloading}
                  onClick={handleDownloadPdf}
                  aria-label="అధ్యాయం PDF డౌన్‌లోడ్ చేయండి"
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  అధ్యాయం PDF
                </Button>
              </Stack>

              {isBulkDownloading && bulkProgress && (
                <Box sx={{ mt: 2 }}>
                  <Typography sx={{ fontSize: "0.85rem", mb: 0.5 }}>
                    పోస్టర్లు రూపొందుతున్నాయి… {bulkProgress.current} / {bulkProgress.total}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={(bulkProgress.current / bulkProgress.total) * 100}
                    sx={{ borderRadius: 1 }}
                  />
                  <Button size="small" color="error" onClick={cancelBulkDownload} sx={{ mt: 1, textTransform: "none" }}>
                    డౌన్‌లోడ్ రద్దు చేయండి
                  </Button>
                </Box>
              )}

              {isPdfDownloading && pdfProgress && (
                <Box sx={{ mt: 2 }}>
                  <Typography sx={{ fontSize: "0.85rem", mb: 0.5 }}>
                    PDF తయారవుతోంది… {pdfProgress.current} / {pdfProgress.total}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={(pdfProgress.current / pdfProgress.total) * 100}
                    sx={{ borderRadius: 1 }}
                  />
                  <Button size="small" color="error" onClick={cancelPdfDownload} sx={{ mt: 1, textTransform: "none" }}>
                    డౌన్‌లోడ్ రద్దు చేయండి
                  </Button>
                </Box>
              )}

              {bulkMessage && !isBulkDownloading && !isPdfDownloading && (
                <Alert severity={bulkMessage.startsWith("✓") ? "success" : "info"} sx={{ mt: 2 }}>
                  {bulkMessage}
                </Alert>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Offscreen render targets for bulk poster + PDF generation.
          These are always captured at a fixed 680px width so ZIP/PDF
          output stays visually consistent no matter what device
          triggered the download. */}
          {/* Offscreen render targets for bulk poster + PDF generation.
          IMPORTANT: positioned at top:0/left:0 with opacity:0 (NOT pushed
          off-screen via a large negative left offset). Mobile PWA browsers
          apply paint-culling to content far outside the viewport bounds,
          which causes html2canvas to capture a partially-painted/cropped
          snapshot. Keeping it in-viewport-but-invisible avoids that. */}
      <Box
        aria-hidden
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 680,
          opacity: 0,
          pointerEvents: "none",
          zIndex: -1,
          overflow: "visible",
        }}
      >
        {bulkSloka && chapterData && (
          <GeetaPoster
            ref={bulkPosterRef}
            fixedWidth={680}
            scriptureTitle={chapterData.title}
            chapterLabel={chapterLabel}
            chapterName={chapterData.chapterName}
            author={authorText || undefined}
            sloka={bulkSloka}
          />
        )}

        {chapterData && (
          <Box ref={pdfPageRef} sx={{ width: 680, bgcolor: "#FFFDF8", p: 4 }}>
            {pdfSloka === "cover" ? (
              <Box sx={{ textAlign: "center", py: 6 }}>
                <Typography sx={{ fontWeight: 800, fontSize: "1.6rem", color: PALETTE.green, mb: 1 }}>
                  {chapterData.title}
                </Typography>
                <Typography sx={{ fontWeight: 700, color: PALETTE.gold }}>
                  {chapterLabel} {chapterData.chapterName ? `— ${chapterData.chapterName}` : ""}
                </Typography>
                {authorText && (
                  <Typography sx={{ mt: 2, color: PALETTE.greenSoft }}>— {authorText}</Typography>
                )}
              </Box>
            ) : pdfSloka ? (
              <GeetaPoster
                fixedWidth={680}
                scriptureTitle={chapterData.title}
                chapterLabel={chapterLabel}
                chapterName={chapterData.chapterName}
                author={authorText || undefined}
                sloka={pdfSloka}
              />
            ) : null}
          </Box>
        )}
      </Box>

      <VoiceSettingsDialog
        open={voiceSettingsOpen}
        onClose={() => setVoiceSettingsOpen(false)}
        settings={settings}
        onChange={update}
      />
    </Box>
  );
}