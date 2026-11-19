import React, { useState, useEffect } from "react";
import {
  Box,
  Select,
  MenuItem,
  Typography,
  IconButton,
  Button,
  Snackbar,
  Alert,
} from "@yuktishaalaa/yuktai/ui";

type Props = {
  fontFamily: string;
  setFontFamily: React.Dispatch<React.SetStateAction<string>>;
  fontSize: number;
  setFontSize: React.Dispatch<React.SetStateAction<number>>;
  onApply: (family: string, size: number) => void;
};

// Make sure these names match your @font-face font-family values in globals.css
export const TELUGU_FONTS = [
  { label: "ఎన్‌టిఆర్", value: "NTR-Regular", family: "NTR-Regular" },
  { label: "గురజాడ", value: "Gurajada-Regular", family: "Gurajada-Regular" },

  { label: "చతుర (Regular)", value: "Chathura-Regular", family: "Chathura-Regular" },
  { label: "చతుర (Light)", value: "Chathura-Light", family: "Chathura-Light" },
  { label: "చతుర (Thin)", value: "Chathura-Thin", family: "Chathura-Thin" },
  { label: "చతుర (Bold)", value: "Chathura-Bold", family: "Chathura-Bold" },
  { label: "చతుర (ExtraBold)", value: "Chathura-ExtraBold", family: "Chathura-ExtraBold" },

  { label: "అన్నమయ్య", value: "Annamayya", family: "Annamayya" },
  { label: "అన్నమయ్య (Bold)", value: "AnnamayyaBold", family: "AnnamayyaBold" },
  { label: "అన్నమయ్య (Italic)", value: "AnnamayyaItalic", family: "AnnamayyaItalic" },
  { label: "అన్నమయ్య (Bold Italic)", value: "AnnamayyaBoldItalic", family: "AnnamayyaBoldItalic" },

  { label: "ధూర్జటి", value: "Dhurjati", family: "Dhurjati" },
  { label: "ధూర్జటి (Italic)", value: "Dhurjati-Italic", family: "Dhurjati-Italic" },

  { label: "జిమ్స్", value: "JIMS", family: "JIMS" },
  { label: "జిమ్స్ (Italic)", value: "JIMSItalic", family: "JIMSItalic" },

  { label: "కనకదుర్గ", value: "KanakaDurga", family: "KanakaDurga" },
  { label: "కనకదుర్గ (Italic)", value: "KanakaDurga-Italic", family: "KanakaDurga-Italic" },

  { label: "మండలి", value: "Mandali-Regular", family: "Mandali-Regular" },
  { label: "మండలి (Bold)", value: "Mandali-Bold", family: "Mandali-Bold" },
  { label: "మండలి (Italic)", value: "Mandali-Italic", family: "Mandali-Italic" },
  { label: "మండలి (Bold Italic)", value: "Mandali-Bold Italic", family: "Mandali-Bold Italic" },

  { label: "నాట్స్", value: "NATS", family: "NATS" },
  { label: "నాట్స్ (Italic)", value: "NATS-Italic", family: "NATS-Italic" },

  { label: "పొన్నల", value: "Ponnala-Regular", family: "Ponnala-Regular" },
  { label: "పొట్టి శ్రీరాములు", value: "Potti Sreeramulu", family: "Potti Sreeramulu" },

  { label: "రామరాజ", value: "Ramaraja-Regular", family: "Ramaraja-Regular" },
  { label: "రవి ప్రకాష్", value: "RaviPrakash", family: "RaviPrakash" },
  { label: "తెనాలి రామకృష్ణ", value: "TenaliRamakrishna-Regular", family: "TenaliRamakrishna-Regular" },
  { label: "తిమ్మన", value: "TimmanaRegular", family: "TimmanaRegular" },
  { label: "వేటూరి", value: "Veturi", family: "Veturi" },
  { label: "సిరివెన్నెల", value: "Sirivennela", family: "Sirivennela" },
  { label: "రమణీయ", value: "RamaneeyaWin", family: "RamaneeyaWin" },

  { label: "టానా", value: "TANA", family: "TANA" },

  { label: "గిడుగు", value: "Gidugu", family: "Gidugu" },
  { label: "గిడుగు (ఇటాలిక్)", value: "Gidugu-Italic", family: "Gidugu-Italic" },

  { label: "లక్కిరెడ్డి", value: "LakkiReddy", family: "LakkiReddy" },

  { label: "నందకం", value: "Nandakam", family: "Nandakam" },
  { label: "నందకం (ఇటాలిక్)", value: "Nandakam-Italic", family: "Nandakam-Italic" },

  { label: "పెద్దన", value: "Peddana-Regular", family: "Peddana-Regular" },

  { label: "పురుషోత్తమ", value: "Purushothamaa", family: "Purushothamaa" },
  { label: "పురుషోత్తమ (ఇటాలిక్)", value: "Purushothamaa-Italic", family: "Purushothamaa-Italic" },

  { label: "రామభద్ర", value: "Ramabhadra", family: "Ramabhadra" },
  { label: "రామభద్ర (ఇటాలిక్)", value: "Ramabhadra-Italic", family: "Ramabhadra-Italic" },

  { label: "శ్రీ కృష్ణదేవరాయ", value: "Sree Krushnadevaraya", family: "Sree Krushnadevaraya" },
  { label: "శ్రీ కృష్ణదేవరాయ (ఇటాలిక్)", value: "Sree Krushnadevaraya-Italic", family: "Sree Krushnadevaraya-Italic" },

  { label: "సురన్న (Regular)", value: "Suranna Regular", family: "Suranna Regular" },
  { label: "సురన్న (Bold)", value: "Suranna Bold", family: "Suranna Bold" },
  { label: "సురన్న (Italic)", value: "Suranna-Italic", family: "Suranna-Italic" },
  { label: "సురన్న (Bold Italic)", value: "Suranna Bold Italic", family: "Suranna Bold Italic" },

  { label: "సురవరం", value: "Suravaram", family: "Suravaram" },
  { label: "సురవరం (ఇటాలిక్)", value: "Suravaram-Italic", family: "Suravaram-Italic" },
];

