"use client";

import { useEffect, useState, useCallback } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";

import FontControlsTelugu from "@/components/FontSelection";
import ShowHideSection from "@/components/ShowHideSection";

const DEFAULT_FONT = "Gurajada";
const DEFAULT_SIZE = 1.0;

export default function GlobalFontController() {
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT);
  const [fontSize, setFontSize] = useState(DEFAULT_SIZE);

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const applyFontSettings = useCallback((family: string, size: number) => {
    if (typeof document === "undefined") return;

    const root = document.documentElement;
    root.style.setProperty("--mantra-font", family);
    root.style.setProperty("--mantra-size", `${size}rem`);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedFont =
      localStorage.getItem("mantraFontFamily") || DEFAULT_FONT;

    const savedSize = parseFloat(
      localStorage.getItem("mantraFontSize") || String(DEFAULT_SIZE)
    );

    setFontFamily(savedFont);
    setFontSize(savedSize);
    applyFontSettings(savedFont, savedSize);
  }, [applyFontSettings]);

  const handleApplyFromChild = (family: string, size: number) => {
    setFontFamily(family);
    setFontSize(size);
    applyFontSettings(family, size);

    if (typeof window !== "undefined") {
      localStorage.setItem("mantraFontFamily", family);
      localStorage.setItem("mantraFontSize", String(size));
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: 2, py: 1 }}>
      {/* 🌸 Marquee mantra */}
      <Box
        sx={{
          mb: 1,
          py: 0.5,
          px: 1,
          borderRadius: 1,
          bgcolor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
        }}
      >
        <marquee
          behavior="scroll"
          direction="left"
          scrollAmount={4}
          style={{
            color: isDark ? "#FFD54F" : "#5D4037",
            fontSize: "0.95rem",
            whiteSpace: "nowrap",
          }}
        >
          ఓం పూర్ణమద: పూర్ణమిద:! పూర్ణాత్ పూర్ణా ముదచ్యతే |
          పూర్ణస్య పూర్ణమాదాయ ! పూర్ణమే వావశిష్యతే||
          <br/>
           సంధ్యావందనం చేయండి — చేయించండి.
        </marquee>
      </Box>

      {/* 📜 Text before button */}
   

      <Typography
        variant="body2"
        sx={{
          textAlign: "center",
          mb: 1,
          opacity: 0.85,
        }}
      >
        సౌకర్యవంతమైన తెలుగు పఠనం కోసం ఫాంట్, అక్షర పరిమాణం మార్చుకోండి.
      </Typography>

      {/* 🔽 Font controls toggle */}
      <ShowHideSection
        id="global-font-controller"
        closedLabel="ఫాంట్"
        openLabel="దాచు"
        defaultOpen={false}
        align="right"
      >
        <Paper
          elevation={1}
          sx={{
            p: 2,
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <FontControlsTelugu
            fontFamily={fontFamily}
            setFontFamily={setFontFamily}
            fontSize={fontSize}
            setFontSize={setFontSize}
            onApply={handleApplyFromChild}
          />
        </Paper>
      </ShowHideSection>
    </Box>
  );
}
