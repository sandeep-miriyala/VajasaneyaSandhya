import React, { useState, useMemo } from "react";
import { Box, Typography, TextField, Button } from "@mui/material";
import { Syllable } from "../data/ritualsMantras";
import FontControlsTelugu from "./FontSelection";

type Props = {
  content: string | Syllable[] | Syllable[][] | undefined;
  searchTerm?: string;
  audioUrl?: string | string[];
  videoUrl?: string;
};

/* ======================================================
   Pitch Markers
====================================================== */
const markerSx = (pos: "top" | "bottom") => ({
  position: "absolute",
  left: "50%",
  transform: "translateX(-50%)",
  [pos]: pos === "top" ? "-0.55em" : "-0.45em",
  fontSize: pos === "top" ? "0.70em" : "0.85em",
  fontWeight: 700,
  opacity: 0.85,
  pointerEvents: "none",
});

/* ======================================================
   Syllable Styling
====================================================== */
const syllableBoxSx = {
  position: "relative",
  display: "inline-block",
  textAlign: "center",
  minWidth: "1.15em",
  mx: "0.03em",
  padding: "0 0.05em",
  borderRadius: "4px",
  lineHeight: 1.35,
  transition: "0.15s",

  "&.highlight": { backgroundColor: "rgba(255,210,0,0.45)" },
  "&:hover": { backgroundColor: "rgba(255,230,150,0.35)" },
};

const lineBoxSx = {
  mb: "0.55em",
  width: "100%",
  display: "flex",
  flexWrap: "wrap",
};

/* ======================================================
   MAIN COMPONENT
====================================================== */
const MantraRenderer: React.FC<Props> = ({
  content,
  searchTerm,
  audioUrl,
  videoUrl,
}) => {
  const [fontFamily, setFontFamily] = useState("'Mandali', sans-serif");
  const [fontSize, setFontSize] = useState(2.0);
  const [internalSearch, setInternalSearch] = useState("");

  const finalSearch = internalSearch || searchTerm || "";

  /* ======================================================
     Search + Highlight Logic (Optimized, No re-render loops)
  ======================================================= */
  const { lines, highlightMap, matchCount } = useMemo(() => {
    if (!content) return { lines: [], highlightMap: new Map(), matchCount: 0 };

    let linesArr: Syllable[][] = [];

    if (typeof content === "string")
      return { lines: [], highlightMap: new Map(), matchCount: 0 };

    if (Array.isArray(content) && Array.isArray(content[0])) {
      linesArr = content as Syllable[][];
    } else {
      linesArr = [content as Syllable[]];
    }

    const highlight = new Map<string, boolean>();
    let count = 0;

    if (finalSearch.trim().length > 0) {
      const combined = linesArr.map(l => l.map(s => s.char).join("")).join("\n");

      let startIndex = 0;
      const search = finalSearch.trim();

      while (true) {
        const index = combined.indexOf(search, startIndex);
        if (index === -1) break;

        count++;

        let globalPos = 0;

        linesArr.forEach((line, li) => {
          line.forEach((syll, si) => {
            const len = syll.char.length;

            if (
              globalPos + len > index &&
              globalPos < index + search.length
            ) {
              highlight.set(`${li}-${si}`, true);
            }

            globalPos += len;
          });

          globalPos++; // newline
        });

        startIndex = index + search.length;
      }
    }

    return { lines: linesArr, highlightMap: highlight, matchCount: count };
  }, [content, finalSearch]);

  return (
    <Box sx={{ width: "100%" }}>

      {/* FONT CONTROLS */}
      <Box sx={{ mb: 2 }}>
        <FontControlsTelugu
          fontFamily={fontFamily}
          setFontFamily={setFontFamily}
          fontSize={fontSize}
          setFontSize={setFontSize}
        />
      </Box>

      {/* SEARCH FIELD */}
      <Box sx={{ mb: 2, display: "flex", gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          label="మంత్రంలో శోధించండి"
          value={internalSearch}
          onChange={(e) => setInternalSearch(e.target.value)}
        />

        {internalSearch && (
          <Button
            variant="outlined"
            color="error"
            onClick={() => setInternalSearch("")}
          >
            Clear
          </Button>
        )}
      </Box>

      {/* MATCH COUNT */}
      {finalSearch && (
        <Typography sx={{ mb: 1, color: "gray" }}>
          <b>"{finalSearch}"</b> కోసం లభించిన సరిపోలికలు:{" "}
          <b>{matchCount}</b>
        </Typography>
      )}

      {/* NO MATCH FOUND */}
      {finalSearch && matchCount === 0 && (
        <Typography sx={{ mb: 2, color: "red", fontWeight: 600 }}>
          శోధించిన పదం కనిపించలేదు
        </Typography>
      )}

      {/* AUDIO */}
      {audioUrl && (
        <Box sx={{ mb: 2 }}>
          {(Array.isArray(audioUrl) ? audioUrl : [audioUrl]).map((url, i) => (
            <Box key={i} sx={{ mb: 1 }}>
              <audio controls style={{ width: "100%" }}>
                <source src={url} />
              </audio>
            </Box>
          ))}
        </Box>
      )}

      {/* VIDEO */}
      {videoUrl && (
        <Box sx={{ mb: 3 }}>
          <Box
            component="iframe"
            src={videoUrl}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            sx={{
              width: "100%",
              height: "260px",
              borderRadius: "12px",
              border: "none",
            }}
          />
        </Box>
      )}

      {/* MANTRA CONTENT */}
      <Box sx={{ fontFamily, fontSize: `${fontSize}rem` }}>
        {lines.map((line, li) => (
          <Box key={li} sx={lineBoxSx}>
            <SingleLine
              line={line}
              highlightMap={highlightMap}
              lineIndex={li}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
};

/* ======================================================
   LINE RENDERER
====================================================== */
const SingleLine: React.FC<{
  line: Syllable[];
  lineIndex: number;
  highlightMap: Map<string, boolean>;
}> = ({ line, lineIndex, highlightMap }) => (
  <Box sx={{ display: "inline-flex", flexWrap: "wrap", gap: "0.06em" }}>
    {line.map((syll, si) => {
      const key = `${lineIndex}-${si}`;
      const highlight = highlightMap.get(key);

      return (
        <Box key={si} sx={syllableBoxSx} className={highlight ? "highlight" : ""}>
          {syll.pitch === "high" && <Box sx={markerSx("top")}>◌́</Box>}
          <Box component="span" sx={{ position: "relative", top: "0.03em" }}>
            {syll.char}
          </Box>
          {syll.pitch === "low" && <Box sx={markerSx("bottom")}>◌̀</Box>}
        </Box>
      );
    })}
  </Box>
);

export default MantraRenderer;
