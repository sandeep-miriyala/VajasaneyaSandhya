"use client";

import React, { forwardRef } from "react";
import { Box, Typography } from "@mui/material";
import type { GeetaSloka } from "@/types/geeta";

const PALETTE = {
  bg: "#F3ECDD",
  card: "#FFFDF8",
  green: "#164E43",
  greenSoft: "#3D6E5F",
  gold: "#A66A2C",
  goldSoft: "#C79A5C",
  text: "#2A342F",
  textSoft: "#5B6963",
  border: "#D9C8A3",
  divider: "#E4D6B4",
};

const TELUGU_FONT = "'Dhurgathi', serif";

interface Props {
  scriptureTitle: string;
  chapterLabel: string; // e.g. "ప్రథమాధ్యాయః" — used with sloka number in the compact header
  chapterName?: string;
  author?: string;
  sloka: GeetaSloka;
  fixedWidth?: number;
  /**
   * Small maharishi portrait/icon shown above the title. Point this at a
   * real asset in /public (e.g. "/maharshi-icon.png"). If omitted, no
   * image renders — the header still looks correct without one.
   */
  maharshiImageSrc?: string;
}

const GeetaPoster = forwardRef<HTMLDivElement, Props>(
  (
    { scriptureTitle, chapterLabel, chapterName, author, sloka, fixedWidth, maharshiImageSrc },
    ref
  ) => {
    // Joined into one continuous line with a middle-dot separator between
    // pādas, instead of stacking each pāda on its own line. Still allows
    // natural word-wrap on narrow widths — a literal unbroken single line
    // would overflow on mobile-width posters.
    const shlokaLine = sloka.text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .join("  ·  ");

    const hasBhavam = Boolean(sloka.bhavam?.trim());
    const hasExplanation = Boolean(sloka.explanation?.trim());

    return (
      <Box
        ref={ref}
        data-poster-root
        lang="te"
        sx={{
          width: fixedWidth ? `${fixedWidth}px` : "100%",
          maxWidth: fixedWidth ? `${fixedWidth}px` : "100%",
          boxSizing: "border-box",
          bgcolor: PALETTE.bg,
          p: { xs: 1.25, sm: 2.5 },
          borderRadius: "18px",
        }}
      >
        <Box
          sx={{
            position: "relative",
            bgcolor: PALETTE.card,
            border: `1.5px solid ${PALETTE.border}`,
            borderRadius: "16px",
            boxSizing: "border-box",
            overflow: "hidden",
          }}
        >
          {/* Top accent band */}
          <Box
            sx={{
              height: 6,
              background: `linear-gradient(90deg, ${PALETTE.gold}, ${PALETTE.green})`,
            }}
          />

          <Box
            sx={{
              px: { xs: 2.5, sm: 4 },
              py: { xs: 3, sm: 4 },
              maxWidth: 560,
              mx: "auto",
              textAlign: "center",
            }}
          >
            {/* Small maharishi image, if provided */}
            {maharshiImageSrc && (
              <Box
                component="img"
                src={maharshiImageSrc}
                alt=""
                aria-hidden="true"
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: `1.5px solid ${PALETTE.goldSoft}`,
                  mx: "auto",
                  mb: 1.25,
                  display: "block",
                }}
              />
            )}

            {/* Header — scripture title, then "chapterLabel śloka N" combined */}
            <Typography
              sx={{
                fontFamily: TELUGU_FONT,
                fontWeight: 800,
                color: PALETTE.green,
                fontSize: { xs: "1.15rem", sm: "1.4rem" },
                lineHeight: 1.3,
                mb: 0.5,
                overflowWrap: "break-word",
              }}
            >
              {scriptureTitle}
            </Typography>

            <Typography
              sx={{
                fontFamily: TELUGU_FONT,
                fontWeight: 700,
                color: PALETTE.gold,
                fontSize: { xs: "0.9rem", sm: "1rem" },
                letterSpacing: "0.02em",
                mb: chapterName ? 0.25 : 0,
              }}
            >
              {chapterLabel} శ్లోకం {sloka.number}
            </Typography>

            {chapterName && (
              <Typography
                sx={{
                  fontFamily: TELUGU_FONT,
                  color: PALETTE.textSoft,
                  fontSize: { xs: "0.78rem", sm: "0.88rem" },
                  overflowWrap: "break-word",
                }}
              >
                {chapterName}
              </Typography>
            )}

            {/* Divider ornament */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 1.25,
                my: { xs: 2, sm: 2.5 },
              }}
            >
              <Box sx={{ flex: 1, height: "1px", bgcolor: PALETTE.divider, maxWidth: 90 }} />
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  bgcolor: PALETTE.gold,
                  flexShrink: 0,
                }}
              />
              <Box sx={{ flex: 1, height: "1px", bgcolor: PALETTE.divider, maxWidth: 90 }} />
            </Box>

            {/* ═══ ŚLOKA — one continuous line ═══ */}
            <Typography
              sx={{
                fontFamily: TELUGU_FONT,
                fontWeight: 600,
                color: PALETTE.text,
                fontSize: { xs: "1rem", sm: "1.15rem" },
                lineHeight: { xs: 1.85, sm: 2 },
                overflowWrap: "break-word",
                wordBreak: "break-word",
                mb: hasBhavam || hasExplanation ? 2.5 : 0.5,
              }}
            >
              {shlokaLine}
            </Typography>

            {/* ═══ BHĀVAM — inline "భావము:" prefix, own paragraph ═══ */}
            {(hasBhavam || hasExplanation) && (
              <Box sx={{ textAlign: "left" }}>
                {hasBhavam && (
                  <Typography
                    sx={{
                      fontFamily: TELUGU_FONT,
                      color: PALETTE.text,
                      fontSize: { xs: "0.9rem", sm: "0.98rem" },
                      lineHeight: { xs: 1.75, sm: 1.85 },
                      overflowWrap: "break-word",
                      wordBreak: "break-word",
                      mb: hasExplanation ? 1.5 : 0,
                    }}
                  >
                    <Box
                      component="span"
                      sx={{ fontWeight: 700, color: PALETTE.gold }}
                    >
                      భావము:{" "}
                    </Box>
                    {sloka.bhavam}
                  </Typography>
                )}

                {hasExplanation && (
                  <Typography
                    sx={{
                      fontFamily: TELUGU_FONT,
                      color: PALETTE.text,
                      fontSize: { xs: "0.9rem", sm: "0.98rem" },
                      lineHeight: { xs: 1.75, sm: 1.85 },
                      overflowWrap: "break-word",
                      wordBreak: "break-word",
                    }}
                  >
                    <Box
                      component="span"
                      sx={{ fontWeight: 700, color: PALETTE.gold }}
                    >
                      వివరణ:{" "}
                    </Box>
                    {sloka.explanation}
                  </Typography>
                )}
              </Box>
            )}

            {author && (
              <>
                <Box
                  sx={{
                    width: 32,
                    height: "1px",
                    bgcolor: PALETTE.divider,
                    mx: "auto",
                    mt: 2.5,
                    mb: 1.25,
                  }}
                />
                <Typography
                  sx={{
                    fontFamily: TELUGU_FONT,
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    color: PALETTE.greenSoft,
                    fontStyle: "italic",
                    overflowWrap: "break-word",
                  }}
                >
                  {author}
                </Typography>
              </>
            )}
          </Box>

          {/* Bottom accent band */}
          <Box
            sx={{
              height: 6,
              background: `linear-gradient(90deg, ${PALETTE.green}, ${PALETTE.gold})`,
            }}
          />
        </Box>
      </Box>
    );
  }
);

GeetaPoster.displayName = "GeetaPoster";
export default GeetaPoster;