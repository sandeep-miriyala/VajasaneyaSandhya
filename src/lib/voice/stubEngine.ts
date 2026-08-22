import { VoiceEngine, VoiceOption } from "./types";

export function createUnavailableEngine(
  id: VoiceEngine["id"],
  label: string,
  description: string
): VoiceEngine {
  return {
    id,
    label,
    description,
    isAvailable: () => false,
    supportsGender: () => false,
    getVoices: async (): Promise<VoiceOption[]> => [],
    speak: (_text, _voiceId, _rate, handlers) => {
      handlers?.onError?.(`${label} ప్రస్తుతం కాన్ఫిగర్ చేయబడలేదు.`);
    },
    pause: () => {},
    resume: () => {},
    stop: () => {},
  };
}