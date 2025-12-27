"use client";

import { TextField, Button, Box, Typography } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { useState } from "react";

export default function NameScreen({
  onStart,
}: {
  onStart: (name: string) => void;
}) {
  const [name, setName] = useState("");

  return (
    <Box textAlign="center" maxWidth={400} mx="auto">
      <Typography variant="h5" fontWeight="bold" mb={2}>
        శ్రీ యాజ్ఞవల్క్య జ్ఞాన క్విజ్
      </Typography>

      <TextField
        fullWidth
        label="మీ పేరు"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <Button
        fullWidth
        sx={{ mt: 3 }}
        variant="contained"
        startIcon={<PlayArrowIcon />}
        onClick={() => onStart(name || "యాజ్ఞవల్క్య భక్తుడు")}
      >
        ప్రారంభించండి
      </Button>
    </Box>
  );
}
