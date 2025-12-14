"use client";

import { useEffect, useState, useCallback } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import FontControlsTelugu from "@/components/FontSelection";
import ShowHideSection from "@/components/ShowHideSection";
import Typography from "@mui/material/Typography";
const DEFAULT_FONT = "Gurajada";
const DEFAULT_SIZE = 1.0; // desktop default = 1.0rem

export default function GlobalFontController() {
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT);
  const [fontSize, setFontSize] = useState(DEFAULT_SIZE);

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

  // Single entry point when user presses "సేవ్"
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
      <ShowHideSection
        id="global-font-controller"
        closedLabel="ఫాంట్"
        openLabel="దాచు"
        defaultOpen={false}
        align="right"
      > 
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
