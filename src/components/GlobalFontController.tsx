"use client";

import { useEffect, useState, useCallback } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";

import FontControlsTelugu from "@/components/FontSelection";

const DEFAULT_FONT = "Gurajada";
const DEFAULT_SIZE = 1.6;

export default function GlobalFontController() {
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT);
  const [fontSize, setFontSize] = useState(DEFAULT_SIZE);
  const [showController, setShowController] = useState(false); // hidden on load

  /* ===== Apply CSS variables ===== */
  const applyFontSettings = useCallback((family: string, size: number) => {
    document.documentElement.style.setProperty("--telugu-font", family);
    document.documentElement.style.setProperty("--telugu-size", `${size}rem`);
  }, []);

  /* ===== Load saved settings ===== */
  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedFont =
      localStorage.getItem("globalFontFamily") || DEFAULT_FONT;
    const savedSize = parseFloat(
      localStorage.getItem("globalFontSize") || String(DEFAULT_SIZE)
    );

    setFontFamily(savedFont);
    setFontSize(savedSize);
    applyFontSettings(savedFont, savedSize);
  }, [applyFontSettings]);

  /* ===== Handlers ===== */
  const handleFontFamilyChange = (value: string) => {
    setFontFamily(value);
    applyFontSettings(value, fontSize);
    localStorage.setItem("globalFontFamily", value);
  };

  const handleFontSizeChange = (value: number) => {
    setFontSize(value);
    applyFontSettings(fontFamily, value);
    localStorage.setItem("globalFontSize", String(value));
  };

  return (
    <>
      {/* Small responsive toggle button */}
      <Box sx={{ maxWidth: 900, mx: "auto", px: 2, pt: 1 }}>
        <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setShowController((p) => !p)}
            aria-expanded={showController}
            aria-controls="global-font-controller"
          >
            {showController ? "దాచు" : "ఫాంట్"}
          </Button>
        </Box>
      </Box>

      {/* Controller only when needed */}
      {showController && (
        <Box
          id="global-font-controller"
          sx={{
            maxWidth: 900,
            mx: "auto",
            px: 2,
            pb: 1,
          }}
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
        </Box>
      )}
    </>
  );
}
