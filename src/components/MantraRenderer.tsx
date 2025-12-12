import React, { useRef, useState, useMemo } from "react";
import { Stack, Paper, IconButton, TextField, Button, Typography } from "@mui/material";

import PlayCircleFilledWhiteIcon from "@mui/icons-material/PlayCircleFilledWhite";
import PauseCircleFilledIcon from "@mui/icons-material/PauseCircleFilled";

import { Syllable } from "../data/ritualsMantras";
import ShareButtons from "./ShareBar";

type Props = {
  content: string | Syllable[] | Syllable[][] | undefined;
  audioUrl?: string | string[];
  videoUrl?: string;
  styleOverride?: React.CSSProperties;

  // ⭐ Optional external search term
  searchTerm?: string;
};

/* ======================================================
   PITCH MARKERS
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
};

/* ======================================================
   MAIN COMPONENT WITH SEARCH LOGIC
====================================================== */
const MantraRenderer: React.FC<Props> = ({
  content,
  audioUrl,
  videoUrl,
  styleOverride,
  searchTerm,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mantraRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [internalSearch, setInternalSearch] = useState("");

  const finalSearch = internalSearch || searchTerm || "";

  /* Convert content → lines */
  let lines: Syllable[][] = [];

  if (content && typeof content !== "string") {
    if (Array.isArray(content) && Array.isArray(content[0])) {
      lines = content as Syllable[][];
    } else {
      lines = [content as Syllable[]];
    }
  }

  /* ======================================================
     SEARCH HIGHLIGHT LOGIC
  ======================================================= */
  const { highlightMap, matchCount } = useMemo(() => {
    const highlights = new Map<string, boolean>();
    let matches = 0;

    if (!finalSearch.trim()) {
      return { highlightMap: highlights, matchCount: 0 };
    }

    const search = finalSearch.trim();
    const fullText = lines.map(line => line.map(s => s.char).join("")).join("\n");

    let index = 0;
    while (true) {
      const found = fullText.indexOf(search, index);
      if (found === -1) break;
      matches++;

      let pos = 0;
      lines.forEach((line, li) => {
        line.forEach((syll, si) => {
          const len = syll.char.length;
          if (pos + len > found && pos < found + search.length) {
            highlights.set(`${li}-${si}`, true);
          }
          pos += len;
        });
        pos++;
      });

      index = found + search.length;
    }

    return { highlightMap: highlights, matchCount: matches };
  }, [content, finalSearch]);

  /* ======================================================
     VIDEO CONTROLS
  ======================================================= */
  const toggleVideo = () => {
    const v = videoRef.current;
    if (!v) return;

    if (isPlaying) {
      v.pause();
      setIsPlaying(false);
    } else {
      v.play();
      setIsPlaying(true);
    }
  };

  const mergedStyle: React.CSSProperties = {
    width: "100%",
    textAlign: "center",
    paddingInline: "8px",
    ...(styleOverride || {}),
  };

  return (
    <div style={{ width: "100%" }}>
      <Stack spacing={2} sx={{ width: "100%" }}>

        {/* SEARCH BAR */}
        <div style={{ display: "flex", justifyContent: "center", marginTop: "5px" }}>
          <TextField
            size="small"
            label="మంత్రంలో శోధించండి"
            value={internalSearch}
            onChange={(e) => setInternalSearch(e.target.value)}
            style={{ width: "92%", maxWidth: "430px" }}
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
          <Typography sx={{ color: matchCount > 0 ? "gray" : "red", px: 2 }}>
            {matchCount > 0
              ? `"${finalSearch}" సరిపోలికలు: ${matchCount}`
              : `"${finalSearch}" కోసం ఫలితం లేదు`}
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

        {/* VIDEO PLAYER */}
        {videoUrl && (
          <Paper elevation={2} sx={{ width: "100%", position: "relative" }}>
            <video
              ref={videoRef}
              src={videoUrl}
              style={{ width: "100%", background: "#000", borderRadius: 8 }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />

            <IconButton
              onClick={toggleVideo}
              sx={{
                position: "absolute",
                top: "45%",
                left: "50%",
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

        {/* MANTRA TEXT */}
        <div ref={mantraRef} style={mergedStyle}>
          {lines.map((line, li) => (
            <div key={li} style={{ marginBottom: "0.55em" }}>
              <SingleLine line={line} lineIndex={li} highlightMap={highlightMap} />
            </div>
          ))}
        </div>

        {/* SHARE BUTTONS */}
        <ShareButtons targetRef={mantraRef} />
      </Stack>
    </div>
  );
};

/* ======================================================
   LINE COMPONENT
====================================================== */
const SingleLine: React.FC<{
  line: Syllable[];
  lineIndex: number;
  highlightMap: Map<string, boolean>;
}> = ({ line, lineIndex, highlightMap }) => {
  
  const subheading = line.find((s) => s.subheading)?.subheading ?? null;
  const syllables = line.filter((s) => s.char);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        marginBottom: "0.75em",
      }}
    >
      {/* ---------- SUBHEADING ----------- */}
      {subheading && (
        <div
          style={{
            fontSize: "1.1rem",
            fontWeight: 700,
            textAlign: "center",
            marginBottom: "0.35em",
            color: "#4E342E",
            wordBreak: "break-word",
          }}
        >
          {subheading}
        </div>
      )}

      {/* ---------- SYLLABLE TEXT ----------- */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.15em",
          justifyContent: "center",
        }}
      >
        {syllables.map((syll, i) => {
          const key = `${lineIndex}-${i}`;
          const highlight = highlightMap.get(key);

          return (
            <span
              key={i}
              style={{
                position: "relative",
                padding: "0.18em 0.25em",
                minWidth: "1.1em",
                textAlign: "center",
                borderRadius: "4px",
                backgroundColor: highlight
                  ? "rgba(255,215,0,0.45)"
                  : undefined,
                lineHeight: "1.2em",
              }}
            >
              {/* HIGH marker → responsive */}
              {syll.pitch === "high" && (
                <span
                  style={{
                    position: "absolute",
                    top: "-0.45em",
                    left: "50%",
                    transform: "translateX(-50%)",
                    fontSize: "0.75em",
                    fontWeight: 700,
                    lineHeight: "1em",
                    pointerEvents: "none",
                  }}
                >
                  |
                </span>
              )}

              {/* MAIN CHARACTER */}
              <span style={{ fontSize: "1.05rem" }}>{syll.char}</span>

              {/* LOW marker → responsive */}
              {syll.pitch === "low" && (
                <span
                  style={{
                    position: "absolute",
                    bottom: "-0.40em",
                    left: "50%",
                    transform: "translateX(-50%)",
                    fontSize: "1rem",
                    fontWeight: 900,
                    lineHeight: "1em",
                    pointerEvents: "none",
                  }}
                >
                  _
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};


export default MantraRenderer;
