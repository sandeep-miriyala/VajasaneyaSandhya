"use client";

import { useEffect, useState, useCallback } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import FontControlsTelugu from "@/components/FontSelection";
import ShowHideSection from "@/components/ShowHideSection";

const DEFAULT_FONT = "Gurajada";
const DEFAULT_SIZE = 1.6;

export default function GlobalFontController() {
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT);
  const [fontSize, setFontSize] = useState(DEFAULT_SIZE);

  const applyFontSettings = useCallback((family: string, size: number) => {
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

  const handleFontFamilyChange = (value: string) => {
    setFontFamily(value);
    applyFontSettings(value, fontSize);
    localStorage.setItem("mantraFontFamily", value);
  };

  const handleFontSizeChange = (value: number) => {
    setFontSize(value);
    applyFontSettings(fontFamily, value);
    localStorage.setItem("mantraFontSize", String(value));
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: 2, py: 1 }}>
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
            setFontFamily={handleFontFamilyChange}
            fontSize={fontSize}
            setFontSize={handleFontSizeChange}
          />
        </Paper>
      </ShowHideSection>
    </Box>
  );
}
