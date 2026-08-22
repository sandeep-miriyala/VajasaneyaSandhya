"use client";

import { useCallback, useEffect, useState } from "react";
import { VoiceProviderId, VoiceGender } from "@/lib/voice/types";

const KEYS = {
  provider: "geeta_voice_provider",
  voiceId: "geeta_voice_id",
  gender: "geeta_voice_gender",
  rate: "geeta_voice_rate",
};

export interface VoiceSettings {
  provider: VoiceProviderId;
  voiceId: string | null;
  gender: VoiceGender | null;
  rate: number;
}

const DEFAULT_SETTINGS: VoiceSettings = {
  provider: "browser",
  voiceId: null,
  gender: null,
  rate: 0.85,
};

function readStorage(): VoiceSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;

  try {
    const provider =
      (localStorage.getItem(KEYS.provider) as VoiceProviderId | null) ??
      DEFAULT_SETTINGS.provider;
    const voiceId = localStorage.getItem(KEYS.voiceId) || null;
    const gender =
      (localStorage.getItem(KEYS.gender) as VoiceGender | null) || null;
    const rateRaw = localStorage.getItem(KEYS.rate);
    const rate = rateRaw ? Number(rateRaw) : DEFAULT_SETTINGS.rate;

    return {
      provider,
      voiceId,
      gender,
      rate: Number.isFinite(rate) ? rate : DEFAULT_SETTINGS.rate,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useVoiceSettings() {
  const [settings, setSettings] = useState<VoiceSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSettings(readStorage());
    setHydrated(true);
  }, []);

  const update = useCallback((partial: Partial<VoiceSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      try {
        if (partial.provider !== undefined)
          localStorage.setItem(KEYS.provider, next.provider);
        if (partial.voiceId !== undefined)
          localStorage.setItem(KEYS.voiceId, next.voiceId ?? "");
        if (partial.gender !== undefined)
          localStorage.setItem(KEYS.gender, next.gender ?? "");
        if (partial.rate !== undefined)
          localStorage.setItem(KEYS.rate, String(next.rate));
      } catch {
        // localStorage unavailable (private mode) — ignore persistence errors.
      }
      return next;
    });
  }, []);

  return { settings, update, hydrated };
}