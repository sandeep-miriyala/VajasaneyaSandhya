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
  { label: "గురజాడ", value: "Gurajada", family: "Gurajada" }

 ];

const GOOGLE_FONT_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=NTR&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Gurajada&display=swap');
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

  useEffect(() => {
    if (initialized) return;

    const savedFont = localStorage.getItem("mantraFontFamily");
    const savedSize = localStorage.getItem("mantraFontSize");

    setFontFamily(savedFont || "Gurajada");

    if (savedSize) {
      setFontSize(parseFloat(savedSize));
    } else {
      const width = window.innerWidth;
      setFontSize(width < 600 ? 1.0 : 2.0);
    }

    setInitialized(true);
  }, [initialized]);

  useEffect(() => {
    if (initialized) localStorage.setItem("mantraFontFamily", fontFamily);
  }, [fontFamily]);

  useEffect(() => {
    if (initialized) localStorage.setItem("mantraFontSize", fontSize.toString());
  }, [fontSize]);

  const increase = () => setFontSize(Math.min(6, fontSize + 0.2));
  const decrease = () => setFontSize(Math.max(1, fontSize - 0.2));

  const restoreDefaults = () => {
    const defaultSize = window.innerWidth < 600 ? 1.0 : 2.0;
    setFontFamily("Gurajada");
    setFontSize(defaultSize);
    localStorage.setItem("mantraFontFamily", "గురజాడ");
    localStorage.setItem("mantraFontSize", defaultSize.toString());
    setSnackbarOpen(true);
  };

  const saveFontSettings = () => {
    localStorage.setItem("mantraFontFamily", fontFamily);
    localStorage.setItem("mantraFontSize", fontSize.toString());
    setSnackbarOpen(true);
  };

  return (
    <>
      <GlobalStyles styles={GOOGLE_FONT_CSS} />

      {/* Compact, modern, teal-colored toolbar */}
      <Box
        display="flex"
        flexDirection={{ xs: "column", md: "row" }}
        alignItems="center"
        justifyContent="space-between"
        gap={2}
        sx={{
          width: "100%",
          p: 1,
        }}
      >
        {/* Font Selector */}
        <Box display="flex" alignItems="center" gap={1} flex={1}>
          <Typography sx={{ fontSize: "0.9rem", whiteSpace: "nowrap" }}>
            తెలుగు ఫాంట్
          </Typography>

          <Select
            size="small"
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value)}
            sx={{
              minWidth: 150,
              fontFamily,
              height: 34,
            }}
          >
            {TELUGU_FONTS.map((f) => (
              <MenuItem key={f.value} value={f.value} sx={{ fontFamily: f.family }}>
                {f.label}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {/* Font Size */}
        <Box display="flex" alignItems="center" gap={1}>
          <Typography sx={{ fontSize: "0.9rem", whiteSpace: "nowrap" }}>
            సైజ్
          </Typography>

          <IconButton
            size="small"
            onClick={decrease}
            sx={{
              border: "1px solid #ccc",
              width: 30,
              height: 30,
              fontSize: "0.8rem",
            }}
          >
            అ
          </IconButton>

          <Typography>{fontSize.toFixed(1)}</Typography>

          <IconButton
            size="small"
            onClick={increase}
            sx={{
              border: "1px solid #ccc",
              width: 30,
              height: 30,
              fontSize: "1.2rem",
            }}
          >
            అ
          </IconButton>
        </Box>

        {/* Buttons */}
        <Box display="flex" gap={1}>
          <Button
            variant="contained"
            size="small"
            sx={{
              backgroundColor: "#0d9488", // teal-600
              ":hover": { backgroundColor: "#0f766e" },
              textTransform: "none",
            }}
            onClick={saveFontSettings}
          >
            సేవ్
          </Button>

          <Button
            variant="outlined"
            size="small"
            sx={{
              color: "#0d9488",
              borderColor: "#0d9488",
              textTransform: "none",
              ":hover": { borderColor: "#0f766e", color: "#0f766e" },
            }}
            onClick={restoreDefaults}
          >
            డిఫాల్ట్
          </Button>
        </Box>
      </Box>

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
