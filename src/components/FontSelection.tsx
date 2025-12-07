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
} from "@mui/material";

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
  { label: "మల్లన్న", value: "Mallanna", family: "Mallanna" },
  { label: "రామభద్ర", value: "Ramabhadra", family: "Ramabhadra" },
  { label: "తెనాలి రామకృష్ణ", value: "Tenali Ramakrishna", family: "Tenali Ramakrishna" },
  { label: "సురన్న", value: "Suranna", family: "Suranna" },
  { label: "సురవరం", value: "Suravaram", family: "Suravaram" },
  { label: "మల్లాది", value: "Malladi", family: "Malladi" },
  { label: "లక్కిరెడ్డి", value: "LakkiReddy", family: "LakkiReddy" },
  { label: "కొత్త తెలుగు", value: "Kotta Telugu", family: "Kotta Telugu" },
  { label: "పొన్నాల", value: "Ponnala", family: "Ponnala" },
  { label: "వార్తా", value: "Varta", family: "Varta" },
  { label: "గోటు", value: "Gotu", family: "Gotu" },
  { label: "భూతుక ఎక్స్పాండెడ్ వన్", value: "BhuTuka Expanded One", family: "BhuTuka Expanded One" },
];

const GOOGLE_FONT_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=NTR&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Mandali&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Gidugu&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Mallanna&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Ramabhadra&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Tenali+Ramakrishna&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Suranna&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Suravaram&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Malladi&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=LakkiReddy&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Kotta+Telugu&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Ponnala&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Varta&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Gotu&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=BhuTuka+Expanded+One&display=swap');
`;

export default function FontControlsTelugu({
  fontFamily,
  setFontFamily,
  fontSize,
  setFontSize,
}: Props) {
  const [initialized, setInitialized] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  /* =====================================================
     LOAD SAVED SETTINGS (FIRST TIME)
  ====================================================== */
  useEffect(() => {
    if (initialized) return;

    const savedFont = localStorage.getItem("mantraFontFamily");
    const savedSize = localStorage.getItem("mantraFontSize");

    setFontFamily(savedFont || "NTR");

    if (savedSize) {
      setFontSize(parseFloat(savedSize));
    } else {
      const width = window.innerWidth;
      setFontSize(width < 600 ? 1.0 : 2.0);
    }

    setInitialized(true);
  }, [initialized]);

  /* =====================================================
     SAVE SETTINGS WHEN CHANGED
  ====================================================== */
  useEffect(() => {
    if (initialized) localStorage.setItem("mantraFontFamily", fontFamily);
  }, [fontFamily]);

  useEffect(() => {
    if (initialized) localStorage.setItem("mantraFontSize", fontSize.toString());
  }, [fontSize]);

  /* ANIMATED FONT RESIZE */
  const animatedFontStyle = {
    transition: "all 0.25s ease-in-out",
  };

  /* SIZE BUTTON HANDLERS */
  const increase = () => setFontSize(Math.min(6, fontSize + 0.2));
  const decrease = () => setFontSize(Math.max(1, fontSize - 0.2));

  /* RESTORE DEFAULTS */
  const restoreDefaults = () => {
    const defaultSize = window.innerWidth < 600 ? 1.0 : 2.0;

    setFontFamily("NTR");
    setFontSize(defaultSize);

    localStorage.setItem("mantraFontFamily", "NTR");
    localStorage.setItem("mantraFontSize", defaultSize.toString());

    setSnackbarOpen(true);
  };

  /* SAVE BUTTON */
  const saveFontSettings = () => {
    localStorage.setItem("mantraFontFamily", fontFamily);
    localStorage.setItem("mantraFontSize", fontSize.toString());

    setSnackbarOpen(true);
  };

  return (
    <>
      <GlobalStyles styles={GOOGLE_FONT_CSS} />

      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        gap={2}
        sx={{ mb: 2 }}
      >
        <Typography sx={{ fontSize: "0.95rem", minWidth: 90 }}>
          తెలుగు ఫాంట్
        </Typography>

        <Select
          size="small"
          value={fontFamily || "NTR"}
          onChange={(e) => setFontFamily(e.target.value)}
          sx={{
            minWidth: 200,
            maxWidth: 260,
            fontFamily,
          }}
        >
          {TELUGU_FONTS.map((f) => (
            <MenuItem
              key={f.value}
              value={f.value}
              sx={{ fontFamily: f.family, fontSize: "1.1rem" }}
            >
              {f.label}
            </MenuItem>
          ))}
        </Select>

        <Typography sx={{ fontSize: "0.95rem", minWidth: 90 }}>
          అక్షరాల సైజ్
        </Typography>

        <Box display="flex" alignItems="center" gap={1} style={animatedFontStyle}>
          <IconButton
            size="small"
            onClick={decrease}
            disabled={fontSize <= 1}
            sx={{
              border: "1px solid #ccc",
              width: 38,
              height: 38,
              borderRadius: 2,
            }}
          >
            అ
          </IconButton>

          <Typography sx={{ minWidth: 40, textAlign: "center" }}>
            {fontSize.toFixed(1)}
          </Typography>

          <IconButton
            size="small"
            onClick={increase}
            disabled={fontSize >= 6}
            sx={{
              border: "1px solid #ccc",
              width: 38,
             	height: 38,
              borderRadius: 2,
              fontSize: "1.7rem",
            }}
          >
            అ
          </IconButton>
        </Box>

        {/* BUTTONS IN TELUGU */}
        <Box display="flex" gap={1} sx={{ ml: { sm: "auto" } }}>
          <Button variant="contained" color="primary" onClick={saveFontSettings}>
            సేవ్ చేయండి
          </Button>

          <Button variant="outlined" color="secondary" onClick={restoreDefaults}>
            డిఫాల్ట్‌కు మార్చండి
          </Button>
        </Box>
      </Box>

      {/* ⭐ SNACKBAR */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2500}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled">
          సెట్టింగులు సేవ్ అయ్యాయి!
        </Alert>
      </Snackbar>
    </>
  );
}
