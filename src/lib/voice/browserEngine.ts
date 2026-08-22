"use client";

import { VoiceEngine, VoiceOption } from "./types";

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

// Chrome sometimes takes several event ticks to populate getVoices().
// Poll a few times instead of a single 1s timeout.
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

    let attempts = 0;
    const maxAttempts = 10; // ~3s total

    const tryResolve = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length || attempts >= maxAttempts) {
        cachedVoices = voices;
        window.speechSynthesis.removeEventListener("voiceschanged", tryResolve);
        clearInterval(poll);
        resolve(voices);

        if (!voices.length) {
          console.warn(
            "[SwaramalaRadio] No system TTS voices found at all in this browser."
          );
        } else if (!voices.some((v) => v.lang.toLowerCase().startsWith("te"))) {
          console.warn(
            "[SwaramalaRadio] speechSynthesis has voices, but none for Telugu (te-IN). " +
              "This browser/OS does not have a Telugu TTS voice installed. " +
              "Try Microsoft Edge, which bundles Telugu voices (Mohan/Shruti). " +
              "Available voices:",
            voices.map((v) => `${v.name} (${v.lang})`)
          );
        }
      }
      attempts++;
    };

    window.speechSynthesis.addEventListener("voiceschanged", tryResolve);
    const poll = setInterval(tryResolve, 300);
  });
}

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
        "ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ కనబడలేదు. దయచేసి Microsoft Edge బ్రౌజర్ వాడండి — దానిలో మగ/స్త్రీ తెలుగు వాయిస్‌లు ముందుగానే ఉంటాయి."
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