// Single source of truth for defaults — GlobalFontController imports these
// too, instead of redefining its own copies. Fixes the earlier drift where
// the parent's "first load" default and this component's "reset" default
// silently disagreed.
export const DEFAULT_FONT = "Suranna Regular";
export const DEFAULT_SIZE = 1.1;

/** True if `value` matches a real, currently-available font option.
 *  Guards against MUI's Select rendering blank when a value saved to
 *  localStorage no longer exists in TELUGU_FONTS (renamed/removed font,
 *  stale save from an older version of this list, etc). */
export function isKnownFont(value: string): boolean {
  return TELUGU_FONTS.some((f) => f.value === value);
}

// Device-wise min/max bounds — re-read on resize instead of once at
// first render, so rotating a device or resizing the window doesn't
// leave the clamp stuck at stale values.
function computeDeviceBounds() {
  if (typeof window === "undefined") {
    return { min: 1.0, max: 2.0 };
  }
  const w = window.innerWidth;
  if (w < 960) {
    return { min: 0.9, max: 1.8 };
  }
  return { min: 1.0, max: 2.0 };
}

export default function FontControlsTelugu({
  fontFamily,
  setFontFamily,
  fontSize,
  setFontSize,
  onApply,
}: Props) {
  const [snackbarOpen, setSnackbarOpen] = React.useState(false);
  const [snackbarMessage, setSnackbarMessage] = React.useState("సెట్టింగులు సేవ్ అయ్యాయి!");
  // Keep the first client render identical to SSR; apply viewport-specific
  // bounds after hydration to avoid changing disabled button attributes.
  const [bounds, setBounds] = useState({ min: 1.0, max: 2.0 });

  useEffect(() => {
    setBounds(computeDeviceBounds());
    const onResize = () => setBounds(computeDeviceBounds());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const { min, max } = bounds;
  const atMin = fontSize <= min;
  const atMax = fontSize >= max;

  const increase = () =>
    setFontSize((current) => +(Math.min(max, current + 0.2).toFixed(2)));

  const decrease = () =>
    setFontSize((current) => +(Math.max(min, current - 0.2).toFixed(2)));

  const restoreDefaults = () => {
    setFontFamily(DEFAULT_FONT);
    setFontSize(DEFAULT_SIZE);
    onApply(DEFAULT_FONT, DEFAULT_SIZE);
    setSnackbarMessage("డిఫాల్ట్ సెట్టింగులకు మార్చబడింది");
    setSnackbarOpen(true);
  };

  const saveFontSettings = () => {
    onApply(fontFamily, fontSize);
    setSnackbarMessage("సెట్టింగులు సేవ్ అయ్యాయి!");
    setSnackbarOpen(true);
  };

  // Defensive fallback: if fontFamily somehow isn't a known value (e.g. a
  // stale prop from the parent before it finishes validating localStorage),
  // fall back to DEFAULT_FONT for what we hand to Select, rather than
  // letting MUI render a blank selection.
  const selectValue = isKnownFont(fontFamily) ? fontFamily : DEFAULT_FONT;

  return (
    <>
      <Box
        display="flex"
        flexDirection={{ xs: "column", md: "row" }}
        alignItems="center"
        justifyContent="space-between"
        gap={2}
        sx={{ width: "100%", p: 1 }}
      >
        {/* Font Selector */}
        <Box display="flex" alignItems="center" gap={1} flex={1}>
          <Typography id="vs-font-label" sx={{ fontSize: "0.9rem", whiteSpace: "nowrap" }}>
            తెలుగు ఫాంట్
          </Typography>

          <Select
            size="small"
            aria-labelledby="vs-font-label"
            value={selectValue}
            onChange={(e) => setFontFamily(e.target.value as string)}
            sx={{
              minWidth: 150,
              fontFamily: selectValue,
              height: 34,
            }}
          >
            {TELUGU_FONTS.map((f) => (
              <MenuItem
                key={f.value}
                value={f.value}
                sx={{ fontFamily: f.family }}
              >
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
            disabled={atMin}
            aria-label="ఫాంట్ సైజ్ తగ్గించు"
            sx={{
              border: "1px solid #ccc",
              width: 44,
              height: 44,
              fontSize: "0.8rem",
            }}
          >
            అ
          </IconButton>

          <Typography aria-live="polite">{fontSize.toFixed(1)}</Typography>

          <IconButton
            size="small"
            onClick={increase}
            disabled={atMax}
            aria-label="ఫాంట్ సైజ్ పెంచు"
            sx={{
              border: "1px solid #ccc",
              width: 44,
              height: 44,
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
              backgroundColor: "#0d9488",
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
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
}