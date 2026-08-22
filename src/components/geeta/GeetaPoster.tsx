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
}

const GeetaPoster = forwardRef<HTMLDivElement, Props>(
  ({ scriptureTitle, chapterLabel, chapterName, author, sloka }, ref) => {
    const textLines = sloka.text.split("\n").filter(Boolean);

    return (
      <Box
        ref={ref}
        data-poster-root
        lang="te"
        sx={{ width: 640, bgcolor: PALETTE.bg, p: 3, borderRadius: "16px" }}
      >
        <Box
          sx={{
            bgcolor: PALETTE.card,
            border: `2px solid ${PALETTE.border}`,
            borderRadius: "14px",
            p: 3.5,
            textAlign: "center",
          }}
        >
          <Typography
            sx={{
              fontFamily: "'Noto Serif Telugu', serif",
              fontWeight: 800,
              color: PALETTE.green,
              fontSize: "1.3rem",
              mb: 0.5,
            }}
          >
            {scriptureTitle}
          </Typography>

          <Typography
            sx={{
              fontFamily: "'Noto Serif Telugu', serif",
              fontWeight: 700,
              color: PALETTE.gold,
              fontSize: "1rem",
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
                fontSize: "0.95rem",
                mb: 2,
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
              mb: 2.5,
              borderRadius: 2,
            }}
          />

          <Typography
            sx={{
              fontFamily: "'Noto Serif Telugu', serif",
              fontWeight: 700,
              color: PALETTE.green,
              fontSize: "0.95rem",
              mb: 1.5,
            }}
          >
            శ్లోకం {sloka.number}
          </Typography>

          <Box sx={{ mb: 2.5 }}>
            {textLines.map((line, i) => (
              <Typography
                key={i}
                sx={{
                  fontFamily: "'Noto Serif Telugu', serif",
                  color: PALETTE.text,
                  fontSize: "1.05rem",
                  lineHeight: 1.9,
                }}
              >
                {line}
              </Typography>
            ))}
          </Box>

          {sloka.bhavam && (
            <Box sx={{ textAlign: "left", mb: sloka.explanation ? 2 : 0 }}>
              <Typography
                sx={{ fontWeight: 700, color: PALETTE.gold, fontSize: "0.85rem", mb: 0.5 }}
              >
                భావము
              </Typography>
              <Typography
                sx={{
                  fontFamily: "'Noto Serif Telugu', serif",
                  color: PALETTE.text,
                  fontSize: "0.92rem",
                  lineHeight: 1.8,
                }}
              >
                {sloka.bhavam}
              </Typography>
            </Box>
          )}

          {sloka.explanation && (
            <Box sx={{ textAlign: "left" }}>
              <Typography
                sx={{ fontWeight: 700, color: PALETTE.gold, fontSize: "0.85rem", mb: 0.5 }}
              >
                వివరణ
              </Typography>
              <Typography
                sx={{
                  fontFamily: "'Noto Serif Telugu', serif",
                  color: PALETTE.text,
                  fontSize: "0.92rem",
                  lineHeight: 1.8,
                }}
              >
                {sloka.explanation}
              </Typography>
            </Box>
          )}

          {author && (
            <Typography sx={{ mt: 3, fontSize: "0.78rem", fontWeight: 600, color: PALETTE.greenSoft }}>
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