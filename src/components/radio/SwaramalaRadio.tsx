"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box, Typography, IconButton, Slide, Snackbar, alpha } from "@yuktishaalaa/yuktai/ui";

import { PlayArrowRounded as PlayArrowRoundedIcon } from "../../lib/yuktai-icons";
import { PauseRounded as PauseRoundedIcon } from "../../lib/yuktai-icons";
import { SkipPreviousRounded as SkipPreviousRoundedIcon } from "../../lib/yuktai-icons";
import { SkipNextRounded as SkipNextRoundedIcon } from "../../lib/yuktai-icons";
import { ShuffleRounded as ShuffleRoundedIcon } from "../../lib/yuktai-icons";
import { TuneRounded as TuneRoundedIcon } from "../../lib/yuktai-icons";
import { GraphicEqRounded as GraphicEqRoundedIcon } from "../../lib/yuktai-icons";

import VoiceMusicSheet from "./VoiceMusicSheet";
import { browserVoiceEngine } from "@/lib/voice/browserEngine";
import { VoiceOption } from "@/lib/voice/types";
import { RadioTrack } from "@/types/radio";
import { BACKGROUND_TRACKS, BACKGROUND_MUSIC_VOLUME } from "@/config/backgroundMusic";

/* -------------------------------------------------------------------------
   ELDER-FRIENDLY DESIGN NOTES
   - Every icon button has a visible text label under/next to it — no
     icon-only controls that require guessing what they do.
   - Touch targets are 56px+ (large), main Play/Pause is 80px.
   - Font sizes are larger throughout (0.95rem minimum for any label,
     1.5rem+ for the poem title).
   - High-contrast dark card with a bright accent color for the primary
     action, so Play/Pause is unmistakable.
   - Slower default speech rate (0.8 instead of the earlier 0.95) — easier
     to follow for listeners who prefer a slower spoken pace.
   - Shuffle/voice/music options are present but visually secondary and
     clearly labeled in Telugu, not just icons.
------------------------------------------------------------------------- */

const PALETTE = {
  cardBg: "#0E1524",
  cardBgLight: "#141D30",
  accent: "#5B8DEF",
  text: "#F7FAFF",
  textMuted: "#B7C2D6",
  border: "rgba(255,255,255,0.10)",
};

const VOICE_ID_KEY = "swaramala_voice_id";
const BG_ID_KEY = "swaramala_bg_id";

// Slower default rate for easier listening.
const DEFAULT_SPEECH_RATE = 0.8;

// Rough speaking-speed estimate (Telugu chars/sec) used only to render an
// approximate remaining-time label — TTS has no real duration API.
const EST_CHARS_PER_SEC = 11;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

interface Props {
  tracks: RadioTrack[];
}

