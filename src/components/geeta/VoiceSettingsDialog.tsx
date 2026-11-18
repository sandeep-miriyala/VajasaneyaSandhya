"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  useMediaQuery,
  useTheme,
  RadioGroup,
  FormControlLabel,
  Radio,
  Typography,
  Box,
  Slider,
  Divider,
  Alert,
} from "@yuktishaalaa/yuktai/ui";

import { voiceEngines, voiceProviderOrder } from "@/lib/voice/registry";
import { VoiceOption, VoiceProviderId, VoiceGender } from "@/lib/voice/types";
import { VoiceSettings } from "@/hooks/useVoiceSettings";

interface Props {
  open: boolean;
  onClose: () => void;
  settings: VoiceSettings;
  onChange: (partial: Partial<VoiceSettings>) => void;
}

const SPEED_MARKS = [0.6, 0.7, 0.8, 0.9, 1.0, 1.1].map((v) => ({
  value: v,
  label: v.toFixed(1),
}));

export default function VoiceSettingsDialog({ open, onClose, settings, onChange }: Props) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [loadingVoices, setLoadingVoices] = useState(false);

  const engine = voiceEngines[settings.provider];

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setLoadingVoices(true);

    engine
      .getVoices()
      .then((list) => {
        if (!cancelled) setVoices(list);
      })
      .finally(() => {
        if (!cancelled) setLoadingVoices(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, engine]);

  const genderFilteredVoices = settings.gender
    ? voices.filter((v) => v.gender === settings.gender || v.gender === "unknown")
    : voices;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="xs"
      aria-labelledby="voice-settings-title"
    >
      <DialogTitle id="voice-settings-title">🎙 వాయిస్ సెట్టింగ్‌లు</DialogTitle>

      <DialogContent dividers>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>వాయిస్ ప్రొవైడర్</Typography>

        <RadioGroup
          value={settings.provider}
          onChange={(e) =>
            onChange({ provider: e.target.value as VoiceProviderId, voiceId: null })
          }
        >
          {voiceProviderOrder.map((id) => {
            const eng = voiceEngines[id];
            const available = eng.isAvailable();
            return (
              <FormControlLabel
                key={id}
                value={id}
                control={<Radio />}
                disabled={!available}
                label={
                  <Box>
                    <Typography sx={{ fontSize: "0.92rem", fontWeight: 600 }}>
                      {eng.label}
                    </Typography>
                    <Typography sx={{ fontSize: "0.75rem", opacity: 0.7 }}>
                      {available ? eng.description : "కాన్ఫిగర్ చేయబడలేదు"}
                    </Typography>
                  </Box>
                }
              />
            );
          })}
        </RadioGroup>

        <Divider sx={{ my: 2 }} />

        <Typography sx={{ fontWeight: 700, mb: 1 }}>వాయిస్ లింగం</Typography>

        {engine.supportsGender() ? (
          <RadioGroup
            row
            value={settings.gender ?? ""}
            onChange={(e) =>
              onChange({ gender: (e.target.value || null) as VoiceGender | null })
            }
          >
            <FormControlLabel value="female" control={<Radio />} label="స్త్రీ" />
            <FormControlLabel value="male" control={<Radio />} label="పురుషుడు" />
          </RadioGroup>
        ) : (
          <Alert severity="info" sx={{ fontSize: "0.8rem" }}>
            ఈ వాయిస్‌కు లింగ ఎంపిక అందుబాటులో లేదు.
          </Alert>
        )}

        <Divider sx={{ my: 2 }} />

        <Typography sx={{ fontWeight: 700, mb: 1 }}>నిర్దిష్ట వాయిస్</Typography>

        {loadingVoices && (
          <Typography sx={{ fontSize: "0.85rem", opacity: 0.7 }}>
            వాయిస్‌లు లోడ్ అవుతున్నాయి…
          </Typography>
        )}

        {!loadingVoices && genderFilteredVoices.length === 0 && (
          <Alert severity="warning" sx={{ fontSize: "0.8rem" }}>
            ఈ ప్రొవైడర్‌కు వాయిస్‌లు కనబడలేదు.
          </Alert>
        )}

        {!loadingVoices && genderFilteredVoices.length > 0 && (
          <RadioGroup
            value={settings.voiceId ?? ""}
            onChange={(e) => onChange({ voiceId: e.target.value })}
          >
            {genderFilteredVoices.map((v) => (
              <FormControlLabel
                key={v.id}
                value={v.id}
                control={<Radio />}
                label={<Typography sx={{ fontSize: "0.85rem" }}>{v.label}</Typography>}
              />
            ))}
          </RadioGroup>
        )}

        <Divider sx={{ my: 2 }} />

        <Typography sx={{ fontWeight: 700, mb: 1 }}>
          వాయిస్ వేగం: {settings.rate.toFixed(2)}
        </Typography>

        <Box sx={{ px: 1 }}>
          <Slider
            value={settings.rate}
            min={0.6}
            max={1.1}
            step={0.1}
            marks={SPEED_MARKS}
            onChange={(_, value) => onChange({ rate: value as number })}
            aria-label="వాయిస్ వేగం"
          />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained">
          పూర్తయింది
        </Button>
      </DialogActions>
    </Dialog>
  );
}