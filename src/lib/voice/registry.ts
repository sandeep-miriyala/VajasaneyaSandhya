import { browserVoiceEngine } from "./browserEngine";
import { createUnavailableEngine } from "./stubEngine";
import { VoiceEngine, VoiceProviderId } from "./types";

export const voiceEngines: Record<VoiceProviderId, VoiceEngine> = {
  browser: browserVoiceEngine,
  microsoft: createUnavailableEngine(
    "microsoft",
    "Microsoft Edge / Azure వాయిస్",
    "Azure Speech కీ కాన్ఫిగర్ చేస్తే ఇక్కడ కనిపిస్తుంది."
  ),
  opensource: createUnavailableEngine(
    "opensource",
    "ఓపెన్ సోర్స్ తెలుగు వాయిస్",
    "సొంత మోడల్ ఎండ్‌పాయింట్ కాన్ఫిగర్ చేస్తే ఇక్కడ కనిపిస్తుంది."
  ),
  swaram: createUnavailableEngine(
    "swaram",
    "స్వరం వాయిస్",
    "స్వరం API కాన్ఫిగర్ చేస్తే ఇక్కడ కనిపిస్తుంది."
  ),
};

export const voiceProviderOrder: VoiceProviderId[] = [
  "browser",
  "microsoft",
  "opensource",
  "swaram",
];

export function getVoiceEngine(id: VoiceProviderId): VoiceEngine {
  return voiceEngines[id] ?? voiceEngines.browser;
}