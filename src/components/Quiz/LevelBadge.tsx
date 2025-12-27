"use client";

import { Chip, Box } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { LEVEL_TITLES } from "@/lib/levels"

export default function LevelBadge({ level }: { level: number }) {
  return (
    <Box mt={2}>
      <Chip
        icon={<EmojiEventsIcon />}
        label={`Level ${level} • ${LEVEL_TITLES[level]}`}
        color={level === 5 ? "success" : "primary"}
      />
    </Box>
  );
}
