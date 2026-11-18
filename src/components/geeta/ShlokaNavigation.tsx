"use client";

import React from "react";
import { Box, IconButton, Typography, Stack } from "@yuktishaalaa/yuktai/ui";
import { FirstPageRounded as FirstPageRoundedIcon } from "../../lib/yuktai-icons";
import { LastPageRounded as LastPageRoundedIcon } from "../../lib/yuktai-icons";
import { ChevronLeftRounded as ChevronLeftRoundedIcon } from "../../lib/yuktai-icons";
import { ChevronRightRounded as ChevronRightRoundedIcon } from "../../lib/yuktai-icons";

interface Props {
  current: number; // 1-based
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onFirst: () => void;
  onLast: () => void;
}

export default function ShlokaNavigation({
  current,
  total,
  onPrev,
  onNext,
  onFirst,
  onLast,
}: Props) {
  const isFirst = current <= 1;
  const isLast = current >= total;

  return (
    <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
      <IconButton onClick={onFirst} disabled={isFirst} aria-label="మొదటి శ్లోకం" size="small">
        <FirstPageRoundedIcon fontSize="small" />
      </IconButton>

      <IconButton onClick={onPrev} disabled={isFirst} aria-label="మునుపటి శ్లోకం">
        <ChevronLeftRoundedIcon />
      </IconButton>

      <Box
        sx={{
          minWidth: 84,
          textAlign: "center",
          px: 1.5,
          py: 0.5,
          borderRadius: "999px",
          bgcolor: "action.hover",
        }}
      >
        <Typography sx={{ fontWeight: 700, fontSize: "0.9rem" }} aria-live="polite">
          {current} / {total}
        </Typography>
      </Box>

      <IconButton onClick={onNext} disabled={isLast} aria-label="తర్వాతి శ్లోకం">
        <ChevronRightRoundedIcon />
      </IconButton>

      <IconButton onClick={onLast} disabled={isLast} aria-label="చివరి శ్లోకం" size="small">
        <LastPageRoundedIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}