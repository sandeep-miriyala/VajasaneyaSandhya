"use client";

import React, { forwardRef } from "react";
import { Box, Typography } from "@mui/material";
import type { GeetaSloka } from "@/types/geeta";

const PALETTE = {
  bg: "#F7F3EA",
  card: "#FFFDF8",
  green: "#164E43",
  greenSoft: "#2D6A5A",
  gold: "#A66A2C",
  text: "#24332F",
  border: "#D6C7A8",
};

interface Props {
  scriptureTitle: string;
  chapterLabel: string;
  chapterName?: string;
  author?: string;
  sloka: GeetaSloka;
  /**
   * Fixed pixel width for html2canvas capture (poster download / ZIP / PDF).
   * When omitted, the poster is fully responsive (100% of its container) —
   * this is what should be used for normal on-screen display so it never
   * overflows a mobile viewport.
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
          p: { xs: 1.5, sm: 3 },
          borderRadius: "16px",
        }}
      >
        <Box
          sx={{
            bgcolor: PALETTE.card,
            border: `2px solid ${PALETTE.border}`,
            borderRadius: "14px",
            p: { xs: 2, sm: 3 },
            textAlign: "center",
            boxSizing: "border-box",
            overflowWrap: "break-word",
            wordBreak: "break-word",
          }}
        >
          <Typography
            sx={{
              fontFamily: "'Noto Serif Telugu', serif",
              fontWeight: 800,
              color: PALETTE.green,
              fontSize: { xs: "1.05rem", sm: "1.3rem" },
              mb: 0.5,
              overflowWrap: "break-word",
            }}
          >
            {scriptureTitle}
          </Typography>

          <Typography
            sx={{
              fontFamily: "'Noto Serif Telugu', serif",
              fontWeight: 700,
              color: PALETTE.gold,
              fontSize: { xs: "0.88rem", sm: "1rem" },
              mb: 0.25,
            }}
          >
            {chapterLabel}
          </Typography>

          {chapterName && (
            <Typography
              sx={{
                fontFamily: "'Noto Serif Telugu', serif",
                color: PALETTE.greenSoft,
                fontSize: { xs: "0.82rem", sm: "0.95rem" },
                mb: 1.5,
                overflowWrap: "break-word",
              }}
            >
              {chapterName}
            </Typography>
          )}

          <Box
            sx={{
              width: 40,
              height: 3,
              bgcolor: PALETTE.gold,
              mx: "auto",
              mb: 1.75,
              borderRadius: 2,
            }}
          />

          <Typography
            sx={{
              fontFamily: "'Noto Serif Telugu', serif",
              fontWeight: 700,
              color: PALETTE.green,
              fontSize: { xs: "0.85rem", sm: "0.95rem" },
              mb: 1.25,
            }}
          >
            శ్లోకం {sloka.number}
          </Typography>

          <Box sx={{ mb: hasBhavam || hasExplanation ? 2 : 0 }}>
            {textLines.map((line, i) => (
              <Typography
                key={i}
                sx={{
                  fontFamily: "'Noto Serif Telugu', serif",
                  color: PALETTE.text,
                  fontSize: { xs: "0.92rem", sm: "1.05rem" },
                  lineHeight: { xs: 1.7, sm: 1.85 },
                  overflowWrap: "break-word",
                  wordBreak: "break-word",
                }}
              >
                {line}
              </Typography>
            ))}
          </Box>

          {hasBhavam && (
            <Box sx={{ textAlign: "left", mb: hasExplanation ? 1.5 : 0 }}>
              <Typography
                sx={{ fontWeight: 700, color: PALETTE.gold, fontSize: "0.85rem", mb: 0.4 }}
              >
                భావము
              </Typography>
              <Typography
                sx={{
                  fontFamily: "'Noto Serif Telugu', serif",
                  color: PALETTE.text,
                  fontSize: { xs: "0.85rem", sm: "0.92rem" },
                  lineHeight: { xs: 1.65, sm: 1.75 },
                  overflowWrap: "break-word",
                  wordBreak: "break-word",
                }}
              >
                {sloka.bhavam}
              </Typography>
            </Box>
          )}

          {hasExplanation && (
            <Box sx={{ textAlign: "left" }}>
              <Typography
                sx={{ fontWeight: 700, color: PALETTE.gold, fontSize: "0.85rem", mb: 0.4 }}
              >
                వివరణ
              </Typography>
              <Typography
                sx={{
                  fontFamily: "'Noto Serif Telugu', serif",
                  color: PALETTE.text,
                  fontSize: { xs: "0.85rem", sm: "0.92rem" },
                  lineHeight: { xs: 1.65, sm: 1.75 },
                  overflowWrap: "break-word",
                  wordBreak: "break-word",
                }}
              >
                {sloka.explanation}
              </Typography>
            </Box>
          )}

          {author && (
            <Typography
              sx={{
                mt: hasBhavam || hasExplanation ? 2 : 1.5,
                fontSize: "0.78rem",
                fontWeight: 600,
                color: PALETTE.greenSoft,
                overflowWrap: "break-word",
              }}
            >
              — {author}
            </Typography>
          )}
        </Box>
      </Box>
    );
  }
);

GeetaPoster.displayName = "GeetaPoster";
export default GeetaPoster;