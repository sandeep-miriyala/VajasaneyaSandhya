import React, { useRef, useState, useMemo } from "react";
import { Stack, Paper, IconButton, TextField, Button, Typography } from "@yuktishaalaa/yuktai/ui";

import { PlayCircleFilledWhite as PlayCircleFilledWhiteIcon } from "../lib/yuktai-icons";
import { PauseCircleFilled as PauseCircleFilledIcon } from "../lib/yuktai-icons";

import { Syllable } from "../data/ritualsMantras";
import ShareButtons from "./ShareBar";
import ShowHideSection from "@/components/ShowHideSection";


type Props = {
  content: string | Syllable[] | Syllable[][] | undefined;
  audioUrl?: string | string[];
  videoUrl?: string;
  styleOverride?: React.CSSProperties;
  searchTerm?: string;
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
  const GLOBAL_TEST_VIDEO = "/video/1.mp4";
   const GLOBAL_TEST_AUDIO = "/audio/om-bhurbhuvah-svah-eka.mp3";

const audioList: string[] = useMemo(() => {
  if (Array.isArray(audioUrl)) return audioUrl;
  if (typeof audioUrl === "string") return [audioUrl];
  return [GLOBAL_TEST_AUDIO]; // ✅ GLOBAL fallback
}, [audioUrl]);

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
    const fullText = lines
      .map((line) => line.map((s) => s.char).join(""))
      .join("\n");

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
  }, [content, finalSearch, lines]);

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
    // no fontFamily / fontSize here so it inherits from body
    ...(styleOverride || {}),
  };

  return (
    <div style={{ width: "100%" }}>
      <Stack spacing={2} sx={{ width: "100%" }}>
        {/* SEARCH BAR with show/hide */}
        <ShowHideSection
          id="mantra-search-box"
          closedLabel="శోధన"
          openLabel="దాచు"
          defaultOpen={false}
          align="right"
        >

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "5px",
            }}
          >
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
                తొలగించు
              </Button>
            )}
          </div>
        </ShowHideSection>

        {/* MATCH COUNT */}
        {finalSearch && (
          <Typography sx={{ color: matchCount > 0 ? "var(--text-muted)" : "var(--error)", px: 2 }}>
            {matchCount > 0
              ? `"${finalSearch}" సరిపోలికలు: ${matchCount}`
              : `""${finalSearch}" కోసం ఫలితం లేదు`}
          </Typography>
        )}

      <ShowHideSection
  id="mantra-audio"
  closedLabel="🔊 ఆడియో వినండి"
  openLabel="🔊 ఆడియో దాచు"
  defaultOpen={false}
  align="right"
>
  <Stack spacing={1} sx={{ px: 1 }}>
    {audioList.map((url, i) => (
      <audio key={i} controls style={{ width: "100%" }}>
        <source src={url} />
      </audio>
    ))}
  </Stack>
</ShowHideSection>


<ShowHideSection
  id="mantra-video"
  closedLabel="🎥 వీడియో చూపించు"
  openLabel="🎥 వీడియో దాచు"
  defaultOpen={false}
  align="right"
>
  {/* VIDEO PLAYER */}
  {(videoUrl || GLOBAL_TEST_VIDEO) ? (
    <Paper elevation={2} sx={{ width: "100%", position: "relative" }}>
      <video
        ref={videoRef}
        src={videoUrl || GLOBAL_TEST_VIDEO}
        controls
        playsInline
        preload="metadata"
        style={{
          width: "100%",
          minHeight: "220px",
          background: "#000",
          borderRadius: 8,
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {!isPlaying && (
        <IconButton
          onClick={toggleVideo}
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            color: "white",
          }}
        >
          <PlayCircleFilledWhiteIcon sx={{ fontSize: 70 }} />
        </IconButton>
      )}
    </Paper>
  ) : null}
</ShowHideSection>


        {/* MANTRA TEXT */}
        <div ref={mantraRef} style={mergedStyle}>
          {lines.map((line, li) => (
            <div key={li} style={{ marginBottom: "0.55em" }}>
              <SingleLine
                line={line}
                lineIndex={li}
                highlightMap={highlightMap}
              />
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
        marginBottom: "0.9em",
        // inherit base size from body / controller
        fontSize: "inherit",
      }}
    >
      {subheading && (
        <div
          style={{
            // slightly larger than base size, but still relative
            fontSize: "1.1em",
            fontWeight: 700,
            textAlign: "center",
            marginBottom: "0.6em",
            color: "#5D4037",
            letterSpacing: "0.04em",
            background:
              "linear-gradient(90deg, #FFF3E0 0%, #FFF8E1 50%, #FFF3E0 100%)",
            padding: "0.25em 0.9em",
            borderRadius: 999,
            display: "inline-block",
            marginInline: "auto",
          }}
        >
          {subheading}
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          rowGap: "0.45em",
          columnGap: "0.35em",
        }}
      >
        {syllables.map((syll, i) => {
          const key = `${lineIndex}-${i}`;
          const highlight = highlightMap.get(key);

          return (
            <span
              key={i}
              style={{
                display: "inline-grid",
                gridTemplateRows: "minmax(0, 0.4em) auto minmax(0, 0.4em)",
                alignItems: "center",
                justifyItems: "center",
                padding: "0.03em 0.12em",
                borderRadius: 4,
                backgroundColor: highlight
                  ? "rgba(255, 223, 128, 0.6)"
                  : "transparent",
              }}
            >
              <span
                style={{
                  fontSize: "0.55em", // relative to inherited size
                  fontWeight: 600,
                  lineHeight: 1,
                  opacity: 0.9,
                  visibility: syll.pitch === "high" ? "visible" : "hidden",
                }}
              >
                |
              </span>

              <span
                style={{
                  fontSize: "1em", // exactly the inherited size
                  lineHeight: 1.25,
                }}
              >
                {syll.char}
              </span>

              <span
                style={{
                  fontSize: "0.55em",
                  fontWeight: 700,
                  lineHeight: 1,
                  opacity: 0.9,
                  visibility: syll.pitch === "low" ? "visible" : "hidden",
                }}
              >
                _
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default MantraRenderer;
