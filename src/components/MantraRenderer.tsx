import React, { useState, useMemo, useRef } from "react";
import {
  Stack,
  Paper,
  Typography,
  TextField,
  Button,
  IconButton,
} from "@mui/material";

import PlayCircleFilledWhiteIcon from "@mui/icons-material/PlayCircleFilledWhite";
import PauseCircleFilledIcon from "@mui/icons-material/PauseCircleFilled";

import { Syllable } from "../data/ritualsMantras";
import FontControlsTelugu from "./FontSelection";

type Props = {
  content: string | Syllable[] | Syllable[][] | undefined;
  searchTerm?: string;
  audioUrl?: string | string[];
  videoUrl?: string;
};

/* ======================================================
   PITCH MARKERS — FIXED (TS SAFE)
====================================================== */
const markerSx = (pos: "top" | "bottom"): React.CSSProperties => ({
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
   SYLLABLE STYLE
====================================================== */
const syllableBoxSx: React.CSSProperties = {
  position: "relative",
  display: "inline-block",
  textAlign: "center",
  minWidth: "1.15em",
  marginInline: "0.03em",
  padding: "0 0.05em",
  borderRadius: "4px",
  lineHeight: 1.35,
  transition: "0.15s",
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
  const [fontSize, setFontSize] = useState(2);
  const [internalSearch, setInternalSearch] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const finalSearch = internalSearch || searchTerm || "";

  /* ======================================================
     SEARCH + HIGHLIGHT LOGIC
  ======================================================= */
  const { lines, highlightMap, matchCount } = useMemo(() => {
    if (!content) return { lines: [], highlightMap: new Map(), matchCount: 0 };

    let linesArr: Syllable[][] = [];

    if (typeof content !== "string") {
      if (Array.isArray(content) && Array.isArray(content[0])) {
        linesArr = content as Syllable[][];
      } else {
        linesArr = [content as Syllable[]];
      }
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

            if (globalPos + len > index && globalPos < index + search.length) {
              highlight.set(`${li}-${si}`, true);
            }

            globalPos += len;
          });
          globalPos++;
        });

        startIndex = index + search.length;
      }
    }

    return { lines: linesArr, highlightMap: highlight, matchCount: count };
  }, [content, finalSearch]);

  /* ======================================================
     VIDEO CONTROLS
  ======================================================= */
  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div style={{ width: "100%", padding: 0, margin: 0 }}>
      <Stack spacing={2} sx={{ width: "100%" }}>

        {/* FONT CONTROLS */}
        <div style={{ width: "100%", paddingInline: "8px" }}>
          <FontControlsTelugu
            fontFamily={fontFamily}
            setFontFamily={setFontFamily}
            fontSize={fontSize}
            setFontSize={setFontSize}
          />
        </div>

        {/* SEARCH FIELD */}
        <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <TextField
            size="small"
            label="మంత్రంలో శోధించండి"
            value={internalSearch}
            onChange={(e) => setInternalSearch(e.target.value)}
            style={{
              width: "92%",
              maxWidth: "430px",
            }}
          />

          {internalSearch && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setInternalSearch("")}
              style={{ marginLeft: "6px", height: "40px" }}
            >
              Clear
            </Button>
          )}
        </div>

        {/* MATCH COUNT */}
        {finalSearch && (
          <Typography sx={{ color: "gray", px: 2 }}>
            <b>"{finalSearch}"</b> కోసం లభించిన సరిపోలికలు: <b>{matchCount}</b>
          </Typography>
        )}

        {finalSearch && matchCount === 0 && (
          <Typography sx={{ color: "red", fontWeight: 600, px: 2 }}>
            శోధించిన పదం కనిపించలేదు
          </Typography>
        )}

        {/* AUDIO PLAYER */}
        {audioUrl && (
          <Stack spacing={1} sx={{ px: 1 }}>
            {(Array.isArray(audioUrl) ? audioUrl : [audioUrl]).map((url, i) => (
              <audio key={i} controls style={{ width: "100%" }}>
                <source src={url} />
              </audio>
            ))}
          </Stack>
        )}

        {/* VIDEO PLAYER FULL WIDTH */}
        {videoUrl && (
          <Paper
            elevation={2}
            sx={{
              width: "100%",
              borderRadius: 0,
              position: "relative",
            }}
          >
            <video
              ref={videoRef}
              src={videoUrl}
              style={{
                width: "100%",
                background: "#000",
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />

            {/* PLAY / PAUSE BUTTON */}
            <IconButton
              onClick={toggleVideo}
              sx={{
                position: "absolute",
                top: "45%",
                left: "45%",
                transform: "translate(-50%, -50%)",
                color: "white",
              }}
            >
              {isPlaying ? (
                <PauseCircleFilledIcon sx={{ fontSize: 70 }} />
              ) : (
                <PlayCircleFilledWhiteIcon sx={{ fontSize: 70 }} />
              )}
            </IconButton>
          </Paper>
        )}

        {/* MANTRA TEXT FULL WIDTH */}
        <div
          style={{
            width: "100%",
            fontFamily,
            fontSize: `${fontSize}rem`,
            textAlign: "center",
            paddingInline: "8px",
          }}
        >
          {lines.map((line, li) => (
            <div key={li} style={{ marginBottom: "0.55em" }}>
              <SingleLine
                line={line}
                highlightMap={highlightMap}
                lineIndex={li}
              />
            </div>
          ))}
        </div>
      </Stack>
    </div>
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
  <div style={{ display: "inline-flex", flexWrap: "wrap", gap: "0.06em" }}>
    {line.map((syll, si) => {
      const key = `${lineIndex}-${si}`;
      const highlight = highlightMap.get(key);

      return (
        <span
          key={si}
          className={highlight ? "highlight" : ""}
          style={{
            ...syllableBoxSx,
            backgroundColor: highlight ? "rgba(255,210,0,0.45)" : undefined,
          }}
        >
          {syll.pitch === "high" && <span style={markerSx("top")}>◌́</span>}
          <span style={{ position: "relative", top: "0.03em" }}>
            {syll.char}
          </span>
          {syll.pitch === "low" && <span style={markerSx("bottom")}>◌̀</span>}
        </span>
      );
    })}
  </div>
);

export default MantraRenderer;
