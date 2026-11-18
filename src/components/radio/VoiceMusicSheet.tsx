"use client";

import React from "react";
import {
  Drawer,
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Divider,
  useMediaQuery,
  useTheme,
} from "@yuktishaalaa/yuktai/ui";
import { CloseRounded as CloseRoundedIcon } from "../../lib/yuktai-icons";
import { PlayCircleOutlineRounded as PlayCircleOutlineRoundedIcon } from "../../lib/yuktai-icons";
import { CheckCircleRounded as CheckCircleRoundedIcon } from "../../lib/yuktai-icons";
import { MicRounded as MicRoundedIcon } from "../../lib/yuktai-icons";
import { MusicNoteRounded as MusicNoteRoundedIcon } from "../../lib/yuktai-icons";

import { VoiceOption } from "@/lib/voice/types";
import { BackgroundTrack } from "@/types/radio";

interface Props {
  open: boolean;
  onClose: () => void;

  voices: VoiceOption[];
  selectedVoiceId: string | null;
  onSelectVoice: (id: string) => void;
  onPreviewVoice: (id: string) => void;

  backgroundTracks: BackgroundTrack[];
  selectedBgId: string;
  onSelectBg: (id: string) => void;
}

const PALETTE = {
  accent: "#5B8DEF",
};

export default function VoiceMusicSheet({
  open,
  onClose,
  voices,
  selectedVoiceId,
  onSelectVoice,
  onPreviewVoice,
  backgroundTracks,
  selectedBgId,
  onSelectBg,
}: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Drawer
      open={open}
      onClose={onClose}
      anchor={isMobile ? "bottom" : "right"}
      PaperProps={{
        sx: {
          width: isMobile ? "100%" : 380,
          maxHeight: isMobile ? "82vh" : "100%",
          borderTopLeftRadius: isMobile ? 20 : 0,
          borderTopRightRadius: isMobile ? 20 : 0,
          bgcolor: "#101826",
          color: "#F2F5FA",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          py: 1.5,
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <Typography sx={{ fontWeight: 700 }}>స్వరం &amp; సంగీతం ఎంచుకోండి</Typography>
        <IconButton onClick={onClose} aria-label="మూసివేయండి" sx={{ color: "inherit" }}>
          <CloseRoundedIcon />
        </IconButton>
      </Box>

      <Box sx={{ overflowY: "auto", pb: 2 }}>
        {/* Voice section */}
        <Box sx={{ px: 2, pt: 2, pb: 0.5, display: "flex", alignItems: "center", gap: 1 }}>
          <MicRoundedIcon fontSize="small" sx={{ opacity: 0.7 }} />
          <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, opacity: 0.8 }}>
            స్వరం (తెలుగు మాత్రమే)
          </Typography>
        </Box>

        {voices.length === 0 && (
          <Typography sx={{ px: 2, py: 1.5, fontSize: "0.85rem", opacity: 0.65 }}>
            ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ కనబడలేదు. Microsoft Edge వాడితే మగ/స్త్రీ తెలుగు
            వాయిస్‌లు అందుబాటులో ఉంటాయి.
          </Typography>
        )}

        <List sx={{ py: 0 }}>
          {voices.map((v) => {
            const selected = v.id === selectedVoiceId;
            return (
              <ListItemButton
                key={v.id}
                selected={selected}
                onClick={() => onSelectVoice(v.id)}
                sx={{
                  minHeight: 52,
                  "&.Mui-selected": { bgcolor: "rgba(91,141,239,0.14)" },
                }}
              >
                <ListItemIcon sx={{ minWidth: 34, color: "inherit" }}>
                  {v.gender === "male" ? "🎙️" : v.gender === "female" ? "🎙️" : "🔈"}
                </ListItemIcon>
                <ListItemText
                  primary={v.label}
                  primaryTypographyProps={{ sx: { fontSize: "0.92rem" } }}
                />
                <IconButton
                  size="small"
                  aria-label={`${v.label} ప్రివ్యూ వినండి`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPreviewVoice(v.id);
                  }}
                  sx={{ color: "inherit", mr: 0.5 }}
                >
                  <PlayCircleOutlineRoundedIcon fontSize="small" />
                </IconButton>
                {selected && (
                  <CheckCircleRoundedIcon fontSize="small" sx={{ color: PALETTE.accent }} />
                )}
              </ListItemButton>
            );
          })}
        </List>

        <Divider sx={{ my: 1.5, borderColor: "rgba(255,255,255,0.08)" }} />

        {/* Background music section */}
        <Box sx={{ px: 2, pt: 0.5, pb: 0.5, display: "flex", alignItems: "center", gap: 1 }}>
          <MusicNoteRoundedIcon fontSize="small" sx={{ opacity: 0.7 }} />
          <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, opacity: 0.8 }}>
            నేపథ్య సంగీతం
          </Typography>
        </Box>

        <List sx={{ py: 0 }}>
          {backgroundTracks.map((t) => {
            const selected = t.id === selectedBgId;
            return (
              <ListItemButton
                key={t.id}
                selected={selected}
                onClick={() => onSelectBg(t.id)}
                sx={{
                  minHeight: 52,
                  "&.Mui-selected": { bgcolor: "rgba(91,141,239,0.14)" },
                }}
              >
                <ListItemIcon sx={{ minWidth: 34, fontSize: "1.1rem" }}>{t.icon}</ListItemIcon>
                <ListItemText
                  primary={t.label}
                  primaryTypographyProps={{ sx: { fontSize: "0.92rem" } }}
                />
                {selected && (
                  <CheckCircleRoundedIcon fontSize="small" sx={{ color: PALETTE.accent }} />
                )}
              </ListItemButton>
            );
          })}
        </List>
      </Box>
    </Drawer>
  );
}