export default function SwaramalaRadio({ tracks }: Props) {
  const [order, setOrder] = useState<number[]>(() => tracks.map((_, i) => i));
  const [position, setPosition] = useState(0); // index into `order`
  const [shuffle, setShuffle] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [voiceId, setVoiceId] = useState<string | null>(null);
  const [voiceReady, setVoiceReady] = useState(false);

  const [bgId, setBgId] = useState("none");
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);

  const [sheetOpen, setSheetOpen] = useState(false);

  const [progress, setProgress] = useState(0); // 0..1
  const [elapsed, setElapsed] = useState(0);
  const elapsedTimerRef = useRef<number | null>(null);

  const [nowPlayingToast, setNowPlayingToast] = useState<string | null>(null);
  const [voiceErrorToast, setVoiceErrorToast] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);

  /* ---------------------------------------------------------------------
     Reset playback state if the track list itself changes (e.g. a new
     search filters the poems) — prevents pointing at a stale index.
  --------------------------------------------------------------------- */
  useEffect(() => {
    setOrder(tracks.map((_, i) => i));
    setPosition(0);
    setShuffle(false);
    browserVoiceEngine.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
    setElapsed(0);
  }, [tracks]);

  const trackIndex = order[position] ?? 0;
  const currentTrack = tracks[trackIndex] ?? null;
  const estimatedTotal = currentTrack
    ? currentTrack.text.length / EST_CHARS_PER_SEC
    : 0;

  /* ---------------------------------------------------------------------
     Load Telugu voices + restore saved preferences
  --------------------------------------------------------------------- */
  useEffect(() => {
    let cancelled = false;

    browserVoiceEngine.getVoices().then((list) => {
      if (cancelled) return;
      setVoices(list);
      setVoiceReady(true);

      let savedVoice: string | null = null;
      let savedBg: string | null = null;
      try {
        savedVoice = localStorage.getItem(VOICE_ID_KEY);
        savedBg = localStorage.getItem(BG_ID_KEY);
      } catch {
        /* localStorage unavailable — ignore */
      }

      if (savedVoice && list.some((v) => v.id === savedVoice)) {
        setVoiceId(savedVoice);
      } else if (list.length) {
        setVoiceId(list[0].id);
      }

      if (savedBg && BACKGROUND_TRACKS.some((t) => t.id === savedBg)) {
        setBgId(savedBg);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------------------------------------------------------------
     Background music element — separate <audio>, low volume, looping
  --------------------------------------------------------------------- */
  useEffect(() => {
    const track = BACKGROUND_TRACKS.find((t) => t.id === bgId);

    if (!bgAudioRef.current) {
      bgAudioRef.current = new Audio();
      bgAudioRef.current.loop = true;
      bgAudioRef.current.volume = BACKGROUND_MUSIC_VOLUME;
    }

    const el = bgAudioRef.current;

    if (!track || !track.url) {
      el.pause();
      el.src = "";
      return;
    }

    if (el.src !== track.url) {
      el.src = track.url;
    }

    if (isPlaying) {
      el.play().catch(() => {
        /* autoplay may be blocked until user gesture — speech still plays */
      });
    } else {
      el.pause();
    }
  }, [bgId, isPlaying]);

  useEffect(() => {
    return () => {
      bgAudioRef.current?.pause();
      browserVoiceEngine.stop();
    };
  }, []);

  /* ---------------------------------------------------------------------
     Elapsed-time ticker
  --------------------------------------------------------------------- */
  useEffect(() => {
    if (isPlaying) {
      elapsedTimerRef.current = window.setInterval(() => {
        setElapsed((prev) => prev + 0.25);
      }, 250);
    } else if (elapsedTimerRef.current) {
      window.clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }

    return () => {
      if (elapsedTimerRef.current) window.clearInterval(elapsedTimerRef.current);
    };
  }, [isPlaying]);

  /* ---------------------------------------------------------------------
     Sticky mini-player when the main card scrolls out of view
  --------------------------------------------------------------------- */
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setShowMiniPlayer(!entry.isIntersecting && isPlaying),
      { threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isPlaying]);

  /* ---------------------------------------------------------------------
     Core playback
  --------------------------------------------------------------------- */
  const playAt = useCallback(
    (pos: number) => {
      const idx = order[pos];
      const track = tracks[idx];
      if (!track) return;

      browserVoiceEngine.stop();
      setProgress(0);
      setElapsed(0);
      setIsPaused(false);
      setIsPlaying(true);
      setVoiceErrorToast(null);

      const utterance = new SpeechSynthesisUtterance(track.text);
      utterance.lang = "te-IN";
      utterance.rate = DEFAULT_SPEECH_RATE;

      const chosen = voices.find((v) => v.id === voiceId);
      if (chosen) {
        const sysVoice = window.speechSynthesis
          .getVoices()
          .find((v) => v.voiceURI === chosen.id);
        if (sysVoice) utterance.voice = sysVoice;
      }

      utterance.onboundary = (e) => {
        if (track.text.length > 0) {
          setProgress(Math.min(1, e.charIndex / track.text.length));
        }
      };

      utterance.onend = () => {
        setIsPlaying(false);
        setProgress(1);

        const nextPos = pos + 1;
        if (nextPos < order.length) {
          const nextTrack = tracks[order[nextPos]];
          setNowPlayingToast(nextTrack ? `తర్వాత వినబోయేది: ${nextTrack.title}` : null);
          setPosition(nextPos);
          setTimeout(() => playAt(nextPos), 300);
        }
      };

      utterance.onerror = () => {
        setIsPlaying(false);
        setVoiceErrorToast("ధ్వనిని ప్లే చేయడంలో సమస్య వచ్చింది. మళ్ళీ ప్రయత్నించండి.");
      };

      if (!voices.length) {
        setVoiceErrorToast(
          "ఈ పరికరంలో తెలుగు వాయిస్ కనబడలేదు. Microsoft Edge బ్రౌజర్ వాడండి."
        );
        setIsPlaying(false);
        return;
      }

      window.speechSynthesis.speak(utterance);
    },
    [order, tracks, voices, voiceId]
  );

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    playAt(position);
  }, [isPlaying, isPaused, playAt, position]);

  const goNext = useCallback(() => {
    const nextPos = Math.min(position + 1, order.length - 1);
    setPosition(nextPos);
    playAt(nextPos);
  }, [position, order.length, playAt]);

  const goPrev = useCallback(() => {
    const prevPos = Math.max(position - 1, 0);
    setPosition(prevPos);
    playAt(prevPos);
  }, [position, playAt]);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => {
      const next = !prev;
      const currentTrackIdx = order[position];

      if (next) {
        const rest = tracks
          .map((_, i) => i)
          .filter((i) => i !== currentTrackIdx)
          .sort(() => Math.random() - 0.5);
        setOrder([currentTrackIdx, ...rest]);
        setPosition(0);
      } else {
        const linear = tracks.map((_, i) => i);
        setOrder(linear);
        setPosition(currentTrackIdx);
      }

      return next;
    });
  }, [order, position, tracks]);

  const handleSelectVoice = useCallback((id: string) => {
    setVoiceId(id);
    try {
      localStorage.setItem(VOICE_ID_KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  const handlePreviewVoice = useCallback(
    (id: string) => {
      const chosen = voices.find((v) => v.id === id);
      if (!chosen) return;

      const utter = new SpeechSynthesisUtterance("నమస్కారం, ఇది స్వరం నమూనా.");
      utter.lang = "te-IN";
      utter.rate = DEFAULT_SPEECH_RATE;

      const sysVoice = window.speechSynthesis
        .getVoices()
        .find((v) => v.voiceURI === chosen.id);
      if (sysVoice) utter.voice = sysVoice;

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    },
    [voices]
  );

  const handleSelectBg = useCallback((id: string) => {
    setBgId(id);
    try {
      localStorage.setItem(BG_ID_KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  const selectedVoiceLabel = useMemo(
    () => voices.find((v) => v.id === voiceId)?.label ?? "స్వరం ఎంచుకోండి",
    [voices, voiceId]
  );

  const selectedBgLabel = useMemo(
    () => BACKGROUND_TRACKS.find((t) => t.id === bgId)?.label ?? "నేపథ్య సంగీతం లేదు",
    [bgId]
  );

  if (!currentTrack) return null;

  const remaining = Math.max(0, estimatedTotal - elapsed);

  return (
    <>
      <Box
        ref={cardRef}
        data-on-dark
        sx={{
          maxWidth: 680,
          mx: "auto",
          mb: 3,
          borderRadius: "22px",
          bgcolor: PALETTE.cardBg,
          border: `1px solid ${PALETTE.border}`,
          boxShadow: `0 8px 32px ${alpha("#000000", 0.4)}`,
          p: { xs: 2.5, sm: 3.5 },
          color: PALETTE.text,
        }}
      >
        {/* Status row */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2.5,
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              bgcolor: PALETTE.cardBgLight,
              borderRadius: "999px",
              px: 1.75,
              py: 0.75,
            }}
          >
            <GraphicEqRoundedIcon
              sx={{ color: isPlaying ? PALETTE.accent : PALETTE.textMuted }}
            />
            <Typography sx={{ fontSize: "0.95rem", fontWeight: 700 }}>
              {isPlaying ? "వినిపిస్తోంది" : isPaused ? "ఆగింది" : "సిద్ధంగా ఉంది"}
            </Typography>
          </Box>

          <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: PALETTE.textMuted }}>
            {position + 1} / {tracks.length}
          </Typography>
        </Box>

        {/* Track info — large, easy to read */}
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: { xs: "1.6rem", sm: "1.8rem" },
            lineHeight: 1.3,
            mb: 0.75,
          }}
        >
          {currentTrack.title}
        </Typography>

        {currentTrack.subtitle && (
          <Typography sx={{ fontSize: "1rem", color: PALETTE.textMuted, mb: 3 }}>
            {currentTrack.subtitle}
          </Typography>
        )}

        {/* Transport controls — big, with text labels, not icon-only */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: { xs: 2, sm: 3 },
            mb: 3,
            flexWrap: "wrap",
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
            <IconButton
              onClick={goPrev}
              disabled={position === 0}
              aria-label="మునుపటి పద్యం"
              sx={{
                width: 56,
                height: 56,
                color: PALETTE.text,
                bgcolor: PALETTE.cardBgLight,
                "&.Mui-disabled": { color: alpha(PALETTE.text, 0.25) },
              }}
            >
              <SkipPreviousRoundedIcon sx={{ fontSize: 30 }} />
            </IconButton>
            <Typography sx={{ fontSize: "0.78rem", color: PALETTE.textMuted, fontWeight: 600 }}>
              మునుపటిది
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
            <IconButton
              onClick={handlePlayPause}
              aria-label={isPlaying ? "ఆపండి" : "వినండి"}
              disabled={!voiceReady || voices.length === 0}
              sx={{
                width: 80,
                height: 80,
                bgcolor: PALETTE.accent,
                color: "#fff",
                "&:hover": { bgcolor: alpha(PALETTE.accent, 0.85) },
                "&.Mui-disabled": { bgcolor: alpha(PALETTE.accent, 0.3), color: "#fff" },
              }}
            >
              {isPlaying ? (
                <PauseRoundedIcon sx={{ fontSize: 40 }} />
              ) : (
                <PlayArrowRoundedIcon sx={{ fontSize: 40 }} />
              )}
            </IconButton>
            <Typography sx={{ fontSize: "0.85rem", color: PALETTE.text, fontWeight: 700 }}>
              {isPlaying ? "ఆపండి" : "వినండి"}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
            <IconButton
              onClick={goNext}
              disabled={position === order.length - 1}
              aria-label="తర్వాతి పద్యం"
              sx={{
                width: 56,
                height: 56,
                color: PALETTE.text,
                bgcolor: PALETTE.cardBgLight,
                "&.Mui-disabled": { color: alpha(PALETTE.text, 0.25) },
              }}
            >
              <SkipNextRoundedIcon sx={{ fontSize: 30 }} />
            </IconButton>
            <Typography sx={{ fontSize: "0.78rem", color: PALETTE.textMuted, fontWeight: 600 }}>
              తర్వాతిది
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
            <IconButton
              onClick={toggleShuffle}
              aria-label={shuffle ? "క్రమం లేకుండా ఆఫ్ చేయండి" : "క్రమం లేకుండా వినండి"}
              aria-pressed={shuffle}
              sx={{
                width: 56,
                height: 56,
                bgcolor: shuffle ? alpha(PALETTE.accent, 0.18) : PALETTE.cardBgLight,
                color: shuffle ? PALETTE.accent : PALETTE.textMuted,
              }}
            >
              <ShuffleRoundedIcon sx={{ fontSize: 26 }} />
            </IconButton>
            <Typography
              sx={{
                fontSize: "0.78rem",
                color: shuffle ? PALETTE.accent : PALETTE.textMuted,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              క్రమం లేకుండా
            </Typography>
          </Box>
        </Box>

        {/* Voice / Background music quick-open row — clearly labeled buttons */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
            mb: 3,
          }}
        >
          <Box
            onClick={() => setSheetOpen(true)}
            role="button"
            tabIndex={0}
            aria-label="స్వరం ఎంచుకోవడానికి తెరవండి"
            onKeyDown={(e) => e.key === "Enter" && setSheetOpen(true)}
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              bgcolor: PALETTE.cardBgLight,
              borderRadius: "14px",
              px: 2,
              py: 1.5,
              cursor: "pointer",
              border: `1px solid ${PALETTE.border}`,
              minHeight: 60,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: "0.8rem", color: PALETTE.textMuted, mb: 0.25 }}>
                స్వరం
              </Typography>
              <Typography
                sx={{
                  fontSize: "1rem",
                  fontWeight: 700,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                🎙️ {selectedVoiceLabel}
              </Typography>
            </Box>
            <TuneRoundedIcon sx={{ color: PALETTE.textMuted, flexShrink: 0, fontSize: 26 }} />
          </Box>

          <Box
            onClick={() => setSheetOpen(true)}
            role="button"
            tabIndex={0}
            aria-label="నేపథ్య సంగీతం ఎంచుకోవడానికి తెరవండి"
            onKeyDown={(e) => e.key === "Enter" && setSheetOpen(true)}
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              bgcolor: PALETTE.cardBgLight,
              borderRadius: "14px",
              px: 2,
              py: 1.5,
              cursor: "pointer",
              border: `1px solid ${PALETTE.border}`,
              minHeight: 60,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: "0.8rem", color: PALETTE.textMuted, mb: 0.25 }}>
                నేపథ్య సంగీతం
              </Typography>
              <Typography
                sx={{
                  fontSize: "1rem",
                  fontWeight: 700,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {selectedBgLabel}
              </Typography>
            </Box>
            <TuneRoundedIcon sx={{ color: PALETTE.textMuted, flexShrink: 0, fontSize: 26 }} />
          </Box>
        </Box>

        {/* Progress bar with elapsed / remaining time — bigger, clearer */}
        <Box>
          <Typography sx={{ fontSize: "0.85rem", color: PALETTE.textMuted, mb: 1 }}>
            నిడివి
          </Typography>

          <Box
            sx={{
              position: "relative",
              height: 6,
              borderRadius: 3,
              bgcolor: alpha(PALETTE.textMuted, 0.25),
              mb: 1,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: `${progress * 100}%`,
                borderRadius: 3,
                bgcolor: PALETTE.accent,
                transition: "width 0.15s linear",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: `${progress * 100}%`,
                width: 14,
                height: 14,
                borderRadius: "50%",
                bgcolor: PALETTE.accent,
                border: "2px solid #fff",
                transform: "translate(-50%, -50%)",
              }}
            />
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "0.85rem", color: PALETTE.textMuted, fontWeight: 600 }}>
              {formatTime(elapsed)}
            </Typography>
            <Typography sx={{ fontSize: "0.85rem", color: PALETTE.textMuted, fontWeight: 600 }}>
              −{formatTime(remaining)}
            </Typography>
          </Box>
        </Box>
      </Box>

      <VoiceMusicSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        voices={voices}
        selectedVoiceId={voiceId}
        onSelectVoice={handleSelectVoice}
        onPreviewVoice={handlePreviewVoice}
        backgroundTracks={BACKGROUND_TRACKS}
        selectedBgId={bgId}
        onSelectBg={handleSelectBg}
      />

      {/* Sticky mini-player once the main card scrolls out of view */}
      <Slide direction="up" in={showMiniPlayer} mountOnEnter unmountOnExit>
        <Box
          sx={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: (t) => t.zIndex.snackbar,
            bgcolor: PALETTE.cardBg,
            borderTop: `1px solid ${PALETTE.border}`,
            px: 2,
            py: 1.25,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              sx={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: PALETTE.text,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {currentTrack.title}
            </Typography>
            <Box
              sx={{
                height: 4,
                borderRadius: 2,
                bgcolor: alpha(PALETTE.textMuted, 0.25),
                mt: 0.5,
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  height: "100%",
                  width: `${progress * 100}%`,
                  bgcolor: PALETTE.accent,
                }}
              />
            </Box>
          </Box>

          <IconButton
            onClick={goPrev}
            disabled={position === 0}
            aria-label="మునుపటి పద్యం"
            sx={{ color: PALETTE.text, width: 48, height: 48 }}
          >
            <SkipPreviousRoundedIcon />
          </IconButton>

          <IconButton
            onClick={handlePlayPause}
            aria-label={isPlaying ? "ఆపండి" : "వినండి"}
            sx={{ bgcolor: PALETTE.accent, color: "#fff", width: 52, height: 52 }}
          >
            {isPlaying ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
          </IconButton>

          <IconButton
            onClick={goNext}
            disabled={position === order.length - 1}
            aria-label="తర్వాతి పద్యం"
            sx={{ color: PALETTE.text, width: 48, height: 48 }}
          >
            <SkipNextRoundedIcon />
          </IconButton>
        </Box>
      </Slide>

      <Snackbar
        open={!!nowPlayingToast}
        autoHideDuration={3000}
        onClose={() => setNowPlayingToast(null)}
        message={
          <Typography sx={{ fontSize: "0.95rem" }}>{nowPlayingToast}</Typography>
        }
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />

      <Snackbar
        open={!!voiceErrorToast}
        autoHideDuration={4500}
        onClose={() => setVoiceErrorToast(null)}
        message={
          <Typography sx={{ fontSize: "0.95rem" }}>{voiceErrorToast}</Typography>
        }
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </>
  );
}