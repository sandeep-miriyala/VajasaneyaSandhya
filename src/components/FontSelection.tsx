import React from "react";
import { Box, Select, MenuItem, TextField, GlobalStyles, Typography } from "@mui/material";

type Props = {
  fontFamily: string;
  setFontFamily: (v: string) => void;
  fontSize: number;
  setFontSize: (v: number) => void;
};

/* -------------------------------------------------
   ALL TELUGU FONTS
------------------------------------------------- */
const TELUGU_FONTS = [
  { label: "ఎన్‌టిఆర్", value: "ఎన్‌టిఆర్", family: "NTR" },
  { label: "మండలి", value: "మండలి", family: "Mandali" },
  { label: "గిడుగు", value: "గిడుగు", family: "Gidugu" },
  { label: "మల్లన్న", value: "మల్లన్న", family: "Mallanna" },
  { label: "రామభద్ర", value: "రామభద్ర", family: "Ramabhadra" },
  { label: "తెనాలి రామకృష్ణ", value: "తెనాలి రామకృష్ణ", family: "Tenali Ramakrishna" },
  { label: "సురన్న", value: "సురన్న", family: "Suranna" },
  { label: "సురవరం", value: "సురవరం", family: "Suravaram" },
  { label: "మల్లాది", value: "మల్లాది", family: "Malladi" },
  { label: "లక్కిరెడ్డి", value: "లక్కిరెడ్డి", family: "LakkiReddy" },
  { label: "కొత్త తెలుగు", value: "కొత్త తెలుగు", family: "Kotta Telugu" },
  { label: "పొన్నాల", value: "పొన్నాల", family: "Ponnala" },   // ⭐ Default
  { label: "వార్తా", value: "వార్తా", family: "Varta" },
  { label: "గోటు", value: "గోటు", family: "Gotu" },
  { label: "భూతుక ఎక్స్పాండెడ్ వన్", value: "భూతుక ఎక్స్పాండెడ్ వన్", family: "BhuTuka Expanded One" },
];

/* -------------------------------------------------
   GOOGLE FONT IMPORTS
------------------------------------------------- */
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
  return (
    <>
      <GlobalStyles styles={GOOGLE_FONT_CSS} />

      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="flex-start"
        gap={{ xs: 1.5, sm: 2 }}
        sx={{ mb: 2 }}
      >
        {/* FONT LABEL */}
        <Typography
          sx={{
            fontSize: "0.95rem",
            minWidth: { sm: 90 },
            mb: { xs: 0.5, sm: 0 },
          }}
        >
          తెలుగు ఫాంట్
        </Typography>

        {/* FONT SELECT — DEFAULT IS PONNALA */}
        <Select
          size="small"
          value={TELUGU_FONTS.find(f => f.family === fontFamily)?.value || "పొన్నాల"}
          onChange={(e) => {
            const selected = TELUGU_FONTS.find(f => f.value === e.target.value);
            if (selected) setFontFamily(selected.family);
          }}
          sx={{
            minWidth: { xs: "100%", sm: 200 },
            maxWidth: 260,
          }}
        >
          {TELUGU_FONTS.map((f) => (
            <MenuItem key={f.value} value={f.value}>
              {f.label}
            </MenuItem>
          ))}
        </Select>

        {/* FONT SIZE LABEL */}
        <Typography
          sx={{
            fontSize: "0.95rem",
            minWidth: { sm: 90 },
            mt: { xs: 1, sm: 0 },
          }}
        >
          అక్షరాల సైజ్
        </Typography>

        {/* FONT SIZE FIELD — DEFAULT 2 (Desktop), Range 2–5 */}
        <TextField
          size="small"
          type="number"
          value={fontSize || 2}   // ⭐ default 2
          onChange={(e) => setFontSize(Number(e.target.value))}
          sx={{
            width: { xs: "100%", sm: 80 },
          }}
          inputProps={{ min: 2, max: 5, step: 0.1 }}   // ⭐ updated range: 2–5
        />
      </Box>
    </>
  );
}
