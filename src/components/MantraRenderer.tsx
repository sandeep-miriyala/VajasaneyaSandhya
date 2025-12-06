import React from "react";
import { Box, Typography } from "@mui/material";
import { Syllable } from "../data/ritualsMantras";

type Props = {
  content: string | Syllable[] | Syllable[][] | undefined;
};

/* -----------------------------
   Marker Styles (MUI SX)
------------------------------ */
const markerSx = (pos: "top" | "bottom") => ({
  position: "absolute",
  left: "50%",
  transform: "translateX(-50%)",
  [pos]: pos === "top" ? "-0.45em" : "-0.35em",
  fontSize: pos === "top" ? "0.50em" : "0.70em",
  fontWeight: 700,
  color: "text.secondary",
  pointerEvents: "none",
  userSelect: "none",
});

/* -----------------------------
   Syllable Box Style
------------------------------ */
const syllableBoxSx = {
  position: "relative",
  display: "inline-block",
  textAlign: "center",
  minWidth: "1.05em",
  mx: "0.005em",
  fontSize: "1.55rem",
  lineHeight: 1.35,
  fontFamily:
    "'Noto Serif Telugu','Noto Serif Devanagari','Noto Sans Telugu','Noto Sans Devanagari', serif",
};

/* -----------------------------
   Line Container
------------------------------ */
const lineBoxSx = {
  mb: "0.45em",
};

/* ======================================================================
   MAIN RENDERER
====================================================================== */
const MantraRenderer: React.FC<Props> = ({ content }) => {
  if (!content) return null;

  // STRING content
  if (typeof content === "string") {
    return <Typography>{content}</Typography>;
  }

  // MULTI-LINE content
  if (Array.isArray(content) && Array.isArray(content[0])) {
    const lines = content as Syllable[][];

    return (
      <Box>
        {lines.map((line, i) => (
          <Box key={i} sx={lineBoxSx}>
            <SingleLine line={line} />
          </Box>
        ))}
      </Box>
    );
  }

  // SINGLE LINE
  return (
    <Box sx={lineBoxSx}>
      <SingleLine line={content as Syllable[]} />
    </Box>
  );
};

/* ======================================================================
   SINGLE LINE COMPONENT
====================================================================== */
const SingleLine: React.FC<{ line: Syllable[] }> = ({ line }) => {
  return (
    <Box
      sx={{
        display: "inline-flex",
        flexWrap: "wrap",
        gap: "0.03em",
        alignItems: "flex-end",
      }}
    >
      {line.map((syll, idx) => {
        if (!syll.char) {
          return (
            <Box key={idx} sx={syllableBoxSx}>
              ?
            </Box>
          );
        }

        return (
          <Box key={idx} sx={syllableBoxSx}>
            {/* HIGH MARKER */}
            {syll.pitch === "high" && (
              <Box component="span" sx={markerSx("top")}>
                |
              </Box>
            )}

            {/* SYLLABLE CHARACTER */}
            <Box component="span">{syll.char}</Box>

            {/* LOW MARKER */}
            {syll.pitch === "low" && (
              <Box component="span" sx={markerSx("bottom")}>
                –
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default MantraRenderer;
