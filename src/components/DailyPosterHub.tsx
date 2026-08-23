"use client";

import React, { useEffect, useState } from "react";
import { Box, Button, Stack, Typography, IconButton } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";

import DailyGeetaPoster from "@/components/geeta/DailyGeetaPoster";
import PanchangaCalendar from "@/components/PanchangaCard";

type Choice = "geeta" | "panchanga" | null;

// ASSUMPTION: PanchangaCalendar's props — based on the component you shared,
// it takes { location?, agentMode? }. Adjust the props passed below if your
// actual call site differs.
type Location = { lat: number; lng: number; city?: string } | null;

interface Props {
  location?: Location;
}

export default function DailyPosterHub({ location }: Props) {
  const [choice, setChoice] = useState<Choice>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("type");
    if (requested === "geeta" || requested === "panchanga") setChoice(requested);
  }, []);

  if (choice === "geeta") {
    return (
      <Box sx={{ maxWidth: 900, mx: "auto", px: 2, py: 3 }}>
        <IconButton
          onClick={() => setChoice(null)}
          aria-label="వెనుకకు వెళ్ళండి"
          sx={{ mb: 2 }}
        >
          <ArrowBackRoundedIcon />
        </IconButton>
        <DailyGeetaPoster />
      </Box>
    );
  }

  if (choice === "panchanga") {
    return (
      <Box>
        <Box sx={{ maxWidth: 480, mx: "auto", px: 2, pt: 2 }}>
          <IconButton
            onClick={() => setChoice(null)}
            aria-label="వెనుకకు వెళ్ళండి"
          >
            <ArrowBackRoundedIcon />
          </IconButton>
        </Box>
        <PanchangaCalendar location={location} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        maxWidth: 480,
        mx: "auto",
        px: 2,
        py: { xs: 6, sm: 8 },
        textAlign: "center",
      }}
    >
      <Typography
        sx={{ fontWeight: 800, fontSize: "1.3rem", mb: 1, color: "#164E43" }}
      >
        ఏది కావాలో ఎంచుకోండి
      </Typography>
      <Typography sx={{ fontSize: "0.9rem", opacity: 0.7, mb: 4 }}>
        పోస్టర్ డౌన్‌లోడ్ చేసుకోవడానికి ఒకటి ఎంచుకోండి
      </Typography>

      <Stack spacing={2.5}>
        <Button
          size="large"
          variant="contained"
          startIcon={<MenuBookRoundedIcon />}
          onClick={() => setChoice("geeta")}
          aria-label="నేటి గీత శ్లోకం పోస్టర్"
          sx={{
            py: 2,
            fontSize: "1rem",
            textTransform: "none",
            fontWeight: 700,
            borderRadius: "16px",
            background: "linear-gradient(135deg, #2D6A5A, #164E43)",
          }}
        >
          నేటి గీత శ్లోకం పోస్టర్
        </Button>

        <Button
          size="large"
          variant="outlined"
          startIcon={<CalendarMonthRoundedIcon />}
          onClick={() => setChoice("panchanga")}
          aria-label="పంచాంగం పోస్టర్"
          sx={{
            py: 2,
            fontSize: "1rem",
            textTransform: "none",
            fontWeight: 700,
            borderRadius: "16px",
            borderColor: "#A66A2C",
            color: "#A66A2C",
            "&:hover": { borderColor: "#8A5A2B", background: "rgba(166,106,44,0.06)" },
          }}
        >
          పంచాంగం పోస్టర్
        </Button>
      </Stack>
    </Box>
  );
}