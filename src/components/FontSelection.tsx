import React from "react";
import { Box, Select, MenuItem, TextField, GlobalStyles, Typography } from "@mui/material";

type Props = {
  fontFamily: string;
  setFontFamily: (v: string) => void;
  fontSize: number;
  setFontSize: (v: number) => void;
};

/* -------------------------------------------
   ALL TELUGU FONTS (UI in Telugu, internal family English)
------------------------------------------- */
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

  // Google's extended Telugu set
  { label: "పొన్నాల", value: "పొన్నాల", family: "Ponnala" },
  { label: "వార్తా", value: "వార్తా", family: "Varta" },
  { label: "గోటు", value: "గోటు", family: "Gotu" },
  { label: "భూతుక ఎక్స్పాండెడ్ వన్", value: "భూతుక ఎక్స్పాండెడ్ వన్", family: "BhuTuka Expanded One" },
];


/* -------------------------------------------
   GOOGLE FONT IMPORTS (ALL FONTS)
------------------------------------------- */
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

/* -------------------------------------------
   COMPONENT
------------------------------------------- */
export default function FontControlsTelugu({
  fontFamily,
  setFontFamily,
  fontSize,
  setFontSize,
}: Props) {
  return (
    <>
      {/* Load all fonts globally */}
      <GlobalStyles styles={GOOGLE_FONT_CSS} />

      <Box
        display="flex"
        alignItems="center"
        justifyContent="flex-start"
        gap={2}
        sx={{ mb: 1 }}
      >
        {/* FONT LABEL */}
        <Typography sx={{ fontSize: "0.95rem", minWidth: 90 }}>
          తెలుగు ఫాంట్
        </Typography>

        {/* FONT SELECT DROPDOWN */}
        <Select
          size="small"
          value={TELUGU_FONTS.find(f => f.family === fontFamily)?.value || "ఎన్‌టిఆర్"} 
          onChange={(e) => {
            const selectedTeluguValue = e.target.value;
            const selected = TELUGU_FONTS.find(f => f.value === selectedTeluguValue);
            if (selected) setFontFamily(selected.family);
          }}
          sx={{ minWidth: 200 }}
        >
          {TELUGU_FONTS.map((f) => (
            <MenuItem key={f.value} value={f.value}>
              {f.label}
            </MenuItem>
          ))}
        </Select>

        {/* FONT SIZE LABEL */}
        <Typography sx={{ fontSize: "0.95rem", minWidth: 90 }}>
          అక్షరాల సైజ్
        </Typography>

        {/* FONT SIZE INPUT */}
        <TextField
          size="small"
          type="number"
          value={fontSize}
          onChange={(e) => setFontSize(Number(e.target.value))}
          sx={{ width: 80 }}
          inputProps={{ min: 1, max: 5, step: 0.1 }}
        />
      </Box>
    </>
  );
}
