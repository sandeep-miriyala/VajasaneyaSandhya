"use client";

import React, { forwardRef, useState } from "react";
import { Box, Typography } from "@yuktishaalaa/yuktai/ui";
import type { GeetaSloka } from "@/types/geeta";

const PALETTE = {
  bg: "#F3ECDD",
  card: "#FFFDF8",
  green: "#164E43",
  greenSoft: "#3D6E5F",
  gold: "#8A5520", // తెలుపుపై చిన్న అక్షరాలకు 4.5:1 పైన (పాతది #A66A2C = 4.37)
  goldSoft: "#C79A5C",
  text: "#2A342F",
  textSoft: "#5B6963",
  border: "#D9C8A3",
  divider: "#E4D6B4",
};

const TELUGU_FONT = "'Dhurgathi', serif";

interface Props {
  scriptureTitle: string;
  /** e.g. "అధ్యాయము 1" — the chapter number label, NOT the chapter name */
  chapterLabel: string;
  /** e.g. "ప్రథమాధ్యాయః" — the chapter's actual name/title */
  chapterName?: string;
  author?: string;
  sloka: GeetaSloka;
  fixedWidth?: number;
  /**
   * Side illustration (e.g. the praying child / sunrise scene). Renders
   * as a full-bleed image filling the left column on wide layouts, and
   * stacks above the text on narrow ones. Point this at a real asset in
   * /public. If missing or fails to load, the layout falls back
   * automatically to a single centered column — same as before.
   */
  sideImageSrc?: string;
  sideImageAlt?: string;
}

const GeetaPoster = forwardRef<HTMLDivElement, Props>(
  (
    {
      scriptureTitle,
      chapterLabel,
      chapterName,
      author,
      sloka,
      fixedWidth,
      sideImageSrc,
      sideImageAlt = "",
    },
    ref
  ) => {
    const [imgFailed, setImgFailed] = useState(false);
    const showSideImage = Boolean(sideImageSrc) && !imgFailed;

    const shlokaLine = sloka.text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .join("  ·  ");

    const hasBhavam = Boolean(sloka.bhavam?.trim());
    const hasExplanation = Boolean(sloka.explanation?.trim());

    const TextContent = (
      <Box sx={{ textAlign: showSideImage ? { xs: "center", sm: "left" } : "center" }}>
        <Typography
          sx={{
            fontFamily: TELUGU_FONT,
            fontWeight: 800,
            color: PALETTE.green,
            fontSize: { xs: "1.25rem", sm: showSideImage ? "1.35rem" : "1.55rem" },
            lineHeight: 1.3,
            mb: 0.75,
            overflowWrap: "break-word",
          }}
        >
          {scriptureTitle}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: showSideImage ? { xs: "center", sm: "flex-start" } : "center",
            flexWrap: "wrap",
            columnGap: 0.75,
            mb: chapterName ? 0.5 : 0,
          }}
        >
          <Typography
            sx={{
              fontFamily: TELUGU_FONT,
              fontWeight: 700,
              color: PALETTE.gold,
              fontSize: { xs: "0.95rem", sm: "1.05rem" },
              letterSpacing: "0.02em",
            }}
          >
            {chapterLabel}
          </Typography>
          <Typography
            sx={{ fontFamily: TELUGU_FONT, fontWeight: 700, color: PALETTE.gold, opacity: 0.55 }}
          >
            ·
          </Typography>
          <Typography
            sx={{
              fontFamily: TELUGU_FONT,
              fontWeight: 700,
              color: PALETTE.gold,
              fontSize: { xs: "0.95rem", sm: "1.05rem" },
              letterSpacing: "0.02em",
            }}
          >
            శ్లోకం {sloka.number}
          </Typography>
        </Box>

        {chapterName && (
          <Typography
            sx={{
              fontFamily: TELUGU_FONT,
              color: PALETTE.textSoft,
              fontSize: { xs: "0.82rem", sm: "0.92rem" },
              overflowWrap: "break-word",
            }}
          >
            {chapterName}
          </Typography>
        )}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: showSideImage ? { xs: "center", sm: "flex-start" } : "center",
            gap: 1.25,
            my: { xs: 2, sm: 2.5 },
          }}
        >
          <Box sx={{ width: 60, height: "1px", bgcolor: PALETTE.divider }} />
          <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: PALETTE.gold, flexShrink: 0 }} />
          {!showSideImage && <Box sx={{ width: 60, height: "1px", bgcolor: PALETTE.divider }} />}
        </Box>

        <Typography
          sx={{
            fontFamily: TELUGU_FONT,
            fontWeight: 600,
            color: PALETTE.text,
            fontSize: { xs: "1.05rem", sm: showSideImage ? "1.15rem" : "1.3rem" },
            lineHeight: { xs: 1.85, sm: 2 },
            overflowWrap: "break-word",
            wordBreak: "break-word",
            mb: hasBhavam || hasExplanation ? 2.5 : 0.5,
          }}
        >
          {shlokaLine}
        </Typography>

        {(hasBhavam || hasExplanation) && (
          <Box sx={{ textAlign: "left" }}>
            {hasBhavam && (
              <Typography
                sx={{
                  fontFamily: TELUGU_FONT,
                  color: PALETTE.text,
                  fontSize: { xs: "0.92rem", sm: "1rem" },
                  lineHeight: { xs: 1.75, sm: 1.85 },
                  overflowWrap: "break-word",
                  wordBreak: "break-word",
                  mb: hasExplanation ? 1.5 : 0,
                }}
              >
                <Box component="span" sx={{ fontWeight: 700, color: PALETTE.gold }}>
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
                  fontSize: { xs: "0.92rem", sm: "1rem" },
                  lineHeight: { xs: 1.75, sm: 1.85 },
                  overflowWrap: "break-word",
                  wordBreak: "break-word",
                }}
              >
                <Box component="span" sx={{ fontWeight: 700, color: PALETTE.gold }}>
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
                mx: showSideImage ? { xs: "auto", sm: 0 } : "auto",
                mt: 2.5,
                mb: 1.25,
              }}
            />
            <Typography
              sx={{
                fontFamily: TELUGU_FONT,
                fontSize: "0.82rem",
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
    );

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
          <Box sx={{ height: 6, background: `linear-gradient(90deg, ${PALETTE.gold}, ${PALETTE.green})` }} />

          {showSideImage ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
              }}
            >
              {/* Left — illustration */}
              <Box
                sx={{
                  width: { xs: "100%", sm: "38%" },
                  flexShrink: 0,
                  position: "relative",
                  minHeight: { xs: 150, sm: 300 },
                  aspectRatio: { xs: "16 / 7", sm: "auto" },
                  overflow: "hidden",
                }}
              >
                <Box
                  component="img"
                  src={sideImageSrc}
                  alt={sideImageAlt}
                  onError={() => setImgFailed(true)}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "28% center",
                    display: "block",
                  }}
                />
              </Box>

              {/* Right — content */}
              <Box sx={{ px: { xs: 2.5, sm: 3.5 }, py: { xs: 3, sm: 4 }, flex: 1 }}>
                {TextContent}
              </Box>
            </Box>
          ) : (
            <Box sx={{ px: { xs: 2.5, sm: 4 }, py: { xs: 3, sm: 4 }, maxWidth: 560, mx: "auto" }}>
              {TextContent}
            </Box>
          )}

          <Box sx={{ height: 6, background: `linear-gradient(90deg, ${PALETTE.green}, ${PALETTE.gold})` }} />
        </Box>
      </Box>
    );
  }
);

GeetaPoster.displayName = "GeetaPoster";
export default GeetaPoster;