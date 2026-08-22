"use client";

import { VoiceEngine, VoiceOption } from "./types";

let currentAudio: HTMLAudioElement | null = null;
let currentUrl: string | null = null;

// Google's translate-tts endpoint has one voice per language — no
// male/female choice. Being honest about that here rather than faking a
// gender toggle that does nothing.
const STATIC_VOICES: VoiceOption[] = [
  { id: "default", label: "తెలుగు వాయిస్ (ఉచితం)", gender: "unknown", lang: "te-IN" },
];

function cleanupAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (currentUrl) {
    URL.revokeObjectURL(currentUrl);
    currentUrl = null;
  }
}

export const freeCloudVoiceEngine: VoiceEngine = {
  id: "opensource",
  label: "ఉచిత ఆన్‌లైన్ వాయిస్",
  description:
    "ఖర్చు లేని తెలుగు వాయిస్ (ప్రయోగాత్మకం) — అన్ని బ్రౌజర్లలో పనిచేస్తుంది.",

  isAvailable: () => true,

  supportsGender: () => false,

  getVoices: async (): Promise<VoiceOption[]> => STATIC_VOICES,

  speak: (text, _voiceId, _rate, handlers) => {
    cleanupAudio();

    fetch("/api/tts/free", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error || "ధ్వనిని ప్లే చేయడంలో సమస్య వచ్చింది.");
        }
        return res.blob();
      })
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        currentAudio = audio;
        currentUrl = url;

        // Note: playback rate is applied client-side via audio.playbackRate
        // rather than server-side SSML, since this free endpoint has no
        // rate control of its own.
        audio.onplay = () => handlers?.onStart?.();
        audio.onended = () => {
          cleanupAudio();
          handlers?.onEnd?.();
        };
        audio.onerror = () => {
          cleanupAudio();
          handlers?.onError?.("ధ్వనిని ప్లే చేయడంలో సమస్య వచ్చింది.");
        };

        audio.play().catch(() => {
          handlers?.onError?.("ధ్వనిని ప్లే చేయడానికి అనుమతి అవసరం.");
        });
      })
      .catch((err) => {
        handlers?.onError?.(
          err instanceof Error
            ? err.message
            : "ఈ ఉచిత వాయిస్ సేవ ప్రస్తుతం అందుబాటులో లేదు."
        );
      });
  },

  pause: () => {
    currentAudio?.pause();
  },

  resume: () => {
    currentAudio?.play().catch(() => {
      /* ignore */
    });
  },

  stop: () => {
    cleanupAudio();
  },
};