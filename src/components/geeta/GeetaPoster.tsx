"use client";

import React, { forwardRef } from "react";
import { Box, Typography } from "@mui/material";
import type { GeetaSloka } from "@/types/geeta";
import "./globals.css";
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
  chapterLabel: string;
  chapterName?: string;
  author?: string;
  sloka: GeetaSloka;
  /**
   * Fixed pixel width for html2canvas capture (poster download / ZIP / PDF).
   * When omitted, the poster is fully responsive (100% of its container) —
   * used for normal on-screen display so it never overflows a mobile
   * viewport.
   */
  fixedWidth?: number;
}

const GeetaPoster = forwardRef<HTMLDivElement, Props>(
  ({ scriptureTitle, chapterLabel, chapterName, author, sloka, fixedWidth }, ref) => {
    const textLines = sloka.text.split("\n").filter(Boolean);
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
            {/* Header block */}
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
                fontSize: { xs: "0.85rem", sm: "0.95rem" },
                letterSpacing: "0.02em",
              }}
            >
              {chapterLabel}
            </Typography>

            {chapterName && (
              <Typography
                sx={{
                  fontFamily: TELUGU_FONT,
                  color: PALETTE.textSoft,
                  fontSize: { xs: "0.78rem", sm: "0.88rem" },
                  mt: 0.25,
                  overflowWrap: "break-word",
                }}
              >
                {chapterName}
              </Typography>
            )}

            {/* Divider with center ornament */}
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

            {/* Shloka number badge */}
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                bgcolor: "rgba(166,106,44,0.08)",
                border: `1px solid ${PALETTE.goldSoft}`,
                borderRadius: "999px",
                px: 2,
                py: 0.5,
                mb: { xs: 2, sm: 2.5 },
              }}
            >
              <Typography
                sx={{
                  fontFamily: TELUGU_FONT,
                  fontWeight: 700,
                  color: PALETTE.gold,
                  fontSize: { xs: "0.82rem", sm: "0.9rem" },
                }}
              >
                శ్లోకం {sloka.number}
              </Typography>
            </Box>

            {/* Verse text — the visual centerpiece */}
            <Box sx={{ mb: hasBhavam || hasExplanation ? 2.75 : 0.5 }}>
              {textLines.map((line, i) => (
                <Typography
                  key={i}
                  sx={{
                    fontFamily: TELUGU_FONT,
                    fontWeight: 500,
                    color: PALETTE.text,
                    fontSize: { xs: "1rem", sm: "1.15rem" },
                    lineHeight: { xs: 1.85, sm: 2 },
                    overflowWrap: "break-word",
                    wordBreak: "break-word",
                  }}
                >
                  {line}
                </Typography>
              ))}
            </Box>

            {(hasBhavam || hasExplanation) && (
              <Box
                sx={{
                  textAlign: "left",
                  bgcolor: "rgba(22,78,67,0.035)",
                  borderRadius: "12px",
                  border: `1px solid ${PALETTE.divider}`,
                  p: { xs: 1.75, sm: 2.25 },
                }}
              >
                {hasBhavam && (
                  <Box sx={{ mb: hasExplanation ? 1.75 : 0 }}>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: PALETTE.gold,
                        fontSize: "0.78rem",
                        letterSpacing: "0.03em",
                        mb: 0.5,
                      }}
                    >
                      భావము
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: TELUGU_FONT,
                        color: PALETTE.text,
                        fontSize: { xs: "0.86rem", sm: "0.94rem" },
                        lineHeight: { xs: 1.7, sm: 1.8 },
                        overflowWrap: "break-word",
                        wordBreak: "break-word",
                      }}
                    >
                      {sloka.bhavam}
                    </Typography>
                  </Box>
                )}

                {hasExplanation && (
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: PALETTE.gold,
                        fontSize: "0.78rem",
                        letterSpacing: "0.03em",
                        mb: 0.5,
                      }}
                    >
                      వివరణ
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: TELUGU_FONT,
                        color: PALETTE.text,
                        fontSize: { xs: "0.86rem", sm: "0.94rem" },
                        lineHeight: { xs: 1.7, sm: 1.8 },
                        overflowWrap: "break-word",
                        wordBreak: "break-word",
                      }}
                    >
                      {sloka.explanation}
                    </Typography>
                  </Box>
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