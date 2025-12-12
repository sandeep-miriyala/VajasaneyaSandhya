"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Select,
  MenuItem,
  GlobalStyles,
  Typography,
  IconButton,
  Button,
  Snackbar,
  Alert,
  Slider,
  Dialog,
} from "@mui/material";

import TextFieldsIcon from "@mui/icons-material/TextFields";
import TuneIcon from "@mui/icons-material/Tune";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SaveIcon from "@mui/icons-material/Save";

type Props = {
  fontFamily: string;
  setFontFamily: (v: string) => void;
  fontSize: number;
  setFontSize: (v: number) => void;
};

const TELUGU_FONTS = [
  { label: "ఎన్‌టిఆర్", value: "NTR", family: "NTR" },
  { label: "మండలి", value: "Mandali", family: "Mandali" },
  { label: "గిడుగు", value: "Gidugu", family: "Gidugu" },
  { label: "రామభద్ర", value: "Ramabhadra", family: "Ramabhadra" },
  { label: "తెనాలి రామకృష్ణ", value: "Tenali Ramakrishna", family: "Tenali Ramakrishna" },
  { label: "సురవరం", value: "Suravaram", family: "Suravaram" },
  { label: "గురజాడ", value: "Gurajada", family: "Gurajada" },
];

const GOOGLE_FONT_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=NTR&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Gurajada&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Mandali&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Gidugu&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Ramabhadra&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Tenali+Ramakrishna&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Suravaram&display=swap');
`;

export default function FontControlsTelugu({
  fontFamily,
  setFontFamily,
  fontSize,
  setFontSize,
}: Props) {
  const [initialized, setInitialized] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [fontPopup, setFontPopup] = useState(false);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 600;
  const FONT_MIN = isMobile ? 1.0 : 1.0;
  const FONT_MAX = isMobile ? 2.2 : 1.5;

  // Load defaults
  useEffect(() => {
    if (initialized) return;

    const savedFont = localStorage.getItem("mantraFontFamily");
    const savedSize = localStorage.getItem("mantraFontSize");

    setFontFamily(savedFont || "Gurajada");
    setFontSize(savedSize ? parseFloat(savedSize) : isMobile ? 1.0 : 1.2);

    setInitialized(true);
  }, [initialized]);

  const saveFontSettings = () => {
    localStorage.setItem("mantraFontFamily", fontFamily);
    localStorage.setItem("mantraFontSize", fontSize.toString());
    setSnackbarOpen(true);
  };

  const restoreDefaults = () => {
    const defSize = isMobile ? 1.0 : 1.2;
    setFontFamily("Gurajada");
    setFontSize(defSize);
    localStorage.setItem("mantraFontFamily", "Gurajada");
    localStorage.setItem("mantraFontSize", defSize.toString());
    setSnackbarOpen(true);
  };

  return (
    <>
      <GlobalStyles styles={GOOGLE_FONT_CSS} />

      {/* ⭐ PREMIUM READER TOOLBAR */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "rgba(255, 248, 225, 0.9)",
          border: "1px solid #e4c88a",
          borderRadius: 3,
          p: 1.5,
          mb: 2,
          boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
          backdropFilter: "blur(6px)",
        }}
      >
        {/* Open Font Popup */}
        <IconButton onClick={() => setFontPopup(true)}>
          <TuneIcon sx={{ color: "#b45309" }} />
        </IconButton>

        {/* Size Slider */}
        <Slider
          value={fontSize}
          min={FONT_MIN}
          max={FONT_MAX}
          step={0.1}
          onChange={(_, value) => setFontSize(value as number)}
          sx={{
            width: "70%",
            color: "#b45309",
          }}
        />

        <Typography sx={{ fontSize: "0.9rem", width: 40, textAlign: "center" }}>
          {fontSize.toFixed(1)}
        </Typography>

        {/* Save */}
        <IconButton onClick={saveFontSettings}>
          <SaveIcon sx={{ color: "#10b981" }} />
        </IconButton>

        {/* Default */}
        <IconButton onClick={restoreDefaults}>
          <RestartAltIcon sx={{ color: "#ef4444" }} />
        </IconButton>
      </Box>

      {/* ⭐ FONT FAMILY POPUP */}
      <Dialog open={fontPopup} onClose={() => setFontPopup(false)}>
        <Box sx={{ p: 3, width: 300 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            తెలుగు ఫాంట్ ఎంపిక
          </Typography>

          <Select
            fullWidth
            size="small"
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value)}
          >
            {TELUGU_FONTS.map((f) => (
              <MenuItem key={f.value} value={f.value} sx={{ fontFamily: f.family }}>
                {f.label}
              </MenuItem>
            ))}
          </Select>

          <Button
            variant="contained"
            fullWidth
            sx={{ mt: 2 }}
            onClick={() => setFontPopup(false)}
          >
            Done
          </Button>
        </Box>
      </Dialog>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={() => setSnackbarOpen(false)}
      >
        <Alert severity="success" variant="filled">
          సెట్టింగులు సేవ్ అయ్యాయి!
        </Alert>
      </Snackbar>
    </>
  );
}
