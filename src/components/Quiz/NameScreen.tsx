"use client";

import { useState } from "react";
import {
  TextField,
  Button,
  Box,
  Typography,
} from "@yuktishaalaa/yuktai/ui";
import { PlayArrow as PlayArrowIcon } from "../../lib/yuktai-icons";

interface Props {
  onStart: (name: string) => void;
}

export default function NameScreen({ onStart }: Props) {
  const [name, setName] = useState("");

  const handleStart = () => {
    onStart(name.trim() || "యాజ్ఞవల్క్య భక్తుడు");
  };

  return (
    <Box
      textAlign="center"
      maxWidth={420}
      mx="auto"
      px={{ xs: 2, sm: 3 }}
      py={{ xs: 3, sm: 4 }}
    >
      {/* ---------- TITLE ---------- */}
      <Typography
        variant="h5"
        fontWeight="bold"
        mb={1}
        sx={{
          fontSize: {
            xs: "1.2rem",
            sm: "1.4rem",
            md: "1.5rem",
          },
        }}
      >
        శ్రీ యాజ్ఞవల్క్య జ్ఞాన క్విజ్
      </Typography>

      {/* ---------- SUBTITLE ---------- */}
      <Typography
        variant="body2"
        color="text.secondary"
        mb={3}
      >
        క్విజ్ ప్రారంభించడానికి మీ పేరును నమోదు చేయండి
      </Typography>

      {/* ---------- INPUT ---------- */}
      <TextField
        fullWidth
        autoFocus
        label="మీ పేరు"
        placeholder="ఉదా: సందీప్"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleStart();
        }}
        inputProps={{
          maxLength: 30,
          "aria-label": "User name",
        }}
      />

      {/* ---------- START BUTTON ---------- */}
      <Button
        fullWidth
        sx={{
          mt: 3,
          py: 1.2,
          fontSize: {
            xs: "0.9rem",
            sm: "1rem",
          },
        }}
        variant="contained"
        startIcon={<PlayArrowIcon />}
        onClick={handleStart}
      >
        ప్రారంభించండి
      </Button>
    </Box>
  );
}
