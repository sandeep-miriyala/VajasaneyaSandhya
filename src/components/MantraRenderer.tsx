import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import { Syllable } from "../data/ritualsMantras";
import FontControlsTelugu from "./FontSelection"; // Font selection component

type Props = {
  content: string | Syllable[] | Syllable[][] | undefined;
};

/* ------------------------------------------------------
   Pitch Markers
------------------------------------------------------ */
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

/* ------------------------------------------------------
   Syllable Box Style
------------------------------------------------------ */
const syllableBoxSx = {
  position: "relative",
  display: "inline-block",
  textAlign: "center",
  minWidth: "1.05em",
  mx: "0.005em",
  lineHeight: 1.35,
};

const lineBoxSx = { mb: "0.45em" };

/* ======================================================
   MAIN COMPONENT (Font controls moved to very top)
====================================================== */
const MantraRenderer: React.FC<Props> = ({ content }) => {
  // Font styling states
  const [fontFamily, setFontFamily] = useState("'Mandali', sans-serif");
  const [fontSize, setFontSize] = useState(1.55);

  return (
    <Box sx={{ width: "100%" }}>

      {/* ⭐ FONT CONTROLS AT THE VERY TOP ⭐ */}
      <Box sx={{ mb: 3 }}>
        <FontControlsTelugu
          fontFamily={fontFamily}
          setFontFamily={setFontFamily}
          fontSize={fontSize}
          setFontSize={setFontSize}
        />
      </Box>

      {/* ⭐ MANTRA CONTENT WITH SELECTED FONT APPLIED ⭐ */}
      <Box sx={{ fontFamily, fontSize: `${fontSize}rem` }}>
        {renderContent(content)}
      </Box>

    </Box>
  );
};

/* ======================================================
   RENDER CONTENT
====================================================== */
const renderContent = (content: any) => {
  if (!content) return null;

  if (typeof content === "string") {
    return <Typography>{content}</Typography>;
  }

  if (Array.isArray(content) && Array.isArray(content[0])) {
    return (
      <Box>
        {(content as Syllable[][]).map((line, i) => (
          <Box key={i} sx={lineBoxSx}>
            <SingleLine line={line} />
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box sx={lineBoxSx}>
      <SingleLine line={content as Syllable[]} />
    </Box>
  );
};

/* ======================================================
   RENDER SINGLE LINE
====================================================== */
const SingleLine: React.FC<{ line: Syllable[] }> = ({ line }) => (
  <Box sx={{ display: "inline-flex", flexWrap: "wrap", gap: "0.03em" }}>
    {line.map((syll, idx) => (
      <Box key={idx} sx={syllableBoxSx}>
        {syll.pitch === "high" && <Box sx={markerSx("top")}>|</Box>}
        <Box component="span">{syll.char}</Box>
        {syll.pitch === "low" && <Box sx={markerSx("bottom")}>–</Box>}
      </Box>
    ))}
  </Box>
);

export default MantraRenderer;
