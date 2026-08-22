"use client";

import { VoiceEngine, VoiceOption } from "./types";

function guessGender(name: string): VoiceOption["gender"] {
  const lower = name.toLowerCase();
  if (lower.includes("female") || lower.includes("woman")) return "female";
  if (lower.includes("male") || lower.includes("man")) return "male";
  return "unknown";
}

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }

    const existing = window.speechSynthesis.getVoices();
    if (existing.length) {
      cachedVoices = existing;
      resolve(existing);
      return;
    }

    const handle = () => {
      const voices = window.speechSynthesis.getVoices();
      cachedVoices = voices;
      window.speechSynthesis.removeEventListener("voiceschanged", handle);
      resolve(voices);
    };

    window.speechSynthesis.addEventListener("voiceschanged", handle);
    // Some browsers never fire voiceschanged — fall back after a beat.
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 1000);
  });
}

export const browserVoiceEngine: VoiceEngine = {
  id: "browser",
  label: "బ్రౌజర్ / సిస్టమ్ వాయిస్",
  description: "మీ పరికరంలో లభించే డిఫాల్ట్ తెలుగు వాయిస్‌లు.",

  isAvailable: () =>
    typeof window !== "undefined" && "speechSynthesis" in window,

  supportsGender: () => {
    if (!cachedVoices.length) return false;
    const telugu = cachedVoices.filter((v) => v.lang.startsWith("te"));
    return telugu.some((v) => guessGender(v.name) !== "unknown");
  },

  getVoices: async (): Promise<VoiceOption[]> => {
    const voices = await loadVoices();
    const telugu = voices.filter((v) => v.lang.startsWith("te"));
    const list = telugu.length ? telugu : voices;

    return list.map((v) => ({
      id: v.voiceURI,
      label: `${v.name} (${v.lang})`,
      gender: guessGender(v.name),
      lang: v.lang,
    }));
  },

  speak: (text, voiceId, rate, handlers) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      handlers?.onError?.("ఈ పరికరంలో తెలుగు ధ్వని అందుబాటులో లేదు.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "te-IN";
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const chosen =
      (voiceId && voices.find((v) => v.voiceURI === voiceId)) ||
      voices.find((v) => v.lang.startsWith("te"));

    if (chosen) utterance.voice = chosen;

    utterance.onstart = () => handlers?.onStart?.();
    utterance.onend = () => handlers?.onEnd?.();
    utterance.onerror = () =>
      handlers?.onError?.("ధ్వనిని ప్లే చేయడంలో సమస్య వచ్చింది.");

    window.speechSynthesis.speak(utterance);
  },

  pause: () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
    }
  },

  resume: () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
    }
  },

  stop: () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  },
};