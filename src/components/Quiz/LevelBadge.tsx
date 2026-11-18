"use client";

import { Chip, Box } from "@yuktishaalaa/yuktai/ui";
import { EmojiEvents as EmojiEventsIcon } from "../../lib/yuktai-icons";
import { LEVEL_TITLES } from "@/lib/levels";

interface Props {
  level: number;
  maxLevel?: number; // default = 5
}

export default function LevelBadge({
  level,
  maxLevel = 5,
}: Props) {
  const title =
    LEVEL_TITLES[level] ?? "జ్ఞాన సాధన స్థాయి";

  const isFinal = level === maxLevel;

  return (
    <Box
      mt={2}
      display="flex"
      justifyContent="center"
      aria-label={`Level ${level} badge`}
    >
      <Chip
        icon={<EmojiEventsIcon />}
        label={`Level ${level} • ${title}`}
        color={isFinal ? "success" : "primary"}
        variant={isFinal ? "filled" : "outlined"}
        sx={{
          fontSize: {
            xs: "0.75rem", // mobile
            sm: "0.85rem", // tablet
            md: "0.9rem",  // desktop
          },
          fontWeight: "bold",
          px: 1.5,
          py: 0.5,
        }}
      />
    </Box>
  );
}
