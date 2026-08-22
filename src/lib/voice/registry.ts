import { browserVoiceEngine } from "./browserEngine";
import { freeCloudVoiceEngine } from "./freeCloudEngine";
import { createUnavailableEngine } from "./stubEngine";
import { VoiceEngine, VoiceProviderId } from "./types";

export const voiceEngines: Record<VoiceProviderId, VoiceEngine> = {
  browser: browserVoiceEngine,
  microsoft: createUnavailableEngine(
    "microsoft",
    "Microsoft Edge / Azure వాయిస్",
    "ఇది ఖర్చుతో కూడిన సేవ — ప్రస్తుతం కాన్ఫిగర్ చేయబడలేదు."
  ),
  opensource: freeCloudVoiceEngine, // ← now real, free, works in Chrome
  swaram: createUnavailableEngine(
    "swaram",
    "స్వరం వాయిస్",
    "స్వరం API కాన్ఫిగర్ చేస్తే ఇక్కడ కనిపిస్తుంది."
  ),
};

export const voiceProviderOrder: VoiceProviderId[] = [
  "browser",
  "opensource",
  "microsoft",
  "swaram",
];

export function getVoiceEngine(id: VoiceProviderId): VoiceEngine {
  return voiceEngines[id] ?? voiceEngines.browser;
}