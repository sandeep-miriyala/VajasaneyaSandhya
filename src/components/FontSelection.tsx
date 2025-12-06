import React from "react";
import { Box, Select, MenuItem, TextField, GlobalStyles, Typography } from "@mui/material";

type Props = {
  fontFamily: string;
  setFontFamily: (v: string) => void;
  fontSize: number;
  setFontSize: (v: number) => void;
};

/* TELUGU FONTS */
const TELUGU_FONTS = [
  { label: "మండలి", value: "Mandali" },
  { label: "గిడుగు", value: "Gidugu" },
  { label: "మల్లన్న", value: "Mallanna" },
  { label: "రామభద్ర", value: "Ramabhadra" },
  { label: "నోటో సాన్స్ తెలుగు", value: "Noto Sans Telugu" },
];

/* GOOGLE FONT IMPORTS */
const GOOGLE_FONT_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Mandali&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Gidugu&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Mallanna&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Ramabhadra&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;700&display=swap');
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

      {/* LABEL + SELECTORS IN ONE CLEAN ROW */}
      <Box
        display="flex"
        alignItems="center"
        justifyContent="flex-start"
        gap={2}
        sx={{ mb: 1 }}
      >
        {/* LABEL */}
        <Typography sx={{ fontSize: "0.95rem", minWidth: 90 }}>
          తెలుగు ఫాంట్
        </Typography>

        {/* FONT SELECT */}
        <Select
          size="small"
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          {TELUGU_FONTS.map((f) => (
            <MenuItem key={f.value} value={f.value}>
              {f.label}
            </MenuItem>
          ))}
        </Select>

        {/* FONT SIZE FIELD */}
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
