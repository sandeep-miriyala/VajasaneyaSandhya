"use client";

import { VoiceEngine, VoiceOption } from "./types";

// Microsoft's Edge-bundled Telugu neural voices expose these names via the
// browser's built-in SpeechSynthesis API (no Azure key needed) — but only
// in Microsoft Edge. Chrome/Firefox won't have te-IN voices at all.
// Reference: https://speech.microsoft.com/portal/voicegallery
const KNOWN_TELUGU_VOICE_GENDER: Record<string, VoiceOption["gender"]> = {
  mohan: "male",
  shruti: "female",
};

function guessGender(name: string): VoiceOption["gender"] {
  const lower = name.toLowerCase();

  for (const [key, gender] of Object.entries(KNOWN_TELUGU_VOICE_GENDER)) {
    if (lower.includes(key)) return gender;
  }

  if (lower.includes("female") || lower.includes("woman")) return "female";
  if (lower.includes("male") || lower.includes("man")) return "male";
  return "unknown";
}

function friendlyTeluguLabel(voice: SpeechSynthesisVoice): string {
  const lower = voice.name.toLowerCase();

  if (lower.includes("mohan")) return "మగ స్వరం (Mohan)";
  if (lower.includes("shruti")) return "స్త్రీ స్వరం (Shruti)";

  const gender = guessGender(voice.name);
  if (gender === "male") return `మగ స్వరం (${voice.name})`;
  if (gender === "female") return `స్త్రీ స్వరం (${voice.name})`;

  return voice.name;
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
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 1000);
  });
}

/** Strictly Telugu — "te", "te-IN", etc. Never falls back to other languages. */
function onlyTelugu(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return voices.filter((v) => v.lang.toLowerCase().startsWith("te"));
}

export const browserVoiceEngine: VoiceEngine = {
  id: "browser",
  label: "బ్రౌజర్ / సిస్టమ్ వాయిస్",
  description: "మీ బ్రౌజర్‌లో లభించే తెలుగు వాయిస్‌లు (Edge: Mohan/Shruti).",

  isAvailable: () =>
    typeof window !== "undefined" && "speechSynthesis" in window,

  supportsGender: () => {
    const telugu = onlyTelugu(cachedVoices);
    return telugu.some((v) => guessGender(v.name) !== "unknown");
  },

  getVoices: async (): Promise<VoiceOption[]> => {
    const voices = await loadVoices();
    const telugu = onlyTelugu(voices);

    // Strictly Telugu only — no fallback to other languages, per requirement.
    return telugu.map((v) => ({
      id: v.voiceURI,
      label: friendlyTeluguLabel(v),
      gender: guessGender(v.name),
      lang: v.lang,
    }));
  },

  speak: (text, voiceId, rate, handlers) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      handlers?.onError?.("ఈ పరికరంలో తెలుగు ధ్వని అందుబాటులో లేదు.");
      return;
    }

    const voices = onlyTelugu(window.speechSynthesis.getVoices());

    if (!voices.length) {
      handlers?.onError?.(
        "ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ కనబడలేదు. Microsoft Edge వాడితే మగ/స్త్రీ తెలుగు వాయిస్‌లు లభిస్తాయి."
      );
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "te-IN";
    utterance.rate = rate;

    const chosen =
      (voiceId && voices.find((v) => v.voiceURI === voiceId)) || voices[0];

    utterance.voice = chosen;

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